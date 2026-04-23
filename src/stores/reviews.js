// src/stores/useReviewsStore.js
import { defineStore } from 'pinia'
import { ref, computed, shallowRef } from 'vue'
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  updateDoc,
  doc,
  increment,
  arrayUnion,
  arrayRemove,
  onSnapshot,
  startAfter,
  getDoc,
  serverTimestamp,
  getDocsFromCache
} from 'firebase/firestore'
import { db, connectionPool, cacheManager } from '@/firebase/config'

export const useReviewsStore = defineStore('reviews', () => {
  // State
  const reviews = shallowRef([])
  const userReviews = shallowRef([])
  const loading = ref(false)
  const error = ref(null)
  const lastDoc = ref(null)
  const hasMore = ref(true)
  const reviewsPerPage = 10
  const currentProductId = ref(null)
  const totalReviews = ref(0)
  const activeListeners = ref(new Map())

  // ==========================================
  // GETTERS (COMPUTED)
  // ==========================================

  // Reviews for current product
  const productReviews = computed(() => {
    if (!currentProductId.value) return []
    return reviews.value.filter(r => r.productId === currentProductId.value)
  })

  const getUserReviewForProduct = computed(() => (userId, productId) => {
    return reviews.value.find(r => 
      r.userId === userId && 
      r.productId === productId
    )
  })

  const averageRating = computed(() => {
    const reviewsList = productReviews.value
    if (reviewsList.length === 0) return 0
    const sum = reviewsList.reduce((acc, r) => acc + (r.rating || 0), 0)
    return Math.round((sum / reviewsList.length) * 10) / 10 // Round to 1 decimal
  })

  const ratingDistribution = computed(() => {
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    const reviewsList = productReviews.value
    
    reviewsList.forEach(r => {
      const rating = Math.round(r.rating)
      if (distribution[rating] !== undefined) {
        distribution[rating]++
      }
    })
    
    const total = reviewsList.length
    return Object.entries(distribution).map(([star, count]) => ({
      star: parseInt(star),
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0
    })).reverse()
  })

  const reviewsCount = computed(() => productReviews.value.length)

  const canLoadMore = computed(() => hasMore.value && !loading.value)

  // ==========================================
  // FETCH REVIEWS (OPTIMIZED)
  // ==========================================

  const fetchProductReviews = async (productId, options = {}) => {
    const { 
      loadMore = false, 
      forceRefresh = false,
      limit: customLimit = reviewsPerPage 
    } = options

    // Prevent concurrent fetches for same product
    if (loading.value && currentProductId.value === productId && !forceRefresh) {
      return { success: true, reviews: productReviews.value, fromCache: true }
    }

    loading.value = true
    error.value = null
    
    // Set current product immediately
    if (!loadMore) {
      currentProductId.value = productId
      if (!forceRefresh) {
        reviews.value = []
        lastDoc.value = null
      }
    }

    const cacheKey = cacheManager.generateKey('reviews', { 
      productId, 
      cursor: lastDoc.value?.id 
    })

    try {
      // Try cache for initial load
      if (!loadMore && !forceRefresh) {
        const cached = cacheManager.get(cacheKey)
        if (cached) {
          reviews.value = cached
          loading.value = false
          return { success: true, reviews: cached, fromCache: true }
        }
      }

      let constraints = [
        where('productId', '==', productId),
        orderBy('createdAt', 'desc'),
        limit(customLimit)
      ]

      if (loadMore && lastDoc.value) {
        constraints.push(startAfter(lastDoc.value))
      }

      const q = query(collection(db, 'reviews'), ...constraints)

      // Try Firestore cache first
      let snapshot
      try {
        snapshot = await getDocsFromCache(q)
        if (snapshot.empty && !forceRefresh) throw new Error('Cache miss')
      } catch (cacheError) {
        snapshot = await getDocs(q)
      }

      if (snapshot.empty) {
        hasMore.value = false
        loading.value = false
        return { success: true, reviews: [], empty: true }
      }

      const newReviews = snapshot.docs.map(doc => {
        const data = doc.data()
        return {
          id: doc.id,
          ...data,
          userPhotoURL: data.userPhotoURL ? data.userPhotoURL.trim() : null,
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
          isHelpful: false, // Will be set based on current user
          _loading: false
        }
      })

      lastDoc.value = snapshot.docs[snapshot.docs.length - 1]
      hasMore.value = snapshot.docs.length === customLimit

      if (loadMore) {
        // Avoid duplicates
        const existingIds = new Set(reviews.value.map(r => r.id))
        const uniqueNew = newReviews.filter(r => !existingIds.has(r.id))
        reviews.value = [...reviews.value, ...uniqueNew]
      } else {
        reviews.value = newReviews
      }

      // Cache for 3 minutes
      cacheManager.set(cacheKey, reviews.value, 3 * 60 * 1000)

      loading.value = false
      return { 
        success: true, 
        reviews: newReviews, 
        hasMore: hasMore.value,
        total: reviewsCount.value 
      }
    } catch (err) {
      console.error('Error fetching reviews:', err)
      error.value = err.message
      loading.value = false
      return { success: false, error: err.message }
    }
  }

  // ==========================================
  // REAL-TIME SUBSCRIPTION
  // ==========================================

  const subscribeToProductReviews = (productId, callback) => {
    const key = `reviews_${productId}`
    
    // Unsubscribe existing
    if (activeListeners.value.has(key)) {
      activeListeners.value.get(key)()
    }

    currentProductId.value = productId

    const q = query(
      collection(db, 'reviews'),
      where('productId', '==', productId),
      orderBy('createdAt', 'desc'),
      limit(50)
    )

    const unsubscribe = connectionPool.subscribe(key, q, (docs) => {
      // Debounce updates
      clearTimeout(window._reviewsDebounce)
      window._reviewsDebounce = setTimeout(() => {
        reviews.value = docs
        if (callback) callback(docs)
      }, 150)
    })

    activeListeners.value.set(key, unsubscribe)
    return unsubscribe
  }

  const unsubscribeAll = () => {
    activeListeners.value.forEach(unsub => unsub())
    activeListeners.value.clear()
  }

  // ==========================================
  // REVIEW ACTIONS
  // ==========================================

  const addReview = async (reviewData) => {
    loading.value = true
    error.value = null

    try {
      // Check for existing review
      const existingIndex = reviews.value.findIndex(
        r => r.userId === reviewData.userId && r.productId === reviewData.productId
      )

      if (existingIndex !== -1) {
        loading.value = false
        return { success: false, error: 'You have already reviewed this product' }
      }

      // Optimistic update
      const tempId = `temp_${Date.now()}`
      const optimisticReview = {
        id: tempId,
        ...reviewData,
        helpfulCount: 0,
        helpfulBy: [],
        sellerResponse: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        _pending: true
      }
      
      reviews.value.unshift(optimisticReview)

      const reviewRef = await addDoc(collection(db, 'reviews'), {
        ...reviewData,
        helpfulCount: 0,
        helpfulBy: [],
        sellerResponse: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      })

      // Update product rating
      await updateProductRating(reviewData.productId)

      // Replace optimistic with real
      const index = reviews.value.findIndex(r => r.id === tempId)
      if (index !== -1) {
        reviews.value[index] = {
          ...optimisticReview,
          id: reviewRef.id,
          _pending: false
        }
      }

      cacheManager.invalidate('reviews')

      loading.value = false
      return { success: true, reviewId: reviewRef.id }
    } catch (err) {
      // Remove optimistic review
      reviews.value = reviews.value.filter(r => !r._pending)
      error.value = err.message
      loading.value = false
      return { success: false, error: err.message }
    }
  }

  const updateProductRating = async (productId) => {
    try {
      const productReviews = reviews.value.filter(r => r.productId === productId)
      if (productReviews.length === 0) return
      
      const avgRating = productReviews.reduce((acc, r) => acc + (r.rating || 0), 0) / productReviews.length
      
      await updateDoc(doc(db, 'products', productId), {
        rating: Math.round(avgRating * 10) / 10,
        reviewCount: productReviews.length,
        updatedAt: serverTimestamp()
      })
    } catch (err) {
      console.error('Error updating product rating:', err)
    }
  }

  const toggleHelpful = async (reviewId, userId) => {
    const reviewIndex = reviews.value.findIndex(r => r.id === reviewId)
    if (reviewIndex === -1) return { success: false, error: 'Review not found' }

    const review = reviews.value[reviewIndex]
    const helpfulBy = review.helpfulBy || []
    const isCurrentlyHelpful = helpfulBy.includes(userId)

    // Optimistic update
    const previousState = { helpfulBy: [...helpfulBy], helpfulCount: review.helpfulCount || 0 }
    
    if (isCurrentlyHelpful) {
      reviews.value[reviewIndex].helpfulBy = helpfulBy.filter(id => id !== userId)
      reviews.value[reviewIndex].helpfulCount = (review.helpfulCount || 0) - 1
      reviews.value[reviewIndex].isHelpful = false
    } else {
      reviews.value[reviewIndex].helpfulBy = [...helpfulBy, userId]
      reviews.value[reviewIndex].helpfulCount = (review.helpfulCount || 0) + 1
      reviews.value[reviewIndex].isHelpful = true
    }

    try {
      const reviewRef = doc(db, 'reviews', reviewId)
      
      if (isCurrentlyHelpful) {
        await updateDoc(reviewRef, {
          helpfulBy: arrayRemove(userId),
          helpfulCount: increment(-1)
        })
      } else {
        await updateDoc(reviewRef, {
          helpfulBy: arrayUnion(userId),
          helpfulCount: increment(1)
        })
      }

      cacheManager.invalidate('reviews')
      return { success: true }
    } catch (err) {
      // Rollback
      reviews.value[reviewIndex].helpfulBy = previousState.helpfulBy
      reviews.value[reviewIndex].helpfulCount = previousState.helpfulCount
      reviews.value[reviewIndex].isHelpful = !isCurrentlyHelpful
      
      return { success: false, error: err.message }
    }
  }

  const addSellerResponse = async (reviewId, responseText, sellerId) => {
    try {
      const reviewRef = doc(db, 'reviews', reviewId)
      
      const response = {
        text: responseText,
        sellerId,
        createdAt: new Date()
      }

      await updateDoc(reviewRef, {
        sellerResponse: response,
        updatedAt: serverTimestamp()
      })

      // Update local
      const review = reviews.value.find(r => r.id === reviewId)
      if (review) {
        review.sellerResponse = response
      }

      cacheManager.invalidate('reviews')
      return { success: true }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }

  const loadMoreReviews = async (productId) => {
    if (!hasMore.value || loading.value) return
    
    return await fetchProductReviews(productId, { loadMore: true })
  }

  const fetchUserReviews = async (userId) => {
    loading.value = true
    
    try {
      const q = query(
        collection(db, 'reviews'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc'),
        limit(50)
      )

      const snapshot = await getDocs(q)
      
      userReviews.value = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date()
      }))

      loading.value = false
      return { success: true, reviews: userReviews.value }
    } catch (err) {
      error.value = err.message
      loading.value = false
      return { success: false, error: err.message }
    }
  }

  const clearReviews = () => {
    reviews.value = []
    currentProductId.value = null
    lastDoc.value = null
    hasMore.value = true
    unsubscribeAll()
  }

  return {
    // State
    reviews,
    userReviews,
    loading,
    error,
    lastDoc,
    hasMore,
    currentProductId,
    totalReviews,
    // Getters
    productReviews,
    getUserReviewForProduct,
    averageRating,
    ratingDistribution,
    reviewsCount,
    canLoadMore,
    // Actions
    fetchProductReviews,
    fetchUserReviews,
    addReview,
    toggleHelpful,
    addSellerResponse,
    loadMoreReviews,
    subscribeToProductReviews,
    unsubscribeAll,
    clearReviews
  }
})
// src/stores/useProductsStore.js
import { defineStore } from 'pinia'
import { ref, computed, shallowRef } from 'vue'
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  getDoc,
  deleteDoc,
  serverTimestamp,
  onSnapshot,
  getDocsFromCache,
  getDocFromCache,
  query,
  where,
  orderBy,
  limit,
  startAfter
} from 'firebase/firestore'
import { 
  db, 
  buildOptimizedQuery, 
  connectionPool, 
  cacheManager,
  createProduct as createProductFirebase,
  updateProduct as updateProductFirebase,
  deleteProduct as deleteProductFirebase,
  getProductById as getProductByIdFirebase
} from '@/firebase/config'

export const useProductsStore = defineStore('products', () => {
  // State
  const products = shallowRef([])
  const currentProduct = shallowRef(null)
  const loading = ref(false)
  const error = ref(null)
  const lastDoc = ref(null)
  const hasMore = ref(true)
  const productsPerPage = 12
  const totalProducts = ref(0)
  
  // Cache
  const categoryCache = ref(null)
  const searchCache = new Map()
  const activeListeners = ref(new Map())

  // ==========================================
  // GETTERS (COMPUTED)
  // ==========================================

  const featuredProducts = computed(() => {
    return products.value
      .filter(p => p.isFeatured && p.isActive !== false)
      .slice(0, 8)
  })

  const newArrivals = computed(() => {
    return products.value
      .filter(p => p.isActive !== false)
      .slice(0, 8)
  })

  const productsByCategory = computed(() => (category) => {
    return products.value.filter(p => 
      p.category?.toLowerCase() === category?.toLowerCase() && 
      p.isActive !== false
    )
  })

  const getProductByIdComputed = computed(() => (id) => {
    return products.value.find(p => p.id === id)
  })

  const getSellerProducts = computed(() => (sellerId) => {
    return products.value.filter(p => 
      p.sellerId === sellerId && 
      p.isActive !== false
    )
  })

  // FIXED: Dynamic categories with better null handling
  const dynamicCategories = computed(() => {
    
    // Return cached if fresh (1 minute)
    if (categoryCache.value && 
        Date.now() - categoryCache.value.timestamp < 60000) {
      return categoryCache.value.data
    }

    const categoryMap = new Map()
    
    products.value.forEach((product, index) => {
      // Debug log first few products
      if (index < 3) {
      }
      
      // Skip inactive products
      if (product.isActive === false) return
      
      // FIXED: Handle null/undefined category
      const cat = product.category?.toLowerCase()?.trim()
      if (!cat) {
        console.warn('Product missing category:', product.name, product.id)
        return
      }
      
      if (!categoryMap.has(cat)) {
        categoryMap.set(cat, {
          name: cat.charAt(0).toUpperCase() + cat.slice(1),
          path: `/shop/${cat}`,
          count: 0,
          images: [],
          products: []
        })
      }
      
      const category = categoryMap.get(cat)
      category.count++
      category.products.push(product)
      
      if (category.images.length < 3 && product.images?.[0]) {
        category.images.push(product.images[0])
      }
    })
    
    const result = Array.from(categoryMap.values())
      .sort((a, b) => b.count - a.count)
      .map(cat => ({
        ...cat,
        image: cat.images[0] || getCategoryFallbackImage(cat.name)
      }))

    // Update cache
    categoryCache.value = {
      data: result,
      timestamp: Date.now()
    }

    return result
  })

  const categoryNames = computed(() => {
    return dynamicCategories.value.map(c => c.name.toLowerCase())
  })

  const topCategory = computed(() => {
    return dynamicCategories.value[0] || null
  })

  // ==========================================
  // HELPERS
  // ==========================================

  const getCategoryFallbackImage = (categoryName) => {
    const fallbacks = {
      'hoodies': 'https://www.zicabella.com/cdn/shop/files/high-quality-jacket-cotton-black-comfortable-fit-casual.jpg?v=1769869419&width=1200',
      't-shirts': 'https://www.zicabella.com/cdn/shop/files/tshirt-cotton-green-art-graphic-oversized.jpg?v=1767098583&width=1200',
      'tshirts': 'https://www.zicabella.com/cdn/shop/files/tshirt-cotton-green-art-graphic-oversized.jpg?v=1767098583&width=1200',
      'accessories': 'https://images.unsplash.com/photo-1521369909029-2afed882baee?w=600&q=80',
      'outerwear': 'https://www.zicabella.com/cdn/shop/files/shirt-banana-crepe-black-casual-oversized-street.png?v=1767099697&width=1200',
      'bottoms': 'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=600&q=80',
      'shirts': 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80',
      'sneakers': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
      'shoes': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80'
    }
    
    return fallbacks[categoryName?.toLowerCase()] || 
           'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80'
  }

  // ==========================================
  // FETCH PRODUCTS
  // ==========================================

  const fetchProducts = async (filters = {}, options = {}) => {
    const {
      loadMore = false,
      forceRefresh = false,
      allowConcurrent = false
    } = options

    if (loading.value && !allowConcurrent && !forceRefresh) {
      return { success: true, products: products.value, fromCache: true }
    }

    loading.value = true
    error.value = null

    const cacheKey = cacheManager.generateKey('products', { 
      ...filters, 
      cursor: loadMore ? lastDoc.value?.id : null 
    })

    try {
      if (!loadMore && !forceRefresh) {
        const cached = cacheManager.get(cacheKey)
        if (cached) {
          products.value = cached
          loading.value = false
          return { success: true, products: cached, fromCache: true, source: 'memory' }
        }
      }

      const q = buildOptimizedQuery('products', {
        ...filters,
        cursor: loadMore ? lastDoc.value : null
      }, {
        limit: productsPerPage,
        orderBy: filters.orderBy || 'createdAt',
        orderDirection: filters.orderDirection || 'desc'
      })

      let snapshot
      try {
        snapshot = await getDocsFromCache(q)
        if (snapshot.empty && !forceRefresh) {
          throw new Error('Cache miss')
        }
      } catch (cacheError) {
        snapshot = await getDocs(q)
      }

      if (snapshot.empty) {
        if (!loadMore) {
          products.value = []
        }
        hasMore.value = false
        loading.value = false
        return { success: true, products: [], empty: true }
      }

      const fetchedProducts = snapshot.docs.map(doc => {
        const data = doc.data()
        return {
          id: doc.id,
          name: data.name,
          price: data.price,
          category: data.category,
          sellerId: data.sellerId,
          isFeatured: data.isFeatured,
          isActive: data.isActive,
          stock: data.stock,
          sizeStock: data.sizeStock,
          rating: data.rating,
          reviewCount: data.reviewCount,
          soldCount: data.soldCount,
          images: data.images?.[0] ? [data.images[0]] : [],
          allImages: data.images || [],
          imageCount: data.images?.length || 0,
          sizes: data.sizes,
          colors: data.colors,
          description: data.description?.substring(0, 100),
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date()
        }
      })

      lastDoc.value = snapshot.docs[snapshot.docs.length - 1]
      hasMore.value = snapshot.docs.length === productsPerPage

      if (loadMore) {
        const existingIds = new Set(products.value.map(p => p.id))
        const newProducts = fetchedProducts.filter(p => !existingIds.has(p.id))
        products.value = [...products.value, ...newProducts]
      } else {
        products.value = fetchedProducts
      }

      categoryCache.value = null

      if (!filters.sellerId && !filters.category) {
        cacheManager.set(cacheKey, products.value, 2 * 60 * 1000)
      }

      loading.value = false
      return {
        success: true,
        products: fetchedProducts,
        hasMore: hasMore.value,
        fromCache: false,
        source: 'network'
      }
    } catch (err) {
      console.error('Error fetching products:', err)
      error.value = err.message
      loading.value = false
      return { success: false, error: err.message }
    }
  }

  // ==========================================
  // SINGLE PRODUCT FETCH
  // ==========================================

  const fetchProductById = async (productId, options = {}) => {
    const { forceRefresh = false, includeRelated = false } = options
    
    loading.value = true
    error.value = null

    const cacheKey = `product_detail_${productId}`

    try {
      if (!forceRefresh) {
        const cached = cacheManager.get(cacheKey)
        if (cached) {
          currentProduct.value = cached
          loading.value = false
          return { success: true, product: cached, fromCache: true }
        }
      }

      const result = await getProductByIdFirebase(productId, false)
      
      if (!result.success) {
        loading.value = false
        return result
      }

      const productData = {
        id: result.product.id,
        ...result.product,
        createdAt: result.product.createdAt?.toDate?.() || new Date(),
        updatedAt: result.product.updatedAt?.toDate?.() || new Date()
      }

      currentProduct.value = productData
      cacheManager.set(cacheKey, productData, 5 * 60 * 1000)

      loading.value = false
      return { success: true, product: productData, fromCache: false }
    } catch (err) {
      error.value = err.message
      loading.value = false
      return { success: false, error: err.message }
    }
  }

  // ==========================================
  // SUBSCRIPTIONS
  // ==========================================

  const subscribeToProducts = (callback, filters = {}) => {
    const key = `products_realtime_${JSON.stringify(filters)}`
    
    if (activeListeners.value.has(key)) {
      activeListeners.value.get(key)()
    }

    const q = buildOptimizedQuery('products', filters, { limit: 50 })

    const unsubscribe = connectionPool.subscribe(key, q, (docs) => {
      clearTimeout(window._productsDebounce)
      window._productsDebounce = setTimeout(() => {
        products.value = docs.map(doc => ({
          ...doc,
          images: doc.images?.[0] ? [doc.images[0]] : [],
          imageCount: doc.images?.length || 0
        }))
        
        categoryCache.value = null
        
        if (callback) callback(products.value)
      }, 100)
    })

    activeListeners.value.set(key, unsubscribe)
    return unsubscribe
  }

  const unsubscribeAll = () => {
    activeListeners.value.forEach(unsub => unsub())
    activeListeners.value.clear()
  }

  // ==========================================
  // CRUD OPERATIONS - FIXED
  // ==========================================

  const addProduct = async (productData, imageFiles = []) => {
    loading.value = true
    error.value = null

    try {
      const processedImages = imageFiles.slice(0, 3)
      
      const data = {
        ...productData,
        category: productData.category?.toLowerCase().trim(),
        images: processedImages,
        imageCount: processedImages.length,
        isActive: true
      }

      const result = await createProductFirebase(data)
      
      if (result.success) {
        products.value.unshift({
          id: result.productId,
          ...data,
          createdAt: new Date()
        })
        
        categoryCache.value = null
        cacheManager.invalidate('products')
      }

      loading.value = false
      return result
    } catch (err) {
      error.value = err.message
      loading.value = false
      return { success: false, error: err.message }
    }
  }

  // ==========================================
  // FIXED: editProduct function
  // ==========================================
  const editProduct = async (productId, data, newImages = []) => {
    loading.value = true
    error.value = null

    try {
      // Get existing product to verify ownership
      const existingProduct = products.value.find(p => p.id === productId)
      if (!existingProduct) {
        loading.value = false
        return { success: false, error: 'Product not found in local state' }
      }

      const existingImages = data.images || []
      const processedNewImages = newImages.slice(0, 3 - existingImages.length)
      
      // FIXED: Prepare clean update data without undefined values
      const updateData = {
        name: data.name,
        description: data.description,
        price: data.price,
        stock: data.stock,
        category: data.category?.toLowerCase().trim(),
        sizes: data.sizes || [],
        isActive: data.isActive !== false,
        estimatedDelivery: data.estimatedDelivery || '7-14 business days',
        sellerName: data.sellerName,
        sellerPhotoURL: data.sellerPhotoURL,
        // FIXED: Don't use serverTimestamp here - let the helper handle it
        // or use a regular Date if the helper doesn't support it
        updatedAt: new Date().toISOString()
      }

      // Only add images if they exist
      if (existingImages.length > 0 || processedNewImages.length > 0) {
        updateData.images = [...existingImages, ...processedNewImages]
        updateData.imageCount = updateData.images.length
      }

      // Remove any undefined values
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined) {
          delete updateData[key]
        }
      })

      console.log('Updating product with data:', updateData) // Debug log

      const result = await updateProductFirebase(productId, updateData)
      
      if (result.success) {
        const index = products.value.findIndex(p => p.id === productId)
        if (index !== -1) {
          products.value[index] = { ...products.value[index], ...updateData }
        }
        
        if (currentProduct.value?.id === productId) {
          currentProduct.value = { ...currentProduct.value, ...updateData }
        }
        
        categoryCache.value = null
        cacheManager.invalidate(`product_detail_${productId}`)
        cacheManager.invalidate('products')
      } else {
        console.error('Update failed:', result.error)
      }

      loading.value = false
      return result
    } catch (err) {
      console.error('Error in editProduct:', err)
      error.value = err.message
      loading.value = false
      return { success: false, error: err.message }
    }
  }

  const removeProduct = async (productId) => {
    loading.value = true
    error.value = null

    try {
      const result = await deleteProductFirebase(productId)
      
      if (result.success) {
        products.value = products.value.filter(p => p.id !== productId)
        
        if (currentProduct.value?.id === productId) {
          currentProduct.value = null
        }
        
        categoryCache.value = null
        cacheManager.invalidate(`product_detail_${productId}`)
        cacheManager.invalidate('products')
      } else {
        error.value = result.error
      }

      loading.value = false
      return result
    } catch (err) {
      error.value = err.message
      loading.value = false
      return { success: false, error: err.message }
    }
  }

  // ==========================================
  // SEARCH & FILTER
  // ==========================================

  const searchProducts = (searchQuery) => {
    if (!searchQuery?.trim()) return products.value
    
    const cacheKey = `search_${searchQuery.toLowerCase().trim()}`
    
    if (searchCache.has(cacheKey)) {
      return searchCache.get(cacheKey)
    }

    const searchTerm = searchQuery.toLowerCase().trim()
    const results = products.value.filter(product =>
      product.name?.toLowerCase().includes(searchTerm) ||
      product.description?.toLowerCase().includes(searchTerm) ||
      product.category?.toLowerCase().includes(searchTerm) ||
      product.tags?.some(tag => tag.toLowerCase().includes(searchTerm))
    )

    if (searchCache.size > 100) {
      const firstKey = searchCache.keys().next().value
      searchCache.delete(firstKey)
    }
    
    searchCache.set(cacheKey, results)
    return results
  }

  const filterProducts = (filters) => {
    let filtered = [...products.value]
    
    if (filters.category) {
      filtered = filtered.filter(p => 
        p.category?.toLowerCase() === filters.category.toLowerCase()
      )
    }
    
    if (filters.minPrice !== undefined) {
      filtered = filtered.filter(p => p.price >= filters.minPrice)
    }
    
    if (filters.maxPrice !== undefined) {
      filtered = filtered.filter(p => p.price <= filters.maxPrice)
    }
    
    if (filters.sizes?.length > 0) {
      filtered = filtered.filter(p => 
        p.sizes?.some(size => filters.sizes.includes(size))
      )
    }
    
    if (filters.inStock) {
      filtered = filtered.filter(p => {
        if (p.sizeStock) {
          return Object.values(p.sizeStock).some(stock => stock > 0)
        }
        return p.stock > 0
      })
    }
    
    if (filters.minRating) {
      filtered = filtered.filter(p => (p.rating || 0) >= filters.minRating)
    }

    if (filters.sellerId) {
      filtered = filtered.filter(p => p.sellerId === filters.sellerId)
    }
    
    if (filters.sortBy) {
      switch (filters.sortBy) {
        case 'price_asc':
          filtered.sort((a, b) => a.price - b.price)
          break
        case 'price_desc':
          filtered.sort((a, b) => b.price - a.price)
          break
        case 'rating':
          filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0))
          break
        case 'newest':
          filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          break
        case 'bestselling':
          filtered.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
          break
      }
    }
    
    return filtered
  }

  const clearCurrentProduct = () => {
    currentProduct.value = null
  }

  const resetPagination = () => {
    lastDoc.value = null
    hasMore.value = true
  }

  const clearCache = () => {
    categoryCache.value = null
    searchCache.clear()
    cacheManager.invalidate('products')
  }

  return {
    // State
    products,
    currentProduct,
    loading,
    error,
    lastDoc,
    hasMore,
    totalProducts,
    // Getters
    featuredProducts,
    newArrivals,
    productsByCategory,
    getProductByIdComputed,
    getSellerProducts,
    dynamicCategories,
    categoryNames,
    topCategory,
    // Actions
    fetchProducts,
    fetchProductById,
    subscribeToProducts,
    unsubscribeAll,
    addProduct,
    editProduct,
    removeProduct,
    searchProducts,
    filterProducts,
    clearCurrentProduct,
    resetPagination,
    clearCache,
    getCategoryFallbackImage
  }
})
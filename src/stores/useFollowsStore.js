// src/stores/useFollowsStore.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  collection,
  addDoc,
  deleteDoc,
  query,
  where,
  getDocs,
  doc,
  serverTimestamp,
  getDoc
} from 'firebase/firestore'
import { db } from '@/firebase/config'

export const useFollowsStore = defineStore('follows', () => {
  // State
  const followedSellers = ref([])
  const loading = ref(false)
  const error = ref(null)
  const initialized = ref(false)

  // Getters
  const followedSellerIds = computed(() => 
    followedSellers.value.map(f => f.sellerId)
  )

  const isFollowing = computed(() => (sellerId) => 
    followedSellerIds.value.includes(sellerId)
  )

  // ==========================================
  // FOLLOW OPERATIONS
  // ==========================================

  const followStore = async (userId, sellerId) => {
    if (!userId || !sellerId) {
      return { success: false, error: 'Missing userId or sellerId' }
    }

    loading.value = true
    error.value = null

    try {
      // Check if already following
      const existing = followedSellers.value.find(
        f => f.sellerId === sellerId
      )
      if (existing) {
        loading.value = false
        return { success: true, alreadyFollowing: true }
      }

      const followData = {
        userId,
        sellerId,
        createdAt: serverTimestamp()
      }

      const docRef = await addDoc(collection(db, 'follows'), followData)
      
      // Optimistic update
      followedSellers.value.push({
        id: docRef.id,
        ...followData,
        createdAt: new Date()
      })

      loading.value = false
      return { success: true, followId: docRef.id }
    } catch (err) {
      console.error('Follow store error:', err)
      error.value = err.message
      loading.value = false
      return { success: false, error: err.message }
    }
  }

  const unfollowStore = async (userId, sellerId) => {
    loading.value = true
    error.value = null

    try {
      // Find the follow document
      const followDoc = followedSellers.value.find(
        f => f.sellerId === sellerId && f.userId === userId
      )

      if (!followDoc) {
        loading.value = false
        return { success: false, error: 'Not following this store' }
      }

      await deleteDoc(doc(db, 'follows', followDoc.id))
      
      // Optimistic update
      followedSellers.value = followedSellers.value.filter(
        f => f.id !== followDoc.id
      )

      loading.value = false
      return { success: true }
    } catch (err) {
      console.error('Unfollow store error:', err)
      error.value = err.message
      loading.value = false
      return { success: false, error: err.message }
    }
  }

  const toggleFollow = async (userId, sellerId) => {
    if (isFollowing.value(sellerId)) {
      return await unfollowStore(userId, sellerId)
    } else {
      return await followStore(userId, sellerId)
    }
  }

  // ==========================================
  // FETCH FOLLOWS
  // ==========================================

  const fetchFollowedSellers = async (userId) => {
    if (!userId) {
      followedSellers.value = []
      initialized.value = false
      return { success: false, error: 'No userId provided' }
    }

    // Don't refetch if already initialized
    if (initialized.value) {
      return { success: true, fromCache: true }
    }

    loading.value = true
    error.value = null

    try {
      // Query only the current user's follows
      const q = query(
        collection(db, 'follows'),
        where('userId', '==', userId)
      )

      const snapshot = await getDocs(q)
      
      followedSellers.value = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date()
      }))

      initialized.value = true
      loading.value = false

      return { 
        success: true, 
        count: followedSellers.value.length 
      }
    } catch (err) {
      console.error('Fetch follows error:', err)
      error.value = err.message
      loading.value = false
      return { success: false, error: err.message }
    }
  }

  // Check if following a specific seller (single document check)
  const checkIfFollowing = async (userId, sellerId) => {
    if (!userId || !sellerId) return false

    try {
      const q = query(
        collection(db, 'follows'),
        where('userId', '==', userId),
        where('sellerId', '==', sellerId)
      )

      const snapshot = await getDocs(q)
      return !snapshot.empty
    } catch (err) {
      console.error('Check if following error:', err)
      return false
    }
  }

  const clearFollows = () => {
    followedSellers.value = []
    initialized.value = false
  }

  return {
    // State
    followedSellers,
    loading,
    error,
    initialized,
    // Getters
    followedSellerIds,
    isFollowing,
    // Actions
    followStore,
    unfollowStore,
    toggleFollow,
    fetchFollowedSellers,
    checkIfFollowing,
    clearFollows
  }
})
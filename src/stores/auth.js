// src/stores/auth.js
import { defineStore } from 'pinia'
import { ref, computed, shallowRef } from 'vue'
import {
  auth,
  onAuthStateChanged,
  signInWithGoogle,
  loginWithEmail,
  registerWithEmail,
  logoutUser,
  getUserData,
  updateUserData,
  USER_ROLES,
  cacheManager,
  getIdTokenResult,
  refreshUserToken
} from '@/firebase/config'

export { USER_ROLES }

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = shallowRef(null)
  const userData = shallowRef(null)
  const loading = ref(true)
  const error = ref(null)
  const tokenClaims = shallowRef(null)
  const authInitialized = ref(false)

  // ==========================================
  // GETTERS
  // ==========================================

  const isAuthenticated = computed(() => !!user.value)
  
  // FIX: Check tokenClaims first, then userData, then default to BUYER
  // This ensures UI updates immediately when userData is fetched, even if token is stale
  const userRole = computed(() => {
    if (tokenClaims.value?.role) return tokenClaims.value.role
    if (userData.value?.role) return userData.value.role
    return USER_ROLES.BUYER
  })

  const isAdmin = computed(() => userRole.value === USER_ROLES.ADMIN)
  const isSeller = computed(() => userRole.value === USER_ROLES.SELLER)
  const isBuyer = computed(() => userRole.value === USER_ROLES.BUYER)
  const isCustomerService = computed(() => userRole.value === USER_ROLES.CUSTOMER_SERVICE)
  
  const userCurrency = computed(() => userData.value?.currency || 'USD')
  const userCountry = computed(() => userData.value?.address?.country || 'US')

  // ==========================================
  // INITIALIZATION
  // ==========================================

  const initAuth = () => {
    return new Promise((resolve) => {
      // Check localStorage for instant UI feedback
      const cachedAuth = localStorage.getItem('auth_state')
      if (cachedAuth) {
        try {
          const parsed = JSON.parse(cachedAuth)
          if (parsed.user) {
            user.value = parsed.user
            tokenClaims.value = parsed.claims
          }
        } catch (e) {
          localStorage.removeItem('auth_state')
        }
      }

      onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          user.value = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
            emailVerified: firebaseUser.emailVerified
          }

          // Get token claims
          try {
            const tokenResult = await getIdTokenResult(firebaseUser, true)
            tokenClaims.value = tokenResult.claims
          } catch (e) {
            console.error('Token error:', e)
          }

          // Fetch user data (CRITICAL for Role)
          try {
            const cacheKey = `user_data_${firebaseUser.uid}`
            const cached = cacheManager.get(cacheKey)
            if (cached) {
              userData.value = cached
            }
            
            // Always refresh from server
            const userResult = await getUserData(firebaseUser.uid, true)
            if (userResult.success) {
              userData.value = userResult.data
              cacheManager.set(cacheKey, userResult.data, 10 * 60 * 1000)
              
              localStorage.setItem('auth_state', JSON.stringify({
                user: user.value,
                claims: tokenClaims.value,
                timestamp: Date.now()
              }))
            }
          } catch (e) {
            console.error('User data fetch error:', e)
          }
        } else {
          user.value = null
          userData.value = null
          tokenClaims.value = null
          localStorage.removeItem('auth_state')
        }

        loading.value = false
        authInitialized.value = true
        resolve()
      })
    })
  }

  // ==========================================
  // AUTH ACTIONS
  // ==========================================

  const googleSignIn = async () => {
    loading.value = true
    error.value = null
    
    try {
      const result = await signInWithGoogle()
      
      if (result.success) {
        user.value = {
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName,
          photoURL: result.user.photoURL
        }
        
        const tokenResult = await getIdTokenResult(result.user, true)
        tokenClaims.value = tokenResult.claims
        
        const userResult = await getUserData(result.user.uid)
        if (userResult.success) {
          userData.value = userResult.data
          cacheManager.set(`user_data_${result.user.uid}`, userResult.data, 10 * 60 * 1000)
        }
      } else {
        error.value = result.error
      }
      
      return result
    } catch (err) {
      error.value = err.message
      return { success: false, error: err.message }
    } finally {
      loading.value = false
    }
  }

 const emailLogin = async (email, password) => {
    loading.value = true
    error.value = null
    
    try {
      const result = await loginWithEmail(email, password)
      
      if (result.success) {
        user.value = {
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName
        }
        
        const tokenResult = await getIdTokenResult(result.user, true)
        tokenClaims.value = tokenResult.claims
        
        const userResult = await getUserData(result.user.uid)
        if (userResult.success) {
          userData.value = userResult.data
          cacheManager.set(`user_data_${result.user.uid}`, userResult.data, 10 * 60 * 1000)
        }
      } else {
        error.value = result.error
      }
      
      return result
    } catch (err) {
      error.value = err.message
      return { success: false, error: err.message }
    } finally {
      loading.value = false
    }
  }
  const emailRegister = async (email, password, displayName, role = USER_ROLES.BUYER) => {
    loading.value = true
    error.value = null
    
    try {
      const result = await registerWithEmail(email, password, displayName, role)
      
      if (result.success) {
        user.value = {
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName
        }
        
        const tokenResult = await getIdTokenResult(result.user, true)
        tokenClaims.value = tokenResult.claims
        
        const userResult = await getUserData(result.user.uid)
        if (userResult.success) {
          userData.value = userResult.data
        }
      } else {
        error.value = result.error
      }
      
      return result
    } catch (err) {
      error.value = err.message
      return { success: false, error: err.message }
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    loading.value = true
    
    try {
      const result = await logoutUser()
      
      if (result.success) {
        user.value = null
        userData.value = null
        tokenClaims.value = null
        cacheManager.invalidateAll()
        localStorage.removeItem('auth_state')
      }
      
      return result
    } catch (err) {
      error.value = err.message
      return { success: false, error: err.message }
    } finally {
      loading.value = false
    }
  }

  const updateProfile = async (data) => {
    if (!user.value) return { success: false, error: 'Not authenticated' }
    
    loading.value = true
    
    try {
      const result = await updateUserData(user.value.uid, data)
      
      if (result.success) {
        const userResult = await getUserData(user.value.uid)
        if (userResult.success) {
          userData.value = userResult.data
          cacheManager.set(`user_data_${user.value.uid}`, userResult.data, 10 * 60 * 1000)
        }
      } else {
        error.value = result.error
      }
      
      return result
    } catch (err) {
      error.value = err.message
      return { success: false, error: err.message }
    } finally {
      loading.value = false
    }
  }

  const setCurrency = async (currency) => {
    return await updateProfile({ currency })
  }

  const setCountry = async (country) => {
    const currentAddress = userData.value?.address || {}
    return await updateProfile({
      address: { ...currentAddress, country }
    })
  }

  const refreshRole = async () => {
    const refreshed = await refreshUserToken()
    if (refreshed) {
      tokenClaims.value = refreshed.claims
    }
    return refreshed
  }

  return {
    // State
    user,
    userData,
    loading,
    error,
    tokenClaims,
    authInitialized,
    // Getters
    isAuthenticated,
    isAdmin,
    isSeller,
    isBuyer,
    isCustomerService,
    userRole,
    userCurrency,
    userCountry,
    // Actions
    initAuth,
    googleSignIn,
    emailLogin,
    emailRegister,
    logout,
    updateProfile,
    setCurrency,
    setCountry,
    refreshRole
  }
})
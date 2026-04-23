// src/stores/useCartStore.js
import { defineStore } from 'pinia'
import { ref, computed, shallowRef } from 'vue'
import { 
  db, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  serverTimestamp,
  cacheManager,
  connectionPool
} from '@/firebase/config'

export const useCartStore = defineStore('cart', () => {
  // State
  const items = ref([])
  const loading = ref(false)
  const error = ref(null)
  const cartSynced = ref(false)
  const pendingSync = ref(false)

  // Getters
  const itemCount = computed(() => {
    return items.value.reduce((total, item) => total + item.quantity, 0)
  })

  const subtotal = computed(() => {
    return items.value.reduce((total, item) => {
      return total + (item.price * item.quantity)
    }, 0)
  })

  const shippingCost = computed(() => {
    return subtotal.value >= 100 ? 0 : 15
  })

  const tax = computed(() => {
    return subtotal.value * 0.08
  })

  const total = computed(() => {
    return subtotal.value + shippingCost.value + tax.value
  })

  const isEmpty = computed(() => items.value.length === 0)

  const cartSummary = computed(() => ({
    items: items.value,
    itemCount: itemCount.value,
    subtotal: subtotal.value,
    shipping: shippingCost.value,
    tax: tax.value,
    total: total.value
  }))

  // ==========================================
  // LOCAL STORAGE SYNC
  // ==========================================

  const saveToLocalStorage = () => {
    try {
      localStorage.setItem('luxxy_cart', JSON.stringify({
        items: items.value,
        timestamp: Date.now()
      }))
    } catch (e) {
      console.warn('Failed to save cart to localStorage:', e)
    }
  }

  const loadFromLocalStorage = () => {
    try {
      const saved = localStorage.getItem('luxxy_cart')
      if (saved) {
        const data = JSON.parse(saved)
        // Check if not too old (7 days)
        if (Date.now() - data.timestamp < 7 * 24 * 60 * 60 * 1000) {
          items.value = data.items || []
          return true
        }
      }
    } catch (e) {
      console.warn('Failed to load cart from localStorage:', e)
    }
    return false
  }

  // ==========================================
  // FIRESTORE SYNC (DEBOUNCED)
  // ==========================================

  let syncTimeout = null
  const debouncedSync = (userId) => {
    clearTimeout(syncTimeout)
    pendingSync.value = true
    syncTimeout = setTimeout(() => syncToFirestore(userId), 500)
  }

  const syncToFirestore = async (userId) => {
    if (!userId) return
    
    try {
      await setDoc(doc(db, 'carts', userId), {
        items: items.value,
        updatedAt: serverTimestamp(),
        itemCount: itemCount.value,
        total: total.value
      }, { merge: true })
      
      cartSynced.value = true
      pendingSync.value = false
    } catch (err) {
      console.error('Cart sync error:', err)
      error.value = err.message
    }
  }

  const loadCart = async (userId) => {
    loading.value = true
    
    try {
      if (!userId) {
        // Load from localStorage for guests
        loadFromLocalStorage()
        loading.value = false
        return { success: true, source: 'local' }
      }

      // Try cache first
      const cacheKey = `cart_${userId}`
      const cached = cacheManager.get(cacheKey)
      
      if (cached) {
        items.value = cached.items
      }

      // Fetch from Firestore
      const cartDoc = await getDoc(doc(db, 'carts', userId))
      
      if (cartDoc.exists()) {
        const data = cartDoc.data()
        items.value = data.items || []
        cacheManager.set(cacheKey, { items: items.value }, 5 * 60 * 1000)
        cartSynced.value = true
      } else {
        // Create new cart
        await setDoc(doc(db, 'carts', userId), {
          items: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          itemCount: 0,
          total: 0
        })
        items.value = []
      }
      
      loading.value = false
      return { success: true, source: 'firestore' }
    } catch (err) {
      error.value = err.message
      // Fallback to localStorage
      loadFromLocalStorage()
      loading.value = false
      return { success: false, error: err.message }
    }
  }

  const saveCart = async (userId) => {
    saveToLocalStorage()
    if (userId) {
      debouncedSync(userId)
    }
    return { success: true }
  }

  // ==========================================
  // CART OPERATIONS
  // ==========================================

  const addToCart = async (product, quantity = 1, size = null, userId = null) => {
    const existingItemIndex = items.value.findIndex(
      item => item.productId === product.id && item.size === size
    )

    if (existingItemIndex > -1) {
      items.value[existingItemIndex].quantity += quantity
    } else {
      items.value.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.images?.[0] || '',
        quantity,
        size,
        sellerId: product.sellerId,
        estimatedDelivery: product.estimatedDelivery || '7-14 days',
        addedAt: Date.now()
      })
    }

    await saveCart(userId)
    return { success: true, itemCount: itemCount.value }
  }

  const removeFromCart = async (productId, size = null, userId = null) => {
    const initialLength = items.value.length
    items.value = items.value.filter(
      item => !(item.productId === productId && item.size === size)
    )
    
    if (items.value.length !== initialLength) {
      await saveCart(userId)
      return { success: true }
    }
    
    return { success: false, error: 'Item not found' }
  }

  const updateQuantity = async (productId, quantity, size = null, userId = null) => {
    if (quantity < 1) {
      return removeFromCart(productId, size, userId)
    }

    const itemIndex = items.value.findIndex(
      item => item.productId === productId && item.size === size
    )

    if (itemIndex > -1) {
      items.value[itemIndex].quantity = quantity
      await saveCart(userId)
      return { success: true }
    }

    return { success: false, error: 'Item not found' }
  }

  const clearCart = async (userId = null) => {
    items.value = []
    await saveCart(userId)
    
    if (userId) {
      try {
        await setDoc(doc(db, 'carts', userId), {
          items: [],
          updatedAt: serverTimestamp(),
          itemCount: 0,
          total: 0
        })
      } catch (err) {
        console.error('Clear cart error:', err)
      }
    }
    
    return { success: true }
  }

  const mergeGuestCart = async (userId) => {
    const guestCart = localStorage.getItem('luxxy_cart')
    
    if (guestCart) {
      const guestData = JSON.parse(guestCart)
      const guestItems = guestData.items || []
      
      if (guestItems.length === 0) return { success: true }
      
      // Load user's existing cart
      await loadCart(userId)
      
      // Merge items
      for (const guestItem of guestItems) {
        const existingItem = items.value.find(
          item => item.productId === guestItem.productId && item.size === guestItem.size
        )
        
        if (existingItem) {
          existingItem.quantity += guestItem.quantity
        } else {
          items.value.push(guestItem)
        }
      }
      
      // Save merged cart
      await syncToFirestore(userId)
      
      // Clear guest cart
      localStorage.removeItem('luxxy_cart')
      
      return { success: true, mergedItems: guestItems.length }
    }
    
    return { success: true, mergedItems: 0 }
  }

  const getCartForCheckout = () => {
    return {
      items: items.value.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        size: item.size,
        price: item.price,
        sellerId: item.sellerId
      })),
      subtotal: subtotal.value,
      shipping: shippingCost.value,
      tax: tax.value,
      total: total.value
    }
  }

  const subscribeToCart = (userId, callback) => {
    if (!userId) return () => {}
    
    return connectionPool.subscribeDoc(
      `cart_${userId}`,
      doc(db, 'carts', userId),
      (data) => {
        if (data && data.items) {
          items.value = data.items
          callback(data)
        }
      }
    )
  }

  return {
    // State
    items,
    loading,
    error,
    cartSynced,
    pendingSync,
    // Getters
    itemCount,
    subtotal,
    shippingCost,
    tax,
    total,
    isEmpty,
    cartSummary,
    // Actions
    loadCart,
    saveCart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    mergeGuestCart,
    getCartForCheckout,
    subscribeToCart
  }
})
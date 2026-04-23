// src/firebase/config.js
import { initializeApp, getApps, getApp } from 'firebase/app'
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  updateProfile,
  getIdTokenResult,
  connectAuthEmulator
} from 'firebase/auth'
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  addDoc, 
  serverTimestamp, 
  onSnapshot, 
  writeBatch, 
  increment, 
  runTransaction,
  enableIndexedDbPersistence,
  CACHE_SIZE_UNLIMITED,
  getDocsFromCache,
  getDocFromCache,
  startAfter,
  endBefore,
  limitToLast,
  connectFirestoreEmulator,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  queryEqual,
  QuerySnapshot,
  DocumentSnapshot
} from 'firebase/firestore'
import { getFunctions, httpsCallable, connectFunctionsEmulator } from 'firebase/functions'

// ==========================================
// FIREBASE CONFIGURATION
// ==========================================

const firebaseConfig = {
  apiKey: "AIzaSyA1_7bdiJKL-sMF_nq3TLe9QkDRB3wbL4k",
  authDomain: "ichigo-885be.firebaseapp.com",
  projectId: "ichigo-885be",
  messagingSenderId: "1080803196523",
  appId: "1:1080803196523:web:d0fef7cdac44cc8f9afb2e"
}

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp()

// Initialize Firestore with persistent cache (multi-tab support)
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager(),
    cacheSizeBytes: CACHE_SIZE_UNLIMITED
  })
})

const auth = getAuth(app)
const functions = getFunctions(app)
const googleProvider = new GoogleAuthProvider()

// ==========================================
// CONSTANTS & ENUMS
// ==========================================

export const USER_ROLES = {
  ADMIN: 'admin',
  SELLER: 'seller',
  BUYER: 'buyer',
  CUSTOMER_SERVICE: 'customer_service'
}

// ==========================================
// UPDATED ORDER STATUS WITH GCASH SUPPORT
// ==========================================
export const ORDER_STATUS = {
  PENDING_PAYMENT: 'pending_payment',  // NEW: Waiting for GCash/payment confirmation
  PENDING: 'pending',                   // Payment received, awaiting processing
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  REFUND_REQUESTED: 'refund_requested',
  REFUNDED: 'refunded',
  PAYMENT_FAILED: 'payment_failed'      // NEW: Payment attempt failed
}

// ==========================================
// PAYMENT METHODS
// ==========================================
export const PAYMENT_METHODS = {
  CARD: 'card',
  PAYPAL: 'paypal',
  GCASH: 'gcash',
  BANK_TRANSFER: 'bank_transfer',
  COD: 'cod'  // Cash on Delivery
}

// ==========================================
// CONNECTION POOL & LISTENER MANAGEMENT
// ==========================================

class ConnectionPool {
  constructor() {
    this.activeListeners = new Map()
    this.pendingWrites = []
    this.batchTimeout = null
    this.maxBatchSize = 500
    this.writeQueue = Promise.resolve()
  }

  queueWrite(operation) {
    this.pendingWrites.push(operation)
    
    if (this.pendingWrites.length >= this.maxBatchSize) {
      return this.flushWrites()
    } else {
      clearTimeout(this.batchTimeout)
      this.batchTimeout = setTimeout(() => this.flushWrites(), 50)
    }
  }

  async flushWrites() {
    if (this.pendingWrites.length === 0) return
    
    const batch = writeBatch(db)
    const operations = this.pendingWrites.splice(0, this.maxBatchSize)
    
    operations.forEach(op => op(batch))
    
    try {
      await batch.commit()
    } catch (error) {
      console.error('Batch write error:', error)
      throw error
    }
  }

  subscribe(key, queryRef, callback, options = {}) {
    // Unsubscribe existing listener for this key
    if (this.activeListeners.has(key)) {
      this.activeListeners.get(key)()
    }

    const unsubscribe = onSnapshot(queryRef, {
      includeMetadataChanges: options.includeMetadataChanges || false
    }, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data(),
        _fromCache: snapshot.metadata.fromCache,
        _hasPendingWrites: snapshot.metadata.hasPendingWrites
      }))
      
      callback(docs, snapshot)
    }, (error) => {
      console.error(`Listener error for ${key}:`, error)
      if (options.onError) options.onError(error)
    })

    this.activeListeners.set(key, unsubscribe)
    return unsubscribe
  }

  subscribeDoc(key, docRef, callback, options = {}) {
    if (this.activeListeners.has(key)) {
      this.activeListeners.get(key)()
    }

    const unsubscribe = onSnapshot(docRef, {
      includeMetadataChanges: options.includeMetadataChanges || false
    }, (docSnap) => {
      if (docSnap.exists()) {
        callback({ 
          id: docSnap.id, 
          ...docSnap.data(),
          _fromCache: docSnap.metadata.fromCache,
          _hasPendingWrites: docSnap.metadata.hasPendingWrites
        }, docSnap)
      } else {
        callback(null, docSnap)
      }
    }, (error) => {
      console.error(`Doc listener error for ${key}:`, error)
      if (options.onError) options.onError(error)
    })

    this.activeListeners.set(key, unsubscribe)
    return unsubscribe
  }

  unsubscribe(key) {
    if (this.activeListeners.has(key)) {
      this.activeListeners.get(key)()
      this.activeListeners.delete(key)
    }
  }

  unsubscribeAll() {
    this.activeListeners.forEach(unsub => unsub())
    this.activeListeners.clear()
  }

  getActiveListenerCount() {
    return this.activeListeners.size
  }
}

export const connectionPool = new ConnectionPool()

// ==========================================
// MULTI-LAYER CACHE MANAGER
// ==========================================

class CacheManager {
  constructor() {
    this.memory = new Map()
    this.ttl = new Map()
    this.defaultTTL = 5 * 60 * 1000 // 5 minutes
    this.maxMemorySize = 200
    this.accessOrder = []
  }

  generateKey(base, params = {}) {
    return `${base}_${JSON.stringify(params)}`
  }

  set(key, value, ttl = this.defaultTTL) {
    // LRU eviction
    if (this.memory.size >= this.maxMemorySize && !this.memory.has(key)) {
      const lruKey = this.accessOrder.shift()
      if (lruKey && lruKey !== key) {
        this.memory.delete(lruKey)
        this.ttl.delete(lruKey)
      }
    }

    this.memory.set(key, value)
    this.ttl.set(key, Date.now() + ttl)
    
    // Update access order
    const idx = this.accessOrder.indexOf(key)
    if (idx > -1) this.accessOrder.splice(idx, 1)
    this.accessOrder.push(key)

    return value
  }

  get(key) {
    if (!this.memory.has(key)) return null
    
    const expiry = this.ttl.get(key)
    if (Date.now() > expiry) {
      this.memory.delete(key)
      this.ttl.delete(key)
      const idx = this.accessOrder.indexOf(key)
      if (idx > -1) this.accessOrder.splice(idx, 1)
      return null
    }

    // Update access order (LRU)
    const idx = this.accessOrder.indexOf(key)
    if (idx > -1) this.accessOrder.splice(idx, 1)
    this.accessOrder.push(key)

    return this.memory.get(key)
  }

  invalidate(pattern) {
    const keysToDelete = []
    for (const key of this.memory.keys()) {
      if (key.includes(pattern)) {
        keysToDelete.push(key)
      }
    }
    
    keysToDelete.forEach(key => {
      this.memory.delete(key)
      this.ttl.delete(key)
      const idx = this.accessOrder.indexOf(key)
      if (idx > -1) this.accessOrder.splice(idx, 1)
    })
  }

  invalidateAll() {
    this.memory.clear()
    this.ttl.clear()
    this.accessOrder = []
  }

  getStats() {
    return {
      size: this.memory.size,
      maxSize: this.maxMemorySize,
      keys: Array.from(this.memory.keys())
    }
  }

  // Async wrapper with fetch fallback
  async getOrFetch(key, fetchFn, options = {}) {
    const cached = this.get(key)
    if (cached !== null && !options.forceRefresh) {
      return { data: cached, fromCache: true, source: 'memory' }
    }

    try {
      const data = await fetchFn()
      this.set(key, data, options.ttl)
      return { data, fromCache: false, source: 'network' }
    } catch (error) {
      if (cached !== null && options.useStale) {
        return { data: cached, fromCache: true, source: 'stale' }
      }
      throw error
    }
  }
}

export const cacheManager = new CacheManager()

// ==========================================
// OPTIMIZED QUERY BUILDER
// ==========================================

export const buildOptimizedQuery = (collectionName, filters = {}, options = {}) => {
  const constraints = []
  
  // Always filter by active first for index efficiency
  if (options.includeInactive !== true) {
    constraints.push(where('isActive', '==', true))
  }

  // Apply filters in order of selectivity
  if (filters.sellerId) {
    constraints.push(where('sellerId', '==', filters.sellerId))
  }
  
  if (filters.category) {
    constraints.push(where('category', '==', filters.category.toLowerCase().trim()))
  }

  if (filters.status) {
    constraints.push(where('status', '==', filters.status))
  }

  if (filters.buyerId) {
    constraints.push(where('buyerId', '==', filters.buyerId))
  }

  // Price range filters
  if (filters.minPrice !== undefined) {
    constraints.push(where('price', '>=', filters.minPrice))
  }
  
  if (filters.maxPrice !== undefined) {
    constraints.push(where('price', '<=', filters.maxPrice))
  }

  // Sorting
  const orderField = options.orderBy || 'createdAt'
  const orderDirection = options.orderDirection || 'desc'
  constraints.push(orderBy(orderField, orderDirection))

  // Cursor-based pagination (NEVER use offset)
  if (filters.cursor) {
    constraints.push(startAfter(filters.cursor))
  }

  // Limit with reasonable default
  constraints.push(limit(options.limit || 20))

  return query(collection(db, collectionName), ...constraints)
}

// ==========================================
// BATCH OPERATIONS
// ==========================================

export const batchWrite = async (operations) => {
  const batch = writeBatch(db)
  const timestamp = serverTimestamp()
  
  operations.forEach(({ ref, data, type = 'update' }) => {
    const docRef = typeof ref === 'string' ? doc(db, ref) : ref
    
    switch (type) {
      case 'set':
        batch.set(docRef, { ...data, updatedAt: timestamp, createdAt: timestamp })
        break
      case 'update':
        batch.update(docRef, { ...data, updatedAt: timestamp })
        break
      case 'delete':
        batch.delete(docRef)
        break
    }
  })
  
  await batch.commit()
  return { success: true }
}

// ==========================================
// IMAGE PROCESSING UTILITIES
// ==========================================

export const processImage = (file, options = {}) => {
  return new Promise((resolve, reject) => {
    const {
      maxWidth = 1024,
      maxHeight = 1024,
      quality = 0.85,
      format = 'image/jpeg'
    } = options

    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        let { width, height } = img
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height)
          width = Math.floor(width * ratio)
          height = Math.floor(height * ratio)
        }

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        
        const ctx = canvas.getContext('2d', { alpha: false })
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(img, 0, 0, width, height)

        const base64 = canvas.toDataURL(format, quality)
        resolve(base64)
      }
      img.onerror = reject
      img.src = e.target.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export const compressToSize = (base64, targetSizeMB = 0.9) => {
  let quality = 0.9
  let result = base64
  
  while (quality > 0.1) {
    const sizeInMB = ((result.length * 3) / 4) / (1024 * 1024)
    if (sizeInMB <= targetSizeMB) break
    
    const img = new Image()
    img.src = result
    const canvas = document.createElement('canvas')
    canvas.width = img.width
    canvas.height = img.height
    const ctx = canvas.getContext('2d', { alpha: false })
    ctx.drawImage(img, 0, 0)
    
    quality -= 0.1
    result = canvas.toDataURL('image/jpeg', quality)
  }
  
  return result
}

export const advancedProcessImage = async (file, options = {}) => {
  const {
    targetWidth = 1024,
    targetHeight = 1024,
    maxFileSizeMB = 0.9,
    format = 'image/jpeg',
    quality = 0.9
  } = options

  const base64 = await processImage(file, {
    maxWidth: targetWidth,
    maxHeight: targetHeight,
    quality: 1,
    format
  })

  const sizeInMB = ((base64.length * 3) / 4) / (1024 * 1024)
  if (sizeInMB <= maxFileSizeMB) return base64

  let compressed = compressToSize(base64, maxFileSizeMB)
  
  let finalSize = ((compressed.length * 3) / 4) / (1024 * 1024)
  if (finalSize > maxFileSizeMB) {
    compressed = await processImage(file, {
      maxWidth: 800,
      maxHeight: 800,
      quality: 0.85,
      format
    })
    compressed = compressToSize(compressed, maxFileSizeMB)
  }
  
  finalSize = ((compressed.length * 3) / 4) / (1024 * 1024)
  if (finalSize > maxFileSizeMB) {
    compressed = await processImage(file, {
      maxWidth: 600,
      maxHeight: 600,
      quality: 0.8,
      format
    })
    compressed = compressToSize(compressed, maxFileSizeMB)
  }

  return compressed
}

export const urlToBase64 = (url) => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d', { alpha: false })
      ctx.drawImage(img, 0, 0)
      const base64 = canvas.toDataURL('image/jpeg', 0.9)
      resolve(base64)
    }
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`))
    img.src = url
  })
}

// ==========================================
// AUTH FUNCTIONS
// ==========================================

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider)
    const user = result.user
    
    const userDoc = await getDoc(doc(db, 'users', user.uid))
    
    if (!userDoc.exists()) {
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        profilePictureUrl: '',
        bannerUrl: '',
        role: USER_ROLES.BUYER,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isActive: true,
        phoneNumber: '',
        address: { street: '', city: '', state: '', zipCode: '', country: 'PH' }, // Default to PH for GCash
        currency: 'PHP' // Default to PHP for GCash
      })
    }
    
    await refreshUserToken()
    return { success: true, user }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

export const registerWithEmail = async (email, password, displayName, role = USER_ROLES.BUYER) => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password)
    const user = result.user
    await updateProfile(user, { displayName })
    
    // CRITICAL: Force token refresh before Firestore write
    await user.getIdToken(true)
    await new Promise(resolve => setTimeout(resolve, 500)) // Wait for propagation
    
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      email: user.email,  // Use user.email from auth, not token
      displayName,
      photoURL: '',
      profilePictureUrl: '',
      bannerUrl: '',
      role,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      isActive: true,
      phoneNumber: '',
      address: { street: '', city: '', state: '', zipCode: '', country: 'PH' },
      currency: 'PHP'
    })
    
    return { success: true, user }
  } catch (error) {
    console.error('Registration error:', error)
    return { success: false, error: error.message }
  }
}

export const loginWithEmail = async (email, password) => {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password)
    await refreshUserToken()
    return { success: true, user: result.user }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

export const logoutUser = async () => {
  try {
    await signOut(auth)
    cacheManager.invalidateAll()
    connectionPool.unsubscribeAll()
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

export const refreshUserToken = async () => {
  const user = auth.currentUser
  if (user) {
    await user.getIdToken(true)
    return await getCurrentUserWithRole()
  }
  return null
}

export const getCurrentUserWithRole = async () => {
  const user = auth.currentUser
  if (!user) return null
  
  const tokenResult = await getIdTokenResult(user, true)
  return {
    ...user,
    role: tokenResult.claims.role || USER_ROLES.BUYER,
    isAdmin: tokenResult.claims.role === USER_ROLES.ADMIN,
    isSeller: tokenResult.claims.role === USER_ROLES.SELLER,
    isCustomerService: tokenResult.claims.role === USER_ROLES.CUSTOMER_SERVICE
  }
}

export const getUserData = async (uid, useCache = true) => {
  try {
    let userDoc
    
    if (useCache) {
      try {
        userDoc = await getDocFromCache(doc(db, 'users', uid))
      } catch (e) {
        userDoc = await getDoc(doc(db, 'users', uid))
      }
    } else {
      userDoc = await getDoc(doc(db, 'users', uid))
    }
    
    if (userDoc.exists()) {
      return { 
        success: true, 
        data: userDoc.data(), 
        fromCache: userDoc.metadata?.fromCache || false 
      }
    }
    return { success: false, error: 'User not found' }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

export const updateUserData = async (uid, data) => {
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...data,
      updatedAt: serverTimestamp()
    })
    cacheManager.invalidate(`user_${uid}`)
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

export const setUserRole = async (uid, role) => {
  try {
    const setRoleFunction = httpsCallable(functions, 'setUserRole')
    await setRoleFunction({ uid, role })
    await refreshUserToken()
    cacheManager.invalidate(`user_${uid}`)
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

// ==========================================
// IMAGE SAVE FUNCTIONS
// ==========================================

const detectInputType = async (input) => {
  if (input instanceof File || input instanceof Blob) {
    return { type: 'file', data: input }
  }
  
  if (typeof input === 'string') {
    if (input.startsWith('data:image')) {
      return { type: 'base64', data: input }
    }
    if (input.startsWith('http://') || input.startsWith('https://')) {
      return { type: 'url', data: input }
    }
    return { type: 'url', data: input }
  }
  
  return { type: 'unknown', data: input }
}

export const saveProfilePicture = async (fileOrUrl, userId) => {
  try {
    const input = await detectInputType(fileOrUrl)
    let finalImage
    
    switch (input.type) {
      case 'file':
        const file = input.data
        if (!file.type?.startsWith('image/')) {
          return { success: false, error: 'Please upload an image file (JPEG, PNG, etc.)' }
        }
        finalImage = await advancedProcessImage(file, {
          targetWidth: 1024,
          targetHeight: 1024,
          maxFileSizeMB: 0.3,
          format: 'image/jpeg',
          quality: 0.9
        })
        break
        
      case 'base64':
        finalImage = input.data
        const base64Size = ((finalImage.length * 3) / 4) / (1024 * 1024)
        if (base64Size > 0.9) {
          finalImage = compressToSize(finalImage, 0.9)
        }
        break
        
      case 'url':
        try {
          finalImage = await urlToBase64(input.data)
          const urlSize = ((finalImage.length * 3) / 4) / (1024 * 1024)
          if (urlSize > 0.9) {
            finalImage = compressToSize(finalImage, 0.9)
          }
        } catch (urlError) {
          await updateDoc(doc(db, 'users', userId), {
            profilePictureUrl: input.data,
            updatedAt: serverTimestamp()
          })
          return { success: true, url: input.data, size: 'external URL', warning: 'Saved as URL due to CORS' }
        }
        break
        
      default:
        return { success: false, error: `Invalid input type: ${input.type}. Expected File, URL, or base64.` }
    }
    
    const sizeInMB = ((finalImage.length * 3) / 4) / (1024 * 1024)
    if (sizeInMB > 1) {
      return { success: false, error: `Image too large (${sizeInMB.toFixed(2)}MB). Max 1MB allowed.` }
    }
    
    await updateDoc(doc(db, 'users', userId), {
      profilePictureUrl: finalImage,
      updatedAt: serverTimestamp()
    })
    
    cacheManager.invalidate(`user_${userId}`)
    
    return { success: true, url: finalImage, size: `${sizeInMB.toFixed(2)}MB` }
  } catch (error) {
    console.error('Save Profile Picture Error:', error)
    return { success: false, error: error.message }
  }
}

export const saveBanner = async (fileOrUrl, userId) => {
  try {
    const input = await detectInputType(fileOrUrl)
    let finalImage
    
    switch (input.type) {
      case 'file':
        const file = input.data
        if (!file.type?.startsWith('image/')) {
          return { success: false, error: 'Please upload an image file' }
        }
        finalImage = await advancedProcessImage(file, {
          targetWidth: 1200,
          targetHeight: 400,
          maxFileSizeMB: 0.4,
          format: 'image/jpeg',
          quality: 0.9
        })
        break
        
      case 'base64':
        finalImage = input.data
        const base64Size = ((finalImage.length * 3) / 4) / (1024 * 1024)
        if (base64Size > 0.9) {
          finalImage = compressToSize(finalImage, 0.9)
        }
        break
        
      case 'url':
        try {
          finalImage = await urlToBase64(input.data)
          const urlSize = ((finalImage.length * 3) / 4) / (1024 * 1024)
          if (urlSize > 0.9) {
            finalImage = compressToSize(finalImage, 0.9)
          }
        } catch (urlError) {
          await updateDoc(doc(db, 'users', userId), {
            bannerUrl: input.data,
            updatedAt: serverTimestamp()
          })
          return { success: true, url: input.data, size: 'external URL', warning: 'Saved as URL due to CORS' }
        }
        break
        
      default:
        return { success: false, error: `Invalid input type: ${input.type}` }
    }
    
    const sizeInMB = ((finalImage.length * 3) / 4) / (1024 * 1024)
    if (sizeInMB > 1) {
      return { success: false, error: `Banner too large (${sizeInMB.toFixed(2)}MB). Max 1MB allowed.` }
    }
    
    await updateDoc(doc(db, 'users', userId), {
      bannerUrl: finalImage,
      updatedAt: serverTimestamp()
    })
    
    cacheManager.invalidate(`user_${userId}`)
    
    return { success: true, url: finalImage, size: `${sizeInMB.toFixed(2)}MB` }
  } catch (error) {
    console.error('Save Banner Error:', error)
    return { success: false, error: error.message }
  }
}

export const saveProductImage = async (fileOrUrl, productId) => {
  try {
    const input = await detectInputType(fileOrUrl)
    let finalImage
    
    switch (input.type) {
      case 'file':
        const file = input.data
        if (!file.type?.startsWith('image/')) {
          return { success: false, error: 'Please upload an image file' }
        }
        finalImage = await advancedProcessImage(file, {
          targetWidth: 1024,
          targetHeight: 1024,
          maxFileSizeMB: 0.9,
          format: 'image/jpeg',
          quality: 0.9
        })
        break
        
      case 'base64':
        finalImage = input.data
        const base64Size = ((finalImage.length * 3) / 4) / (1024 * 1024)
        if (base64Size > 0.9) {
          finalImage = compressToSize(finalImage, 0.9)
        }
        break
        
      case 'url':
        try {
          finalImage = await urlToBase64(input.data)
          const urlSize = ((finalImage.length * 3) / 4) / (1024 * 1024)
          if (urlSize > 0.9) {
            finalImage = compressToSize(finalImage, 0.9)
          }
        } catch (urlError) {
          return { success: false, error: 'Cannot use external URL for product image due to CORS. Please upload a file.' }
        }
        break
        
      default:
        return { success: false, error: `Invalid input type: ${input.type}` }
    }
    
    const sizeInMB = ((finalImage.length * 3) / 4) / (1024 * 1024)
    if (sizeInMB > 1) {
      return { success: false, error: 'Image too large' }
    }
    
    const productDoc = await getDoc(doc(db, 'products', productId))
    if (!productDoc.exists()) {
      return { success: false, error: 'Product not found' }
    }
    
    const product = productDoc.data()
    const images = product.images || []
    images.push(finalImage)
    
    await updateDoc(doc(db, 'products', productId), {
      images: images,
      updatedAt: serverTimestamp()
    })
    
    cacheManager.invalidate(`product_${productId}`)
    
    return { success: true, url: finalImage, size: `${sizeInMB.toFixed(2)}MB` }
  } catch (error) {
    console.error('Save Product Image Error:', error)
    return { success: false, error: error.message }
  }
}

export const deleteProfilePicture = async (userId) => {
  try {
    await updateDoc(doc(db, 'users', userId), {
      profilePictureUrl: '',
      updatedAt: serverTimestamp()
    })
    cacheManager.invalidate(`user_${userId}`)
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

export const deleteBanner = async (userId) => {
  try {
    await updateDoc(doc(db, 'users', userId), {
      bannerUrl: '',
      updatedAt: serverTimestamp()
    })
    cacheManager.invalidate(`user_${userId}`)
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

export const deleteProductImage = async (productId, imageIndex) => {
  try {
    const productDoc = await getDoc(doc(db, 'products', productId))
    if (!productDoc.exists()) {
      return { success: false, error: 'Product not found' }
    }
    
    const product = productDoc.data()
    const images = product.images || []
    images.splice(imageIndex, 1)
    
    await updateDoc(doc(db, 'products', productId), {
      images: images,
      updatedAt: serverTimestamp()
    })
    
    cacheManager.invalidate(`product_${productId}`)
    
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

// ==========================================
// PRODUCT FUNCTIONS
// ==========================================

export const createProduct = async (productData) => {
  try {
    const user = auth.currentUser
    if (!user) throw new Error('Not authenticated')
    
    // Use provided timestamps (ISO strings from store) or create new ones
    const timestamp = new Date().toISOString()
    
    const normalizedData = {
      ...productData,
      category: productData.category?.toLowerCase().trim(),
      sellerId: user.uid,
      soldCount: 0,
      rating: 0,
      reviewCount: 0,
      // FIXED: Use provided timestamps or ISO string, not serverTimestamp
      createdAt: productData.createdAt || timestamp,
      updatedAt: productData.updatedAt || timestamp,
      isActive: true
    }
    
    const productRef = await addDoc(collection(db, 'products'), normalizedData)
    cacheManager.invalidate('products')
    
    return { success: true, productId: productRef.id }
  } catch (error) {
    console.error('createProduct error:', error)
    return { success: false, error: error.message }
  }
}

export const updateProduct = async (productId, data) => {
  try {
    const user = auth.currentUser
    if (!user) throw new Error('Not authenticated')
    
    // First verify ownership by getting the existing product
    const productRef = doc(db, 'products', productId)
    const productSnap = await getDoc(productRef)
    
    if (!productSnap.exists()) {
      return { success: false, error: 'Product not found' }
    }
    
    const existingProduct = productSnap.data()
    
    // Verify the current user is the seller
    if (existingProduct.sellerId !== user.uid) {
      return { success: false, error: 'Not authorized to update this product' }
    }
    
    // Clean the update data - remove undefined values and internal fields
    const updateData = {}
    const allowedFields = [
      'name', 'description', 'price', 'stock', 'category', 
      'sizes', 'isActive', 'estimatedDelivery', 'sellerName',
      'sellerPhotoURL', 'images', 'imageCount', 'colors', 'sizeStock'
    ]
    
    allowedFields.forEach(field => {
      if (data[field] !== undefined) {
        updateData[field] = data[field]
      }
    })
    
    if (updateData.category) {
      updateData.category = updateData.category.toLowerCase().trim()
    }
    
    // Use regular ISO string instead of serverTimestamp to avoid permission issues
    updateData.updatedAt = new Date().toISOString()
    
    await updateDoc(productRef, updateData)
    
    cacheManager.invalidate(`product_${productId}`)
    cacheManager.invalidate('products')
    
    return { success: true }
  } catch (error) {
    console.error('updateProduct error:', error)
    return { success: false, error: error.message }
  }
}

export const deleteProduct = async (productId) => {
  try {
    await deleteDoc(doc(db, 'products', productId))
    cacheManager.invalidate(`product_${productId}`)
    cacheManager.invalidate('products')
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

export const getProductById = async (productId, useCache = true) => {
  try {
    let productDoc
    
    if (useCache) {
      try {
        productDoc = await getDocFromCache(doc(db, 'products', productId))
      } catch (e) {
        productDoc = await getDoc(doc(db, 'products', productId))
      }
    } else {
      productDoc = await getDoc(doc(db, 'products', productId))
    }
    
    if (productDoc.exists()) {
      return { 
        success: true, 
        product: { id: productDoc.id, ...productDoc.data() },
        fromCache: productDoc.metadata?.fromCache || false
      }
    }
    return { success: false, error: 'Product not found' }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

// ==========================================
// STOCK MANAGEMENT
// ==========================================

const initiateGcashPayment = async (orderData, amountInPHP) => {
  paymentProcessing.value = true
  error.value = null
  
  try {
    // DEBUG: Log what we're checking
    console.log('=== GCASH PAYMENT DEBUG ===')
    console.log('Order items:', JSON.stringify(orderData.items, null, 2))
    
    // Step 1: Check available stock FIRST (before creating order)
    for (const item of orderData.items) {
      console.log(`\nChecking item: ${item.name}`)
      console.log(`  productId: ${item.productId}`)
      console.log(`  size: "${item.size}" (type: ${typeof item.size})`)
      console.log(`  quantity: ${item.quantity}`)
      
      // FIXED: Handle null/undefined/invalid size properly
      const sizeToCheck = item.size && 
                         item.size !== 'null' && 
                         item.size !== null && 
                         item.size !== undefined && 
                         item.size !== 'undefined' && 
                         item.size !== '' 
                         ? item.size 
                         : null
      
      console.log(`  sizeToCheck (processed): ${sizeToCheck}`)
      
      const stockCheck = await getAvailableStock(item.productId, sizeToCheck)
      
      console.log(`  stockCheck result:`, stockCheck)
      
      if (!stockCheck.success) {
        console.error(`  Stock check failed:`, stockCheck.error)
        throw new Error(`Cannot check stock for "${item.name}": ${stockCheck.error}`)
      }
      
      if (stockCheck.availableStock < item.quantity) {
        console.error(`  Out of stock! Available: ${stockCheck.availableStock}, Requested: ${item.quantity}`)
        throw new Error(`"${item.name}" is out of stock. Available: ${stockCheck.availableStock}, Requested: ${item.quantity}`)
      }
      
      console.log(`  ✓ Stock OK`)
    }
    console.log('=== All items in stock ===')
    
    // Step 2: Create order with RESERVED stock (reserveOnly: true)
    const orderPayload = {
      ...orderData,
      paymentMethod: PAYMENT_METHODS.GCASH,
      status: ORDER_STATUS.PENDING_PAYMENT,
      currency: 'PHP',
      total: amountInPHP
    }
    
    // IMPORTANT: Pass reserveOnly: true to reserve stock instead of deducting
    const orderResult = await createOrderWithStock(orderPayload, { 
      reserveOnly: true, 
      reservationExpiryMinutes: 30 
    })
    
    if (!orderResult.success) {
      throw new Error(orderResult.error || 'Failed to create order')
    }
    
    const orderId = orderResult.orderId
    
    // Step 3: Create GCash payment
    const amountInCentavos = Math.round(amountInPHP * 100)
    
    const paymentResult = await createGcashPayment(
      orderId,
      amountInCentavos,
      `Luxxy Order #${orderId}`,
      {
        buyer_email: orderData.buyerEmail,
        buyer_name: orderData.buyerName,
        buyer_phone: orderData.buyerPhone
      }
    )
    
    if (!paymentResult.success) {
      // IMPORTANT: Release reserved stock if payment creation fails
      await releaseReservedStock(orderId, orderData.items)
      throw new Error(paymentResult.error || 'Failed to initialize GCash payment')
    }
    
    // Step 4: Save payment info to order
    await updateOrderData(orderId, {
      paymentSourceId: paymentResult.sourceId,
      paymentCheckoutUrl: paymentResult.checkoutUrl
    })
    
    // Add to local orders list
    const newOrder = {
      id: orderId,
      ...orderPayload,
      paymentSourceId: paymentResult.sourceId,
      paymentCheckoutUrl: paymentResult.checkoutUrl,
      createdAt: new Date()
    }
    orders.value.unshift(newOrder)
    currentOrder.value = newOrder
    
    paymentProcessing.value = false
    
    return {
      success: true,
      orderId: orderId,
      checkoutUrl: paymentResult.checkoutUrl,
      sourceId: paymentResult.sourceId
    }
    
  } catch (err) {
    console.error('initiateGcashPayment error:', err)
    error.value = err.message
    paymentProcessing.value = false
  }
}

export const decreaseStock = async (items) => {
  try {
    const batch = writeBatch(db)
    for (const item of items) {
      const productRef = doc(db, 'products', item.productId)
      const productDoc = await getDoc(productRef)
      if (!productDoc.exists()) throw new Error(`Product ${item.productId} not found`)
      const product = productDoc.data()
      if (item.size && product.sizeStock) {
        const currentSizeStock = product.sizeStock[item.size] || 0
        if (currentSizeStock < item.quantity) throw new Error(`Insufficient stock for size ${item.size}`)
        batch.update(productRef, { 
          [`sizeStock.${item.size}`]: increment(-item.quantity), 
          updatedAt: serverTimestamp() 
        })
      } else {
        if (product.stock < item.quantity) throw new Error(`Insufficient stock`)
        batch.update(productRef, { 
          stock: increment(-item.quantity), 
          updatedAt: serverTimestamp() 
        })
      }
    }
    await batch.commit()
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

export const restoreStock = async (items) => {
  try {
    const batch = writeBatch(db)
    for (const item of items) {
      const productRef = doc(db, 'products', item.productId)
      const productDoc = await getDoc(productRef)
      if (!productDoc.exists()) continue
      const product = productDoc.data()
      if (item.size && product.sizeStock) {
        batch.update(productRef, { 
          [`sizeStock.${item.size}`]: increment(item.quantity), 
          updatedAt: serverTimestamp() 
        })
      } else {
        batch.update(productRef, { 
          stock: increment(item.quantity), 
          updatedAt: serverTimestamp() 
        })
      }
    }
    await batch.commit()
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

export const createOrderWithStock = async (orderData, options = {}) => {
  const { reserveOnly = false, reservationExpiryMinutes = 30 } = options
  
  try {
    const user = auth.currentUser
    if (!user) throw new Error('Not authenticated')
    
    // Step 1: Check stock availability FIRST (separate read, no batch)
    const stockCheck = await checkStockAvailability(orderData.items)
    if (!stockCheck.success) {
      return { success: false, error: stockCheck.error, insufficient: stockCheck.insufficient }
    }
    
    // Step 2: Create the order FIRST (before stock operations)
    // This ensures order exists even if stock update fails
    const orderRef = await addDoc(collection(db, 'orders'), {
      ...orderData,
      status: orderData.status || ORDER_STATUS.PENDING,
      stockReserved: reserveOnly,
      stockReservationExpiresAt: reserveOnly 
        ? new Date(Date.now() + reservationExpiryMinutes * 60000) 
        : null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
    
    // Step 3: Update stock in a separate batch (AFTER order created)
    // This prevents "read in batch" permission issues
    try {
      const batch = writeBatch(db)
      
      for (const item of orderData.items) {
        const productRef = doc(db, 'products', item.productId)
        
        if (reserveOnly) {
          // RESERVE stock for pending payments (GCash/PayPal)
          if (item.size) {
            batch.update(productRef, {
              [`sizeStock.${item.size}.reserved`]: increment(item.quantity),
              updatedAt: serverTimestamp()
            })
          } else {
            batch.update(productRef, {
              reservedStock: increment(item.quantity),
              updatedAt: serverTimestamp()
            })
          }
        } else {
          // DEDUCT stock permanently for completed payments (Card)
          if (item.size) {
            batch.update(productRef, { 
              [`sizeStock.${item.size}`]: increment(-item.quantity),
              soldCount: increment(item.quantity),
              updatedAt: serverTimestamp() 
            })
          } else {
            batch.update(productRef, { 
              stock: increment(-item.quantity),
              soldCount: increment(item.quantity),
              updatedAt: serverTimestamp() 
            })
          }
        }
      }
      
      await batch.commit()
    } catch (stockError) {
      // If stock update fails, delete the order we just created
      console.error('Stock update failed, rolling back order:', stockError)
      await deleteDoc(doc(db, 'orders', orderRef.id))
      throw new Error('Failed to reserve stock: ' + stockError.message)
    }
    
    cacheManager.invalidate('orders')
    cacheManager.invalidate('products')
    
    return { success: true, orderId: orderRef.id, reserved: reserveOnly }
  } catch (error) {
    console.error('createOrderWithStock error:', error)
    return { success: false, error: error.message }
  }
}

export const checkStockAvailability = async (items) => {
  try {
    const insufficient = []
    for (const item of items) {
      const productDoc = await getDoc(doc(db, 'products', item.productId))
      if (!productDoc.exists()) {
        insufficient.push({ productId: item.productId, reason: 'Product not found' })
        continue
      }
      const product = productDoc.data()
      
      // Handle size properly
      const itemSize = item.size && item.size !== 'null' && item.size !== null ? item.size : null
      
      if (itemSize && product.sizeStock && typeof product.sizeStock === 'object') {
        const sizeStock = product.sizeStock[itemSize] || 0
        // Handle reserved in sizeStock
        const reservedInSize = (product.sizeStock[itemSize] && typeof product.sizeStock[itemSize] === 'object')
          ? (product.sizeStock[itemSize].reserved || 0)
          : 0
        const availableSizeStock = Math.max(0, sizeStock - reservedInSize)
        
        if (availableSizeStock < item.quantity) {
          insufficient.push({ 
            productId: item.productId, 
            productName: product.name, 
            size: itemSize, 
            requested: item.quantity, 
            available: availableSizeStock 
          })
        }
      } else {
        // No size specified - check regular stock
        const regularStock = product.stock || 0
        const reservedStock = product.reservedStock || 0
        const availableStock = Math.max(0, regularStock - reservedStock)
        
        if (availableStock < item.quantity) {
          insufficient.push({ 
            productId: item.productId, 
            productName: product.name, 
            requested: item.quantity, 
            available: availableStock 
          })
        }
      }
    }
    if (insufficient.length > 0) {
      return { success: false, error: 'Insufficient stock', insufficient }
    }
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}
// ==========================================
// STOCK RESERVATION FUNCTIONS
// ==========================================

/**
 * Confirm stock deduction after payment (convert reservation to actual deduction)
 */
export const confirmStockDeduction = async (orderId, items) => {
  try {
    const batch = writeBatch(db)
    
    for (const item of items) {
      const productRef = doc(db, 'products', item.productId)
      
      if (item.size) {
        // For sized products: deduct from main stock, reduce reservation
        batch.update(productRef, {
          [`sizeStock.${item.size}`]: increment(-item.quantity),
          [`sizeStock.${item.size}.reserved`]: increment(-item.quantity),
          soldCount: increment(item.quantity),
          updatedAt: serverTimestamp()
        })
      } else {
        // For general stock: deduct from main stock, reduce reservation
        batch.update(productRef, {
          stock: increment(-item.quantity),
          reservedStock: increment(-item.quantity),
          soldCount: increment(item.quantity),
          updatedAt: serverTimestamp()
        })
      }
    }
    
    // Update order status
    const orderRef = doc(db, 'orders', orderId)
    batch.update(orderRef, {
      status: ORDER_STATUS.PROCESSING,
      stockReserved: false,
      stockReservationExpiresAt: null,
      paidAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
    
    await batch.commit()
    cacheManager.invalidate('products')
    cacheManager.invalidate(`order_${orderId}`)
    
    return { success: true }
  } catch (error) {
    console.error('confirmStockDeduction error:', error)
    return { success: false, error: error.message }
  }
}

/**
 * Release reserved stock back to inventory (payment failed/cancelled)
 */
export const releaseReservedStock = async (orderId, items) => {
  try {
    const batch = writeBatch(db)
    
    for (const item of items) {
      const productRef = doc(db, 'products', item.productId)
      
      if (item.size) {
        batch.update(productRef, {
          [`sizeStock.${item.size}.reserved`]: increment(-item.quantity),
          updatedAt: serverTimestamp()
        })
      } else {
        batch.update(productRef, {
          reservedStock: increment(-item.quantity),
          updatedAt: serverTimestamp()
        })
      }
    }
    
    // Update order status
    const orderRef = doc(db, 'orders', orderId)
    batch.update(orderRef, {
      status: ORDER_STATUS.CANCELLED,
      cancellationReason: 'Payment not completed - stock released',
      stockReleasedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
    
    await batch.commit()
    cacheManager.invalidate('products')
    cacheManager.invalidate(`order_${orderId}`)
    
    return { success: true }
  } catch (error) {
    console.error('releaseReservedStock error:', error)
    return { success: false, error: error.message }
  }
}

/**
 * Check and clean up expired stock reservations
 */
export const cleanupExpiredReservations = async () => {
  try {
    const now = new Date()
    
    const expiredOrdersQuery = query(
      collection(db, 'orders'),
      where('status', '==', ORDER_STATUS.PENDING_PAYMENT),
      where('stockReservationExpiresAt', '<=', now)
    )
    
    const expiredOrders = await getDocs(expiredOrdersQuery)
    const results = []
    
    for (const orderDoc of expiredOrders.docs) {
      const order = orderDoc.data()
      const result = await releaseReservedStock(orderDoc.id, order.items)
      results.push({ orderId: orderDoc.id, ...result })
    }
    
    return { success: true, released: results.length, details: results }
  } catch (error) {
    console.error('cleanupExpiredReservations error:', error)
    return { success: false, error: error.message }
  }
}

/**
 * Get available stock (excluding reservations)
 */
export const getAvailableStock = async (productId, size = null) => {
  try {
    const productRef = doc(db, 'products', productId)
    const productSnap = await getDoc(productRef)
    
    if (!productSnap.exists()) {
      return { success: false, error: 'Product not found' }
    }
    
    const product = productSnap.data()
    
    let totalStock = 0
    let reservedStock = 0
    
    // DEBUG: Log what we found
    console.log('Product stock data:', {
      productId,
      size,
      stock: product.stock,
      sizeStock: product.sizeStock,
      reservedStock: product.reservedStock
    })
    
    // Handle sized products - check if size is valid and product has sizeStock
    if (size && size !== null && size !== undefined && size !== 'null' && size !== '' && size !== 'undefined') {
      // Check if product has sizeStock and it's an object
      if (product.sizeStock && typeof product.sizeStock === 'object') {
        // Check if this specific size exists in sizeStock
        if (product.sizeStock[size] !== undefined) {
          totalStock = product.sizeStock[size] || 0
          // Handle nested reserved field if it exists
          reservedStock = (product.sizeStock[size] && typeof product.sizeStock[size] === 'object') 
            ? (product.sizeStock[size].reserved || 0) 
            : 0
        } else {
          // Size not found in sizeStock - treat as out of stock for this size
          console.warn(`Size ${size} not found in product sizeStock`)
          totalStock = 0
          reservedStock = 0
        }
      } else {
        // Size specified but product has no sizeStock structure
        // Fallback to regular stock (for backwards compatibility)
        console.warn(`Size ${size} specified but product has no sizeStock, using regular stock`)
        totalStock = product.stock || 0
        reservedStock = product.reservedStock || 0
      }
    } else {
      // No size specified - use regular stock
      totalStock = product.stock || 0
      reservedStock = product.reservedStock || 0
    }
    
    const availableStock = Math.max(0, totalStock - reservedStock)
    
    console.log('Stock calculation:', {
      totalStock,
      reservedStock,
      availableStock
    })
    
    return { 
      success: true, 
      totalStock, 
      reservedStock, 
      availableStock,
      isAvailable: availableStock > 0 
    }
  } catch (error) {
    console.error('getAvailableStock error:', error)
    return { success: false, error: error.message }
  }
}
export const cancelOrderWithStockRestore = async (orderId, items) => {
  try {
    const restoreResult = await restoreStock(items)
    if (!restoreResult.success) return restoreResult
    
    await updateDoc(doc(db, 'orders', orderId), {
      status: ORDER_STATUS.CANCELLED,
      cancelledAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
    
    cacheManager.invalidate(`order_${orderId}`)
    cacheManager.invalidate('orders')
    
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

/**
 * Approve refund with stock restoration
 */
export const approveRefundWithStockRestore = async (orderId, items) => {
  try {
    const restoreResult = await restoreStock(items)
    if (!restoreResult.success) return restoreResult
    
    await updateDoc(doc(db, 'orders', orderId), {
      status: ORDER_STATUS.REFUNDED,
      refundedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
    
    cacheManager.invalidate(`order_${orderId}`)
    cacheManager.invalidate('orders')
    
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

/**
 * Create order (simple version without stock check)
 */
export const createOrder = async (orderData) => {
  try {
    const orderRef = await addDoc(collection(db, 'orders'), {
      ...orderData,
      status: ORDER_STATUS.PENDING,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
    
    cacheManager.invalidate('orders')
    
    return { success: true, orderId: orderRef.id }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

/**
 * Update order status
 */
export const updateOrderStatus = async (orderId, status, additionalData = {}) => {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      ...additionalData,
      updatedAt: serverTimestamp()
    })
    
    cacheManager.invalidate(`order_${orderId}`)
    cacheManager.invalidate('orders')
    
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

/**
 * Request refund
 */
export const requestRefund = async (orderId, reason) => {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: ORDER_STATUS.REFUND_REQUESTED,
      refundReason: reason,
      refundRequestedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
    
    cacheManager.invalidate(`order_${orderId}`)
    cacheManager.invalidate('orders')
    
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

/**
 * Get orders with filtering
 */
export const getOrders = async (options = {}) => {
  try {
    const { userId = null, role = USER_ROLES.BUYER, limit: queryLimit = 20, lastVisible = null } = options
    
    let q = collection(db, 'orders')
    const constraints = [orderBy('createdAt', 'desc')]
    
    if (userId && role === USER_ROLES.BUYER) {
      constraints.push(where('buyerId', '==', userId))
    } else if (userId && role === USER_ROLES.SELLER) {
      constraints.push(where('sellerId', '==', userId))
    }
    
    if (lastVisible) {
      constraints.push(startAfter(lastVisible))
    }
    
    constraints.push(limit(queryLimit))
    
    q = query(q, ...constraints)
    const snapshot = await getDocs(q)
    
    const orders = snapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.() || new Date()
    }))
    const newLastVisible = snapshot.docs[snapshot.docs.length - 1]
    
    return { 
      success: true, 
      orders, 
      lastVisible: newLastVisible,
      hasMore: orders.length === queryLimit
    }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

/**
 * NEW: Get single order by ID
 */
export const getOrderById = async (orderId) => {
  try {
    const orderDoc = await getDoc(doc(db, 'orders', orderId))
    if (orderDoc.exists()) {
      return { 
        success: true, 
        order: { id: orderDoc.id, ...orderDoc.data() } 
      }
    }
    return { success: false, error: 'Order not found' }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

/**
 * NEW: Update order (for adding payment info, etc.)
 */
export const updateOrder = async (orderId, updates) => {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      ...updates,
      updatedAt: serverTimestamp()
    })
    
    cacheManager.invalidate(`order_${orderId}`)
    cacheManager.invalidate('orders')
    
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

// ==========================================
// GCASH PAYMENT FUNCTIONS
// ==========================================

/**
 * NEW: Create GCash payment source via Firebase Function
 */
export const createGcashPayment = async (orderId, amountInCentavos, description, metadata = {}) => {
  try {
    // Get current user's ID token
    const user = auth.currentUser;
    if (!user) {
      throw new Error('You must be logged in to make a payment');
    }
    
    const idToken = await user.getIdToken();
    
    // Call function via direct HTTP instead of httpsCallable
    const functionUrl = `https://us-central1-${firebaseConfig.projectId}.cloudfunctions.net/createGcashSource`;
    
    const response = await fetch(functionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${idToken}`
      },
      body: JSON.stringify({
        data: {
          amount: amountInCentavos,
          description: description || `Order #${orderId}`,
          metadata: {
            ...metadata,
            orderId: orderId,
            firebase_uid: user.uid
          },
          orderId: orderId
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `HTTP ${response.status}`);
    }

    const result = await response.json();
    
    return { 
      success: true, 
      sourceId: result.result?.sourceId,
      checkoutUrl: result.result?.checkoutUrl 
    };
  } catch (error) {
    console.error('GCash payment creation error:', error);
    return { 
      success: false, 
      error: error.message || 'Failed to create GCash payment' 
    };
  }
};

/**
 * NEW: Check payment status via Firebase Function
 */
export const checkPaymentStatus = async (orderId) => {
  try {
    const checkStatus = httpsCallable(functions, 'checkPaymentStatus')
    const result = await checkStatus({ orderId })
    
    return {
      success: true,
      status: result.data.status,
      paymentStatus: result.data.paymentStatus
    }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

// ==========================================
// CART FUNCTIONS
// ==========================================

export const getCart = async (userId) => {
  try {
    const cartDoc = await getDoc(doc(db, 'carts', userId))
    if (cartDoc.exists()) {
      return { success: true, cart: cartDoc.data() }
    }
    return { success: true, cart: { items: [] } }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

export const updateCart = async (userId, items) => {
  try {
    await setDoc(doc(db, 'carts', userId), {
      items,
      updatedAt: serverTimestamp()
    }, { merge: true })
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

export const clearCart = async (userId) => {
  try {
    await setDoc(doc(db, 'carts', userId), {
      items: [],
      updatedAt: serverTimestamp()
    }, { merge: true })
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

// ==========================================
// REAL-TIME SUBSCRIPTIONS
// ==========================================

export const subscribeToProducts = (callback, filters = {}) => {
  const q = buildOptimizedQuery('products', filters, { limit: filters.limit || 50 })
  const key = `products_${JSON.stringify(filters)}`
  
  return connectionPool.subscribe(key, q, (docs) => {
    callback(docs.map(doc => ({
      ...doc,
      // Only return first image for list views
      images: doc.images?.[0] ? [doc.images[0]] : [],
      imageCount: doc.images?.length || 0
    })))
  }, { includeMetadataChanges: false })
}

export const subscribeToCart = (userId, callback) => {
  const cartRef = doc(db, 'carts', userId)
  return connectionPool.subscribeDoc(`cart_${userId}`, cartRef, (data) => {
    callback(data || { items: [] })
  })
}

export const subscribeToOrder = (orderId, callback) => {
  const orderRef = doc(db, 'orders', orderId)
  return connectionPool.subscribeDoc(`order_${orderId}`, orderRef, (data) => {
    callback(data)
  })
}

// ==========================================
// EXPORTS
// ==========================================

export { 
  app, 
  auth, 
  db, 
  functions,
  onAuthStateChanged,
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  serverTimestamp, 
  collection, 
  getDocs, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  addDoc, 
  onSnapshot, 
  writeBatch, 
  increment, 
  runTransaction,
  startAfter,
  getIdTokenResult,
  getDocsFromCache,
  getDocFromCache
}
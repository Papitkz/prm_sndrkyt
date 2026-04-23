// src/stores/useCurrencyStore.js
import { defineStore } from 'pinia'
import { ref, computed, shallowRef } from 'vue'
import { getFunctions, httpsCallable } from 'firebase/functions'
import { getApp } from 'firebase/app'
import { cacheManager } from '@/firebase/config'

// ==========================================
// CURRENCY CONFIGURATION
// ==========================================

export const CURRENCIES = {
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    rate: 1,
    flag: '🇺🇸',
    locale: 'en-US',
    decimals: 2
  },
  PHP: {
    code: 'PHP',
    symbol: '₱',
    name: 'Philippine Peso',
    rate: 56.50,
    flag: '🇵🇭',
    locale: 'en-PH',
    decimals: 2
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    rate: 0.92,
    flag: '🇪🇺',
    locale: 'de-DE',
    decimals: 2
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'British Pound',
    rate: 0.79,
    flag: '🇬🇧',
    locale: 'en-GB',
    decimals: 2
  },
  JPY: {
    code: 'JPY',
    symbol: '¥',
    name: 'Japanese Yen',
    rate: 151.50,
    flag: '🇯🇵',
    locale: 'ja-JP',
    decimals: 0
  },
  KRW: {
    code: 'KRW',
    symbol: '₩',
    name: 'Korean Won',
    rate: 1350.00,
    flag: '🇰🇷',
    locale: 'ko-KR',
    decimals: 0
  },
  AUD: {
    code: 'AUD',
    symbol: 'A$',
    name: 'Australian Dollar',
    rate: 1.52,
    flag: '🇦🇺',
    locale: 'en-AU',
    decimals: 2
  },
  CAD: {
    code: 'CAD',
    symbol: 'C$',
    name: 'Canadian Dollar',
    rate: 1.36,
    flag: '🇨🇦',
    locale: 'en-CA',
    decimals: 2
  },
  SGD: {
    code: 'SGD',
    symbol: 'S$',
    name: 'Singapore Dollar',
    rate: 1.35,
    flag: '🇸🇬',
    locale: 'en-SG',
    decimals: 2
  },
  MYR: {
    code: 'MYR',
    symbol: 'RM',
    name: 'Malaysian Ringgit',
    rate: 4.75,
    flag: '🇲🇾',
    locale: 'ms-MY',
    decimals: 2
  },
  THB: {
    code: 'THB',
    symbol: '฿',
    name: 'Thai Baht',
    rate: 36.50,
    flag: '🇹🇭',
    locale: 'th-TH',
    decimals: 2
  },
  IDR: {
    code: 'IDR',
    symbol: 'Rp',
    name: 'Indonesian Rupiah',
    rate: 15850.00,
    flag: '🇮🇩',
    locale: 'id-ID',
    decimals: 0
  },
  CNY: {
    code: 'CNY',
    symbol: '¥',
    name: 'Chinese Yuan',
    rate: 7.24,
    flag: '🇨🇳',
    locale: 'zh-CN',
    decimals: 2
  },
  HKD: {
    code: 'HKD',
    symbol: 'HK$',
    name: 'Hong Kong Dollar',
    rate: 7.82,
    flag: '🇭🇰',
    locale: 'zh-HK',
    decimals: 2
  },
  INR: {
    code: 'INR',
    symbol: '₹',
    name: 'Indian Rupee',
    rate: 83.50,
    flag: '🇮🇳',
    locale: 'en-IN',
    decimals: 2
  }
}

// Country to currency mapping
export const COUNTRY_CURRENCY_MAP = {
  US: 'USD', PH: 'PHP', GB: 'GBP', EU: 'EUR', DE: 'EUR', FR: 'EUR',
  IT: 'EUR', ES: 'EUR', NL: 'EUR', BE: 'EUR', AT: 'EUR', IE: 'EUR',
  PT: 'EUR', FI: 'EUR', GR: 'EUR', JP: 'JPY', KR: 'KRW', AU: 'AUD',
  CA: 'CAD', SG: 'SGD', MY: 'MYR', TH: 'THB', ID: 'IDR', CN: 'CNY',
  HK: 'HKD', IN: 'INR', DEFAULT: 'USD'
}

// Timezone to country mapping
export const TIMEZONE_COUNTRY_MAP = {
  'America/New_York': 'US', 'America/Los_Angeles': 'US', 'America/Chicago': 'US',
  'America/Denver': 'US', 'Asia/Manila': 'PH', 'Europe/London': 'GB',
  'Europe/Paris': 'FR', 'Europe/Berlin': 'DE', 'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT', 'Europe/Amsterdam': 'NL', 'Europe/Vienna': 'AT',
  'Europe/Dublin': 'IE', 'Europe/Lisbon': 'PT', 'Europe/Helsinki': 'FI',
  'Europe/Athens': 'GR', 'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR',
  'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU',
  'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'Asia/Singapore': 'SG',
  'Asia/Kuala_Lumpur': 'MY', 'Asia/Bangkok': 'TH', 'Asia/Jakarta': 'ID',
  'Asia/Shanghai': 'CN', 'Asia/Hong_Kong': 'HK', 'Asia/Calcutta': 'IN',
  'Asia/Kolkata': 'IN', 'Asia/Mumbai': 'IN', 'Asia/Dubai': 'AE',
  'Pacific/Auckland': 'NZ', 'Pacific/Sydney': 'AU'
}

// ==========================================
// STORE DEFINITION
// ==========================================

export const useCurrencyStore = defineStore('currency', () => {
  // State
  const currentCurrency = ref('USD')
  const detectedCountry = ref('US')
  const loading = ref(false)
  const lastUpdated = ref(null)
  const detectionMethod = ref(null)
  const error = ref(null)
  const initialized = ref(false)
  const detectionPromise = ref(null)

  // Getters
  const currencyInfo = computed(() => {
    return CURRENCIES[currentCurrency.value] || CURRENCIES.USD
  })

  const currencySymbol = computed(() => currencyInfo.value.symbol)
  const currencyRate = computed(() => currencyInfo.value.rate)
  const currencyFlag = computed(() => currencyInfo.value.flag)
  const currencyLocale = computed(() => currencyInfo.value.locale)
  const currencyDecimals = computed(() => currencyInfo.value.decimals)

  const availableCurrencies = computed(() => {
    return Object.values(CURRENCIES).sort((a, b) => a.name.localeCompare(b.name))
  })

  const formattedLastUpdated = computed(() => {
    if (!lastUpdated.value) return null
    return new Date(lastUpdated.value).toLocaleString()
  })

  // ==========================================
  // STORAGE HELPERS (OPTIMIZED)
  // ==========================================

  const saveToStorage = () => {
    try {
      const data = {
        currency: currentCurrency.value,
        country: detectedCountry.value,
        timestamp: Date.now(),
        method: detectionMethod.value
      }
      localStorage.setItem('luxxy_currency', JSON.stringify(data))
      // Also cache in memory for faster access
      cacheManager.set('currency_preference', data, 30 * 24 * 60 * 60 * 1000) // 30 days
    } catch (e) {
      console.warn('Failed to save currency preference:', e)
    }
  }

  const loadFromStorage = () => {
    try {
      // Try memory cache first (fastest)
      const cached = cacheManager.get('currency_preference')
      if (cached) return cached

      const saved = localStorage.getItem('luxxy_currency')
      if (!saved) return null
      
      const data = JSON.parse(saved)
      
      // Check if not too old (30 days)
      const thirtyDays = 30 * 24 * 60 * 60 * 1000
      if (Date.now() - data.timestamp > thirtyDays) {
        localStorage.removeItem('luxxy_currency')
        cacheManager.invalidate('currency_preference')
        return null
      }
      
      // Restore to memory cache
      cacheManager.set('currency_preference', data, 30 * 24 * 60 * 60 * 1000)
      return data
    } catch (e) {
      console.warn('Failed to load currency preference:', e)
      return null
    }
  }

  // ==========================================
  // DETECTION METHODS (PRIVATE)
  // ==========================================

  const detectFromBrowserLocale = () => {
    try {
      const userLocale = navigator.language || navigator.userLanguage || 'en-US'
      const parts = userLocale.split('-')
      
      if (parts.length >= 2) {
        const countryCode = parts[1].toUpperCase()
        const currency = COUNTRY_CURRENCY_MAP[countryCode]
        
        if (currency) {
          return {
            country: countryCode,
            currency: currency,
            method: 'browser-locale'
          }
        }
      }
      
      // Language fallback
      const langMap = {
        'en': 'US', 'tl': 'PH', 'fil': 'PH', 'de': 'DE', 'fr': 'FR',
        'ja': 'JP', 'ko': 'KR', 'zh': 'CN', 'es': 'ES', 'it': 'IT',
        'pt': 'PT', 'ru': 'RU', 'ar': 'AE', 'hi': 'IN'
      }
      
      const lang = parts[0].toLowerCase()
      const country = langMap[lang] || 'US'
      
      return {
        country: country,
        currency: COUNTRY_CURRENCY_MAP[country] || 'USD',
        method: 'browser-language'
      }
    } catch (e) {
      return null
    }
  }

  const detectFromTimezone = () => {
    try {
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
      
      if (TIMEZONE_COUNTRY_MAP[timeZone]) {
        const country = TIMEZONE_COUNTRY_MAP[timeZone]
        return {
          country: country,
          currency: COUNTRY_CURRENCY_MAP[country] || 'USD',
          method: 'timezone'
        }
      }
      
      // Partial match
      for (const [tz, country] of Object.entries(TIMEZONE_COUNTRY_MAP)) {
        if (timeZone.includes(tz.split('/')[1]) || tz.includes(timeZone.split('/')[1])) {
          return {
            country: country,
            currency: COUNTRY_CURRENCY_MAP[country] || 'USD',
            method: 'timezone-partial'
          }
        }
      }
      
      return null
    } catch (e) {
      return null
    }
  }

  const detectFromIP = async () => {
    const services = [
      {
        name: 'ipwho.is',
        url: 'https://ipwho.is/',
        transform: (data) => ({
          country: data.country_code,
          method: 'ipwho.is'
        }),
        silent: false
      },
      {
        name: 'ipapi.co',
        url: 'https://ipapi.co/json/',
        transform: (data) => ({
          country: data.country_code,
          method: 'ipapi.co'
        }),
        silent: true
      }
    ]

    for (const service of services) {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 3000)
        
        const response = await fetch(service.url, {
          signal: controller.signal,
          headers: { 'Accept': 'application/json' }
        })
        
        clearTimeout(timeoutId)
        
        if (!response.ok) continue
        
        const data = await response.json()
        const result = service.transform(data)
        
        if (result.country && COUNTRY_CURRENCY_MAP[result.country]) {
          return {
            ...result,
            currency: COUNTRY_CURRENCY_MAP[result.country]
          }
        }
      } catch (e) {
        if (!service.silent) {
          console.warn(`${service.name} detection failed:`, e.message)
        }
        continue
      }
    }
    
    return null
  }

  const detectFromFirebase = async () => {
    try {
      const app = getApp()
      const functions = getFunctions(app)
      const detectCountryFn = httpsCallable(functions, 'detectCountry')
      
      const result = await detectCountryFn()
      
      if (result.data && result.data.country_code) {
        return {
          country: result.data.country_code,
          currency: result.data.currency || COUNTRY_CURRENCY_MAP[result.data.country_code] || 'USD',
          method: 'firebase'
        }
      }
      
      return null
    } catch (e) {
      console.warn('Firebase detection failed:', e.message)
      return null
    }
  }

  // ==========================================
  // MAIN ACTIONS
  // ==========================================

  /**
   * Detect country using multiple strategies with caching
   * Priority: Storage > Firebase > IP API > Timezone > Browser Locale > Default
   */
  const detectCountry = async (options = {}) => {
    const { 
      forceRefresh = false,
      skipStorage = false,
      skipFirebase = false,
      skipIP = false
    } = options
    
    // Return existing promise if detection already in progress
    if (detectionPromise.value && !forceRefresh) {
      return detectionPromise.value
    }

    // Prevent concurrent detection
    if (loading.value && !forceRefresh) {
      return { 
        success: true, 
        fromCache: true, 
        currency: currentCurrency.value,
        country: detectedCountry.value,
        message: 'Detection already in progress' 
      }
    }
    
    loading.value = true
    error.value = null

    // Create detection promise
    detectionPromise.value = (async () => {
      try {
        // Strategy 1: Check storage (fastest)
        if (!forceRefresh && !skipStorage) {
          const saved = loadFromStorage()
          if (saved) {
            currentCurrency.value = saved.currency
            detectedCountry.value = saved.country
            detectionMethod.value = saved.method || 'storage'
            lastUpdated.value = new Date(saved.timestamp)
            initialized.value = true
            
            loading.value = false
            detectionPromise.value = null
            return {
              success: true,
              country: saved.country,
              currency: saved.currency,
              method: 'storage',
              fromCache: true
            }
          }
        }
        
        // Strategy 2: Try Firebase Function (reliable, no CORS)
        if (!skipFirebase) {
          const firebaseResult = await detectFromFirebase()
          if (firebaseResult) {
            currentCurrency.value = firebaseResult.currency
            detectedCountry.value = firebaseResult.country
            detectionMethod.value = firebaseResult.method
            lastUpdated.value = new Date()
            initialized.value = true
            
            saveToStorage()
            loading.value = false
            detectionPromise.value = null
            return {
              success: true,
              ...firebaseResult,
              fromCache: false
            }
          }
        }
        
        // Strategy 3: Try IP-based detection
        if (!skipIP) {
          const ipResult = await detectFromIP()
          if (ipResult) {
            currentCurrency.value = ipResult.currency
            detectedCountry.value = ipResult.country
            detectionMethod.value = ipResult.method
            lastUpdated.value = new Date()
            initialized.value = true
            
            saveToStorage()
            loading.value = false
            detectionPromise.value = null
            return {
              success: true,
              ...ipResult,
              fromCache: false
            }
          }
        }
        
        // Strategy 4: Try timezone detection
        const tzResult = detectFromTimezone()
        if (tzResult) {
          currentCurrency.value = tzResult.currency
          detectedCountry.value = tzResult.country
          detectionMethod.value = tzResult.method
          lastUpdated.value = new Date()
          initialized.value = true
          
          saveToStorage()
          loading.value = false
          detectionPromise.value = null
          return {
            success: true,
            ...tzResult,
            fromCache: false
          }
        }
        
        // Strategy 5: Try browser locale
        const localeResult = detectFromBrowserLocale()
        if (localeResult) {
          currentCurrency.value = localeResult.currency
          detectedCountry.value = localeResult.country
          detectionMethod.value = localeResult.method
          lastUpdated.value = new Date()
          initialized.value = true
          
          saveToStorage()
          loading.value = false
          detectionPromise.value = null
          return {
            success: true,
            ...localeResult,
            fromCache: false
          }
        }
        
        // Final fallback: USD
        throw new Error('All detection methods failed')
        
      } catch (e) {
        error.value = e.message
        currentCurrency.value = 'USD'
        detectedCountry.value = 'US'
        detectionMethod.value = 'fallback-default'
        lastUpdated.value = new Date()
        initialized.value = true
        
        saveToStorage()
        loading.value = false
        detectionPromise.value = null
        return {
          success: false,
          error: e.message,
          country: 'US',
          currency: 'USD',
          method: 'fallback-default'
        }
      }
    })()

    return detectionPromise.value
  }

  /**
   * Manually set currency
   */
  const setCurrency = (currencyCode, save = true) => {
    if (!CURRENCIES[currencyCode]) {
      error.value = `Invalid currency code: ${currencyCode}`
      return { success: false, error: error.value }
    }
    
    currentCurrency.value = currencyCode
    
    // Try to find country for this currency (reverse lookup)
    const countryEntry = Object.entries(COUNTRY_CURRENCY_MAP)
      .find(([country, curr]) => curr === currencyCode && country !== 'DEFAULT')
    
    if (countryEntry) {
      detectedCountry.value = countryEntry[0]
    }
    
    detectionMethod.value = 'manual'
    lastUpdated.value = new Date()
    error.value = null
    
    if (save) {
      saveToStorage()
    }
    
    return { success: true, currency: currencyCode }
  }

  /**
   * Load saved currency from storage (fast init)
   */
  const loadSavedCurrency = () => {
    const saved = loadFromStorage()
    
    if (saved && CURRENCIES[saved.currency]) {
      currentCurrency.value = saved.currency
      detectedCountry.value = saved.country
      detectionMethod.value = saved.method || 'storage'
      lastUpdated.value = new Date(saved.timestamp)
      initialized.value = true
      return true
    }
    
    return false
  }

  /**
   * Clear saved preference and re-detect
   */
  const resetAndDetect = async () => {
    try {
      localStorage.removeItem('luxxy_currency')
      cacheManager.invalidate('currency_preference')
    } catch (e) {
      console.warn('Failed to clear storage:', e)
    }
    
    return await detectCountry({ forceRefresh: true })
  }

  // ==========================================
  // PRICE CONVERSION UTILITIES
  // ==========================================

  /**
   * Convert price from USD to current currency
   */
  const convertPrice = (priceInUSD, round = false) => {
    if (typeof priceInUSD !== 'number' || isNaN(priceInUSD)) {
      return currencyDecimals.value === 0 ? '0' : '0.00'
    }
    
    const rate = currencyRate.value
    const converted = priceInUSD * rate
    
    if (round) {
      return Math.round(converted).toString()
    }
    
    // Handle no-decimal currencies (JPY, KRW, IDR)
    if (currencyDecimals.value === 0) {
      return Math.round(converted).toString()
    }
    
    return converted.toFixed(2)
  }

  /**
   * Format price with symbol and optional code
   */
  const formatPrice = (priceInUSD, options = {}) => {
    const {
      includeSymbol = true,
      includeCode = false,
      useIntl = false
    } = options
    
    if (typeof priceInUSD !== 'number' || isNaN(priceInUSD)) {
      return includeSymbol ? `${currencySymbol.value}0.00` : '0.00'
    }
    
    const converted = convertPrice(priceInUSD)
    const symbol = includeSymbol ? currencySymbol.value : ''
    const code = includeCode ? ` ${currentCurrency.value}` : ''
    
    // Use Intl.NumberFormat for proper localization if requested
    if (useIntl) {
      try {
        const formatter = new Intl.NumberFormat(currencyLocale.value, {
          style: 'currency',
          currency: currentCurrency.value,
          minimumFractionDigits: currencyDecimals.value,
          maximumFractionDigits: currencyDecimals.value
        })
        return formatter.format(parseFloat(converted))
      } catch (e) {
        // Fallback to simple formatting
      }
    }
    
    return `${symbol}${converted}${code}`
  }

  /**
   * Format price with specific currency (not current)
   */
  const formatPriceRaw = (price, currencyCode = null) => {
    const curr = currencyCode || currentCurrency.value
    const info = CURRENCIES[curr] || CURRENCIES.USD
    
    if (typeof price !== 'number' || isNaN(price)) {
      return info.decimals === 0 ? `${info.symbol}0` : `${info.symbol}0.00`
    }
    
    // Handle no-decimal currencies
    if (info.decimals === 0) {
      return `${info.symbol}${Math.round(price)}`
    }
    
    return `${info.symbol}${parseFloat(price).toFixed(2)}`
  }

  /**
   * Convert from current currency back to USD
   */
  const toUSD = (priceInCurrentCurrency) => {
    const rate = currencyRate.value
    if (rate === 0) return 0
    return priceInCurrentCurrency / rate
  }

  /**
   * Format price range (min - max)
   */
  const formatPriceRange = (minPrice, maxPrice, options = {}) => {
    if (minPrice === maxPrice) {
      return formatPrice(minPrice, options)
    }
    return `${formatPrice(minPrice, options)} - ${formatPrice(maxPrice, options)}`
  }

  /**
   * Get price with discount applied
   */
  const getDiscountedPrice = (originalPrice, discountPercent) => {
    if (!discountPercent || discountPercent <= 0) return originalPrice
    return originalPrice * (1 - discountPercent / 100)
  }

  /**
   * Format discounted price with original strikethrough
   */
  const formatDiscountedPrice = (originalPrice, discountPercent, options = {}) => {
    const discounted = getDiscountedPrice(originalPrice, discountPercent)
    const original = formatPrice(originalPrice, { ...options, includeCode: false })
    const discountedFormatted = formatPrice(discounted, options)
    
    return {
      original,
      discounted: discountedFormatted,
      save: formatPrice(originalPrice - discounted, { includeCode: false }),
      savePercent: Math.round(discountPercent)
    }
  }

  // ==========================================
  // INITIALIZATION
  // ==========================================

  /**
   * Initialize store on app load
   */
  const initialize = async () => {
    if (initialized.value) return { success: true, fromCache: true }
    
    loading.value = true
    
    try {
      // Try to load saved preference first (instant)
      const hasSaved = loadSavedCurrency()
      
      if (!hasSaved) {
        // Auto-detect if no saved preference
        await detectCountry()
      }
    } catch (e) {
      console.error('Currency initialization error:', e)
      // Ensure we have a valid currency even if everything fails
      currentCurrency.value = 'USD'
      detectedCountry.value = 'US'
    } finally {
      loading.value = false
      initialized.value = true
    }
    
    return { 
      success: true, 
      currency: currentCurrency.value,
      country: detectedCountry.value 
    }
  }

  /**
   * Quick init (non-blocking)
   */
  const quickInit = () => {
    const hasSaved = loadSavedCurrency()
    if (!hasSaved) {
      // Set defaults without detection
      currentCurrency.value = 'USD'
      detectedCountry.value = 'US'
      detectionMethod.value = 'default'
      initialized.value = true
    }
    return hasSaved
  }

  // ==========================================
  // EXPORTS
  // ==========================================

  return {
    // State
    currentCurrency,
    detectedCountry,
    loading,
    lastUpdated,
    detectionMethod,
    error,
    initialized,
    
    // Getters
    currencyInfo,
    currencySymbol,
    currencyRate,
    currencyFlag,
    currencyLocale,
    currencyDecimals,
    availableCurrencies,
    formattedLastUpdated,
    
    // Actions
    detectCountry,
    setCurrency,
    loadSavedCurrency,
    resetAndDetect,
    convertPrice,
    formatPrice,
    formatPriceRaw,
    toUSD,
    formatPriceRange,
    getDiscountedPrice,
    formatDiscountedPrice,
    initialize,
    quickInit
  }
})
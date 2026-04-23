// src/main.js
import { createApp } from 'vue'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import Vue3Toastify from 'vue3-toastify'
import '@mdi/font/css/materialdesignicons.css'

import App from './App.vue'
import router from './router'
import { pinia } from './stores'

// Composables
import { useLenis } from './composables/useLenis'

// Styles
import './assets/styles/main.css'
import 'vuetify/styles'

// ==========================================
// VUETIFY CONFIGURATION
// ==========================================

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'dark',
    themes: {
      dark: {
        dark: true,
        colors: {
          background: '#0a0a0a',
          surface: '#111111',
          primary: '#ff0040',
          secondary: '#c9a962',
          accent: '#ff0040',
          error: '#ff4444',
          info: '#2196F3',
          success: '#4CAF50',
          warning: '#FFC107',
          'on-background': '#f5f5f5',
          'on-surface': '#f5f5f5',
          'on-primary': '#ffffff',
          'on-secondary': '#000000'
        }
      }
    }
  },
  defaults: {
    global: {
      ripple: false
    },
    VBtn: {
      variant: 'flat',
      elevation: 0
    },
    VCard: {
      elevation: 0,
      variant: 'outlined'
    },
    VTextField: {
      variant: 'outlined',
      density: 'comfortable'
    },
    VSelect: {
      variant: 'outlined',
      density: 'comfortable'
    },
    VTextarea: {
      variant: 'outlined',
      density: 'comfortable'
    }
  }
})

// ==========================================
// SCROLL TO TOP PLUGIN
// ==========================================

function createScrollToTopPlugin() {
  let lenisInstance = null

  return {
    install(app) {
      const router = app.config.globalProperties.$router
      
      if (!router) return

      // Store lenis reference when available
      router.beforeEach((to, from, next) => {
        // Try to get lenis from window (set by useLenis)
        lenisInstance = window.__lenis || null
        
        // Immediate scroll before navigation
        forceScrollToTop()
        next()
      })

      router.afterEach(async () => {
        // Double-check scroll after navigation
        requestAnimationFrame(() => {
          forceScrollToTop()
        })
        
        // One more check after transition
        setTimeout(() => {
          forceScrollToTop()
        }, 100)
      })

      function forceScrollToTop() {
        // Stop Lenis if running
        if (lenisInstance) {
          lenisInstance.stop()
          lenisInstance.scrollTo(0, { immediate: true, duration: 0 })
          lenisInstance.start()
        }
        
        // Native scroll fallback
        window.scrollTo(0, 0)
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
        document.documentElement.scrollTop = 0
        document.body.scrollTop = 0
        
        // Reset any scrollable containers
        const containers = document.querySelectorAll('.v-main, .v-navigation-drawer__content, [data-scroll-container]')
        containers.forEach(el => {
          el.scrollTop = 0
        })
      }
    }
  }
}

// ==========================================
// CREATE APP
// ==========================================

const app = createApp(App)

// Use plugins (order matters)
app.use(pinia)
app.use(router)
app.use(createScrollToTopPlugin()) // Add scroll plugin before vuetify
app.use(vuetify)
app.use(Vue3Toastify, {
  autoClose: 3000,
  position: 'top-right',
  theme: 'dark'
})

// ==========================================
// GLOBAL PROPERTIES
// ==========================================

// Expose lenis to window for plugin access
app.config.globalProperties.$initLenis = () => {
  const { lenis } = useLenis()
  if (lenis.value) {
    window.__lenis = lenis.value
  }
  return lenis
}

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.config.errorHandler = (err, vm, info) => {
  console.error('Info:', info)
}

// ==========================================
// PERFORMANCE OPTIMIZATIONS
// ==========================================

// Remove console.log in production
if (import.meta.env.PROD) {
  console.log = () => {}
  console.warn = () => {}
  console.debug = () => {}
}

// Mount app
app.mount('#app')
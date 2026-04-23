<template>
  <v-app class="bg-ichigo-black">
    <!-- Promo Dialog (Popup) -->
    <PromoDialog ref="promoDialog" />
    
    <!-- Full Page Route Loader -->
    <Transition name="loader-fade">
      <div 
        v-if="isRouteChanging" 
        class="route-loader"
      >
        <div class="route-loader-content">
          <div class="route-loader-spinner"></div>
          <span class="route-loader-text">LOADING</span>
        </div>
      </div>
    </Transition>
    
    <!-- Navigation -->
    <Navbar />
    
    <!-- Main Content -->
    <v-main class="bg-ichigo-black">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </v-main>
    
    <!-- Footer -->
    <Footer />
    
    <!-- Shopping Cart Drawer -->
    <CartDrawer />
    
    <!-- Quick View Modal -->
    <QuickViewModal />
    
    <!-- Currency Selector -->
    <CurrencySelector />
  </v-app>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useCurrencyStore } from '@/stores/currency'
import { useLenis } from '@/composables/useLenis'

// Components
import PromoDialog from '@/components/PromoDialog.vue'
import Navbar from '@/components/Navbar.vue'
import Footer from '@/components/Footer.vue'
import CartDrawer from '@/components/CartDrawer.vue'
import QuickViewModal from '@/components/QuickViewModal.vue'
import CurrencySelector from '@/components/CurrencySelector.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const cartStore = useCartStore()
const currencyStore = useCurrencyStore()
const { initLenis, forceScrollToTop } = useLenis()

// Refs
const promoDialog = ref(null)
const isRouteChanging = ref(false)
let routeTimeout = null

// ==========================================
// ROUTE LOADING HANDLER
// ==========================================

router.beforeEach((to, from, next) => {
  if (to.path !== from.path) {
    isRouteChanging.value = true
    forceScrollToTop()
  }
  next()
})

router.afterEach(async (to, from) => {
  await nextTick()
  clearTimeout(routeTimeout)
  routeTimeout = setTimeout(() => {
    isRouteChanging.value = false
  }, 300)
})

// ==========================================
// SCROLL TO TOP
// ==========================================

watch(() => route.path, async (newPath, oldPath) => {
  if (newPath !== oldPath) {
    await nextTick()
    setTimeout(() => {
      forceScrollToTop()
    }, 50)
  }
})

// ==========================================
// INITIALIZATION
// ==========================================

onMounted(async () => {
  // Initialize Authentication first
  await authStore.initAuth()
  
  // Initialize other stores
  currencyStore.quickInit()
  currencyStore.detectCountry().catch(() => {})
  initLenis()
  forceScrollToTop()
  
  // Debug log to verify role is loaded
  if (authStore.isAuthenticated) {
    console.log('Login user role:', authStore.userRole)
    console.log('User Data:', authStore.userData)
    
    // Load cart
    await cartStore.loadCart(authStore.user.uid)
    await cartStore.mergeGuestCart(authStore.user.uid)
  } else {
    await cartStore.loadCart(null)
  }
  
  // Promo dialog auto-shows on mount (with delay inside component)
})

watch(() => authStore.isAuthenticated, async (isAuthenticated) => {
  if (isAuthenticated) {
    console.log('Auth State Changed - Role:', authStore.userRole)
    await cartStore.loadCart(authStore.user.uid)
    await cartStore.mergeGuestCart(authStore.user.uid)
  }
})

watch(() => route.meta.title, (title) => {
  if (title) document.title = title
})
</script>

<style>
/* Page transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Route Loader Styles */
.route-loader {
  position: fixed;
  inset: 0;
  background: rgba(10, 10, 10, 0.95);
  backdrop-filter: blur(10px);
  z-index: 9998;
  display: flex;
  align-items: center;
  justify-content: center;
}

.route-loader-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.route-loader-spinner {
  width: 48px;
  height: 48px;
  border: 3px solid rgba(255, 0, 64, 0.2);
  border-top-color: #ff0040;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  box-shadow: 0 0 20px rgba(255, 0, 64, 0.3);
}

.route-loader-text {
  font-family: 'Inter', sans-serif;
  font-size: 0.75rem;
  letter-spacing: 0.3em;
  color: #ff0040;
  animation: pulse 1s ease-in-out infinite;
}

.loader-fade-enter-active,
.loader-fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.loader-fade-enter-from,
.loader-fade-leave-to {
  opacity: 0;
  transform: scale(1.1);
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes pulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

/* Vuetify overrides */
.v-application {
  font-family: 'Inter', sans-serif;
}

.v-btn {
  text-transform: none;
  letter-spacing: 0.5px;
}

.v-card {
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.v-field__outline {
  --v-field-border-opacity: 0.2;
}

.v-field--focused .v-field__outline {
  --v-field-border-opacity: 1;
}

.v-navigation-drawer__content::-webkit-scrollbar {
  width: 4px;
}

.v-navigation-drawer__content::-webkit-scrollbar-track {
  background: #0a0a0a;
}

.v-navigation-drawer__content::-webkit-scrollbar-thumb {
  background: #ff0040;
}

html.lenis {
  height: auto;
}

.lenis.lenis-smooth {
  scroll-behavior: auto;
}
</style>
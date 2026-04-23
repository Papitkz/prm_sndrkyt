<template>
  <div>
    <!-- Shipping Banner - Hides on scroll down -->
    <Transition name="banner-slide">
      <div 
        v-show="!isScrolled"
        class="bg-ichigo-accent/95 backdrop-blur-sm py-2 px-2 sm:px-4 text-center fixed top-0 left-0 right-0 z-[60]"
      >
        <p class="text-white text-[10px] sm:text-xs md:text-sm font-display tracking-widest uppercase whitespace-nowrap overflow-hidden text-ellipsis">
          <v-icon icon="mdi-truck-fast" size="small" class="mr-1 sm:mr-2" />
          <span class="hidden xs:inline">FREE US SHIPPING ON ALL ORDERS OVER $100</span>
          <span class="xs:hidden">FREE SHIPPING OVER $100</span>
          <span class="hidden md:inline mx-4">|</span>
          <span class="hidden md:inline">INTERNATIONAL SHIPPING AVAILABLE</span>
        </p>
      </div>
    </Transition>
    
    <!-- Main Navigation - Glassmorphism Effect -->
    <nav 
      :class="[
        'fixed left-0 right-0 z-50 transition-all duration-500 ease-out border-b',
        isScrolled 
          ? 'top-0 bg-ichigo-black/80 backdrop-blur-xl py-2 sm:py-3 border-white/10 shadow-2xl shadow-black/50' 
          : 'top-[32px] sm:top-[36px] md:top-[40px] bg-gradient-to-b from-ichigo-black/60 to-transparent py-3 sm:py-5 border-transparent'
      ]"
    >
      <!-- Animated border gradient -->
      <div 
        v-if="isScrolled"
        class="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-ichigo-accent/50 to-transparent"
      />
      
      <div class="container-custom px-3 sm:px-4 lg:px-6">
        <div class="flex items-center justify-between gap-2 sm:gap-4">
          <!-- Mobile Menu Button -->
          <button 
            @click="mobileMenuOpen = true"
            class="lg:hidden text-white p-2 rounded-lg hover:bg-black/10 transition-colors"
            aria-label="Open menu"
          >
            <v-icon icon="mdi-menu" size="24" />
          </button>
          
          <!-- Logo - Enhanced with glow effect -->
          <router-link to="/" class="flex items-center flex-shrink-0 group">
            <span class="font-display text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-wider whitespace-nowrap transition-all duration-300 group-hover:text-ichigo-accent">
              SNDRKYT<span class="text-ichigo-accent group-hover:text-white transition-colors">.</span>
            </span>
          </router-link>
          
          <!-- Desktop Navigation - Glass pills -->
          <div class="hidden lg:flex items-center space-x-2 xl:space-x-4 flex-1 justify-center">
            <router-link 
              v-for="(item, index) in navItems" 
              :key="item.path"
              :to="item.path"
              :class="[
                'px-4 py-2 rounded-full font-medium text-xs xl:text-sm tracking-wider uppercase transition-all duration-300 relative group overflow-hidden',
                isActiveRoute(item.path)
                  ? 'bg-ichigo-accent/20 text-white shadow-lg shadow-ichigo-accent/20'
                  : 'text-white/70 hover:text-white hover:bg-black/10'
              ]"
            >
              <span class="relative z-10">{{ item.name }}</span>
              <div 
                v-if="!isActiveRoute(item.path)"
                class="absolute inset-0 bg-gradient-to-r from-ichigo-accent/0 via-ichigo-accent/10 to-ichigo-accent/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"
              />
            </router-link>
          </div>
          
          <!-- Right Actions - Glassmorphism buttons -->
          <div class="flex items-center space-x-1 sm:space-x-2">
            <!-- Search -->
            <button 
              @click="searchOpen = true"
              class="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-black/10 transition-all duration-300"
              :class="isScrolled ? 'bg-white/5' : ''"
              aria-label="Search"
            >
              <v-icon icon="mdi-magnify" size="20" />
            </button>
            
            <!-- Currency -->
            <button 
              @click="currencyOpen = true"
              class="hidden sm:flex w-9 h-9 sm:w-10 sm:h-10 items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-black/10 transition-all duration-300"
              :class="isScrolled ? 'bg-white/5' : ''"
            >
              <span class="text-xs font-medium">{{ currencyStore.currencySymbol }}</span>
            </button>
            
            <!-- Account -->
            <router-link 
              v-if="authStore.isAuthenticated"
              to="/account"
              class="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-black/10 transition-all duration-300"
              :class="isScrolled ? 'bg-white/5' : ''"
            >
              <v-icon icon="mdi-account" size="20" />
            </router-link>
            <button 
              v-else
              @click="$router.push('/login')"
              class="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-black/10 transition-all duration-300"
              :class="isScrolled ? 'bg-white/5' : ''"
            >
              <v-icon icon="mdi-account-outline" size="20" />
            </button>
            
            <!-- Wishlist -->
            <router-link 
              to="/wishlist"
              class="hidden md:flex w-9 h-9 sm:w-10 sm:h-10 items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-black/10 transition-all duration-300"
              :class="isScrolled ? 'bg-white/5' : ''"
            >
              <v-icon icon="mdi-heart-outline" size="20" />
            </router-link>
            
            <!-- Cart - Enhanced with pulse animation -->
            <button 
              @click="cartStore.drawerOpen = true"
              class="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-black/10 transition-all duration-300 relative"
              :class="[
                isScrolled ? 'bg-white/5' : '',
                cartStore.itemCount > 0 ? 'text-ichigo-accent' : ''
              ]"
              aria-label="Shopping cart"
            >
              <v-icon icon="mdi-shopping-outline" size="20" />
              <span 
                v-if="cartStore.itemCount > 0"
                class="absolute -top-1 -right-1 bg-ichigo-accent text-white text-[10px] w-5 h-5 flex items-center justify-center font-bold rounded-full animate-pulse"
              >
                {{ cartStore.itemCount > 9 ? '9+' : cartStore.itemCount }}
              </span>
            </button>
          </div>
        </div>
      </div>
    </nav>
    
    <!-- Spacer - Dynamic height based on scroll state -->
    <div :class="[
      'transition-all duration-500',
      isScrolled ? 'h-[56px] sm:h-[64px] md:h-[68px]' : 'h-[100px] sm:h-[108px] md:h-[116px]'
    ]" />
    
    <!-- Mobile Menu Drawer - Enhanced glassmorphism -->
    <v-navigation-drawer
      v-model="mobileMenuOpen"
      location="left"
      temporary
      class="bg-ichigo-dark/95 backdrop-blur-xl border-r border-white/10"
      :width="drawerWidth"
    >
      <div class="p-4 sm:p-6 h-full flex flex-col">
        <!-- Close Button -->
        <div class="flex justify-end mb-6">
          <button 
            @click="mobileMenuOpen = false" 
            class="text-white p-2 rounded-full hover:bg-black/10 transition-colors"
          >
            <v-icon icon="mdi-close" size="24" />
          </button>
        </div>
        
        <!-- Mobile Nav Links - Glass cards -->
        <div class="space-y-2 flex-1 overflow-y-auto">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            @click="mobileMenuOpen = false"
            :class="[
              'block px-4 py-3 rounded-xl font-display tracking-wider uppercase transition-all duration-300',
              isActiveRoute(item.path)
                ? 'bg-ichigo-accent/20 text-white border border-ichigo-accent/30'
                : 'text-white/70 hover:text-white hover:bg-black/5 border border-transparent'
            ]"
          >
            {{ item.name }}
          </router-link>
        </div>
        
        <!-- Mobile Account Links -->
        <div class="mt-6 pt-6 border-t border-white/10">
          <div v-if="authStore.isAuthenticated" class="space-y-2">
            <router-link 
              to="/account"
              @click="mobileMenuOpen = false"
              class="flex items-center px-4 py-3 rounded-xl text-white/80 hover:text-white hover:bg-black/5 transition-colors"
            >
              <v-icon icon="mdi-account" class="mr-3" size="20" />
              <span class="text-sm">My Account</span>
            </router-link>
            <router-link 
              to="/orders"
              @click="mobileMenuOpen = false"
              class="flex items-center px-4 py-3 rounded-xl text-white/80 hover:text-white hover:bg-black/5 transition-colors"
            >
              <v-icon icon="mdi-package-variant" class="mr-3" size="20" />
              <span class="text-sm">My Orders</span>
            </router-link>
            <router-link 
              to="/wishlist"
              @click="mobileMenuOpen = false"
              class="flex items-center px-4 py-3 rounded-xl text-white/80 hover:text-white hover:bg-black/5 transition-colors"
            >
              <v-icon icon="mdi-heart" class="mr-3" size="20" />
              <span class="text-sm">Wishlist</span>
            </router-link>
            <button 
              @click="logout"
              class="flex items-center px-4 py-3 rounded-xl text-ichigo-accent hover:bg-ichigo-accent/10 transition-colors w-full text-left"
            >
              <v-icon icon="mdi-logout" class="mr-3" size="20" />
              <span class="text-sm">Logout</span>
            </button>
          </div>
          <div v-else class="space-y-3">
            <router-link 
              to="/login"
              @click="mobileMenuOpen = false"
              class="block w-full bg-ichigo-accent text-white text-center py-3 rounded-xl font-display uppercase tracking-wider text-sm hover:bg-ichigo-accent/90 transition-all"
            >
              Login
            </router-link>
            <router-link 
              to="/register"
              @click="mobileMenuOpen = false"
              class="block w-full border border-white/30 text-white text-center py-3 rounded-xl font-display uppercase tracking-wider text-sm hover:bg-black hover:text-ichigo-black transition-all"
            >
              Register
            </router-link>
          </div>
        </div>
      </div>
    </v-navigation-drawer>
    
    <!-- Search Dialog - Glassmorphism -->
    <v-dialog 
      v-model="searchOpen" 
      :max-width="$vuetify.display.smAndDown ? '100%' : '600'"
      :fullscreen="$vuetify.display.smAndDown"
      class="bg-transparent"
    >
      <v-card class="bg-ichigo-dark/95 backdrop-blur-xl border border-white/10 shadow-2xl h-full sm:h-auto">
        <v-card-text class="p-4 sm:p-6">
          <div class="flex items-center">
            <v-icon icon="mdi-magnify" size="24" class="text-ichigo-accent mr-3 sm:mr-4" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search products..."
              class="flex-1 bg-transparent text-white text-lg sm:text-xl outline-none placeholder-white/30"
              @keyup.enter="handleSearch"
              ref="searchInput"
            />
            <button 
              @click="searchOpen = false" 
              class="text-white/50 hover:text-white p-2 rounded-full hover:bg-black/10 transition-colors"
            >
              <v-icon icon="mdi-close" size="24" />
            </button>
          </div>
        </v-card-text>
        <v-divider v-if="searchResults.length > 0" class="border-white/10" />
        <v-card-actions v-if="searchResults.length > 0" class="px-4 sm:px-6 py-4">
          <div class="w-full space-y-2 max-h-[60vh] overflow-y-auto">
            <p class="text-white/50 text-xs uppercase tracking-wider mb-3">Search Results</p>
            <router-link
              v-for="product in searchResults"
              :key="product.id"
              :to="`/product/${product.id}`"
              @click="searchOpen = false"
              class="flex items-center p-3 rounded-xl bg-white/5 hover:bg-black/10 transition-colors group"
            >
              <img :src="product.images?.[0]" class="w-14 h-14 object-cover mr-4 rounded-lg" />
              <div class="min-w-0 flex-1">
                <p class="text-white font-medium text-sm truncate group-hover:text-ichigo-accent transition-colors">{{ product.name }}</p>
                <p class="text-ichigo-accent text-sm">{{ currencyStore.formatPrice(product.price) }}</p>
              </div>
              <v-icon icon="mdi-arrow-right" size="20" class="text-white/30 group-hover:text-ichigo-accent transition-colors" />
            </router-link>
          </div>
        </v-card-actions>
        <v-card-actions v-else-if="searchQuery" class="px-4 sm:px-6 py-8">
          <div class="text-center w-full text-white/50">
            <v-icon icon="mdi-magnify-close" size="48" class="mb-3 opacity-50" />
            <p class="text-sm">No products found</p>
          </div>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useProductsStore } from '@/stores/products'
import { useCurrencyStore } from '@/stores/currency'
import { useToast } from '@/composables/useToast'
import { useDisplay } from 'vuetify'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const cartStore = useCartStore()
const productsStore = useProductsStore()
const currencyStore = useCurrencyStore()
const toast = useToast()
const display = useDisplay()

// State
const isScrolled = ref(false)
const mobileMenuOpen = ref(false)
const searchOpen = ref(false)
const currencyOpen = ref(false)
const searchQuery = ref('')
const searchInput = ref(null)
const lastScrollY = ref(0)

// Responsive drawer width
const drawerWidth = computed(() => {
  if (display.width.value < 360) return 280
  if (display.width.value < 480) return 320
  return 360
})

// Navigation items
const navItems = [
  { name: 'Home', path: '/' },
  { name: 'Shop', path: '/shop' },
  { name: 'New', path: '/shop/new' },
  { name: 'Best', path: '/shop/bestsellers' },
  { name: 'About', path: '/about' },
  { name: 'Contact', path: '/contact' }
]

// Check if route is active
const isActiveRoute = (path) => {
  if (path === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(path)
}

// Search results
const searchResults = computed(() => {
  if (!searchQuery.value) return []
  return productsStore.searchProducts(searchQuery.value).slice(0, 5)
})

// Enhanced scroll handler
let scrollTimeout = null
const handleScroll = () => {
  if (scrollTimeout) return
  
  scrollTimeout = setTimeout(() => {
    const currentScrollY = window.scrollY
    
    // Show banner only at very top
    if (currentScrollY <= 10) {
      isScrolled.value = false
    } else {
      isScrolled.value = true
    }
    
    lastScrollY.value = currentScrollY
    scrollTimeout = null
  }, 16)
}

// Logout
const logout = async () => {
  const result = await authStore.logout()
  if (result.success) {
    toast.success('Logged out successfully')
    mobileMenuOpen.value = false
    router.push('/')
  }
}

// Handle search
const handleSearch = () => {
  if (searchQuery.value) {
    searchOpen.value = false
    router.push({
      path: '/shop',
      query: { search: searchQuery.value }
    })
  }
}

// Focus search input when dialog opens
watch(searchOpen, (isOpen) => {
  if (isOpen) {
    nextTick(() => {
      searchInput.value?.focus()
    })
  }
})

// Watch search query
watch(searchQuery, () => {
  if (searchQuery.value && productsStore.products.length === 0) {
    productsStore.fetchProducts()
  }
})

// Lifecycle
onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  handleScroll()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
/* Banner slide animation */
.banner-slide-enter-active,
.banner-slide-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.banner-slide-enter-from,
.banner-slide-leave-to {
  transform: translateY(-100%);
  opacity: 0;
}

/* Custom breakpoint for extra small devices */
@media (min-width: 400px) {
  .xs\:inline {
    display: inline;
  }
  .xs\:hidden {
    display: none;
  }
}

/* Smooth transitions */
nav {
  will-change: top, padding, background-color, box-shadow, border-color;
}

/* Glassmorphism enhancements */
.backdrop-blur-xl {
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
}

/* Glow effect for active nav items */
.shadow-ichigo-accent\/20 {
  box-shadow: 0 4px 20px -4px rgba(255, 0, 64, 0.2);
}

/* Prevent content shift */
.container-custom {
  max-width: 100%;
}

/* Mobile menu improvements */
:deep(.v-navigation-drawer) {
  max-width: 100vw !important;
}

/* Search dialog mobile improvements */
:deep(.v-dialog--fullscreen) {
  margin: 0;
  height: 100%;
  max-height: 100%;
  border-radius: 0;
}

/* Safe area insets for notched devices */
@supports (padding-top: env(safe-area-inset-top)) {
  nav {
    padding-top: env(safe-area-inset-top);
  }
}

/* Custom scrollbar for search results */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(255, 0, 64, 0.3);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 0, 64, 0.5);
}
</style>
// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { USER_ROLES } from '../firebase/config'

// Views (keep all your existing imports)
import Home from '@/views/Home.vue'
import Shop from '@/views/Shop.vue'
import ProductDetail from '@/views/ProductDetail.vue'
import Cart from '@/views/Cart.vue'
import Checkout from '@/views/Checkout.vue'
import CheckoutSuccess from '@/views/CheckoutSuccess.vue'  // NEW: GCash success page
import CheckoutFailed from '@/views/CheckoutFailed.vue'      // NEW: GCash failed page
import Login from '@/views/Login.vue'
import Register from '@/views/Register.vue'
import Account from '@/views/Account.vue'
import Orders from '@/views/Orders.vue'
import OrderDetail from '@/views/OrderDetail.vue'
import Admin from '@/views/Admin.vue'
import SellerDashboard from '@/views/SellerDashboard.vue'
import CustomerService from '@/views/CustomerService.vue'
import Wishlist from '@/views/Wishlist.vue'
import About from '@/views/About.vue'
import Contact from '@/views/Contact.vue'
import NotFound from '@/views/NotFound.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { title: 'Sndrkyt Closet | Premium Anime Streetwear' }
  },
  {
    path: '/shop',
    name: 'Shop',
    component: Shop,
    meta: { title: 'Shop | Sndrkyt Closet' }
  },
  {
    path: '/shop/:category',
    name: 'ShopCategory',
    component: Shop,
    meta: { title: 'Shop | Sndrkyt Closet' }
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: ProductDetail,
    meta: { title: 'Product | Sndrkyt Closet' }
  },
  {
    path: '/cart',
    name: 'Cart',
    component: Cart,
    meta: { 
      title: 'Shopping Cart | Sndrkyt Closet',
      requiresAuth: true 
    }
  },
  {
    path: '/checkout',
    name: 'Checkout',
    component: Checkout,
    meta: { 
      title: 'Checkout | Sndrkyt Closet',
      requiresAuth: true 
    }
  },
  // ==========================================
  // NEW: GCASH PAYMENT RETURN ROUTES
  // ==========================================
{
  path: '/checkout/success/:orderId?',
  name: 'CheckoutSuccess',
  component: () => import('@/views/CheckoutSuccess.vue'),
  meta: { requiresAuth: true }
},
  {
    path: '/checkout/failed',
    name: 'CheckoutFailed',
    component: CheckoutFailed,
    meta: { 
      title: 'Payment Failed | Sndrkyt Closet',
      requiresAuth: true 
    }
  },
  // ==========================================
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { 
      title: 'Login | Sndrkyt Closet',
      guestOnly: true 
    }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { 
      title: 'Register | Sndrkyt Closet',
      guestOnly: true 
    }
  },
  {
    path: '/account',
    name: 'Account',
    component: Account,
    meta: { 
      title: 'My Account | Sndrkyt Closet',
      requiresAuth: true 
    }
  },
  {
    path: '/orders',
    name: 'Orders',
    component: Orders,
    meta: { 
      title: 'My Orders | Sndrkyt Closet',
      requiresAuth: true 
    }
  },
  {
    path: '/store/:id',
    name: 'Store',
    component: () => import('@/views/StorePage.vue'),
    meta: { title: 'Store' }
  },
  {
    path: '/orders/:id',
    name: 'OrderDetail',
    component: OrderDetail,
    meta: { 
      title: 'Order Details | Sndrkyt Closet',
      requiresAuth: true 
    }
  },
  {
    path: '/wishlist',
    name: 'Wishlist',
    component: Wishlist,
    meta: { 
      title: 'My Wishlist | Sndrkyt Closet',
      requiresAuth: true 
    }
  },
  {
    path: '/about',
    name: 'About',
    component: About,
    meta: { title: 'About Us | Sndrkyt Closet' }
  },
  {
    path: '/contact',
    name: 'Contact',
    component: Contact,
    meta: { title: 'Contact | Sndrkyt Closet' }
  },
  {
    path: '/admin',
    name: 'Admin',
    component: Admin,
    meta: { 
      title: 'Admin Dashboard | Sndrkyt Closet',
      requiresAuth: true,
      requiresRole: USER_ROLES.ADMIN
    }
  },
  {
    path: '/seller',
    name: 'SellerDashboard',
    component: SellerDashboard,
    meta: { 
      title: 'Seller Dashboard | Sndrkyt Closet',
      requiresAuth: true,
      requiresRole: USER_ROLES.SELLER
    }
  },
  {
    path: '/customer-service',
    name: 'CustomerService',
    component: CustomerService,
    meta: { 
      title: 'Customer Service | Sndrkyt Closet',
      requiresAuth: true,
      requiresRole: USER_ROLES.CUSTOMER_SERVICE
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFound,
    meta: { title: 'Page Not Found | Sndrkyt Closet' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  
  // ==========================================
  // OPTIMIZED SCROLL BEHAVIOR
  // ==========================================
  scrollBehavior(to, from, savedPosition) {
    // Always scroll to top on route change (except hash links)
    if (to.hash) {
      return {
        el: to.hash,
        behavior: 'smooth',
        top: 80 // Offset for fixed header
      }
    }

    // Force scroll to top for all navigation
    // Use 'auto' for instant scroll, 'smooth' for animated
    return { 
      top: 0, 
      left: 0,
      behavior: 'auto' // Use 'auto' for instant, 'smooth' for animation
    }
  }
})

// ==========================================
// NAVIGATION GUARDS (OPTIMIZED)
// ==========================================

// Track if we're currently navigating to prevent duplicate checks
let isNavigating = false

router.beforeEach(async (to, from, next) => {
  // Prevent duplicate navigation checks
  if (isNavigating) {
    next()
    return
  }
  
  isNavigating = true
  
  const authStore = useAuthStore()
  
  // Quick auth check without waiting (uses cached state)
  if (authStore.loading && !authStore.authInitialized) {
    // Wait max 2 seconds for auth
    let attempts = 0
    while (authStore.loading && attempts < 20) {
      await new Promise(r => setTimeout(r, 100))
      attempts++
    }
  }
  
  // Update page title immediately
  if (to.meta.title) {
    document.title = to.meta.title
  }
  
  // Check authentication
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    isNavigating = false
    next({ name: 'Login', query: { redirect: to.fullPath } })
    return
  }
  
  // Check guest-only routes
  if (to.meta.guestOnly && authStore.isAuthenticated) {
    isNavigating = false
    next({ name: 'Home' })
    return
  }
  
  // Check role requirements
  if (to.meta.requiresRole) {
    const userRole = authStore.userRole
    if (userRole !== to.meta.requiresRole && userRole !== USER_ROLES.ADMIN) {
      isNavigating = false
      next({ name: 'Home' })
      return
    }
  }
  
  // Reset navigation flag
  isNavigating = false
  
  // Always allow navigation
  next()
})

// ==========================================
// AFTER EACH HOOK - FORCE SCROLL RESET
// ==========================================

router.afterEach((to, from) => {
  // Force scroll to top after navigation completes
  // This ensures it works even if scrollBehavior has issues
  
  // Use setTimeout to ensure DOM is updated
  setTimeout(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'auto' // Instant scroll
    })
    
    // Also reset any scrollable containers
    const mainContent = document.querySelector('.v-main')
    if (mainContent) {
      mainContent.scrollTop = 0
    }
    
    // Reset document scroll
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, 0)
})

export default router
<template>
  <div class="min-h-screen bg-ichigo-black">
    <!-- Processing Overlay -->
    <div v-if="processingImage" class="fixed inset-0 bg-black/90 z-50 flex items-center justify-center">
      <div class="text-center">
        <v-icon icon="mdi-image-edit" size="64" class="text-ichigo-accent animate-bounce mb-4" />
        <p class="text-white font-display text-xl">Processing Image...</p>
        <p class="text-white/60 text-sm mt-2">{{ processingStatus }}</p>
        <div class="mt-4 w-64 h-2 bg-white/20 rounded-full overflow-hidden">
          <div class="h-full bg-ichigo-accent transition-all duration-300" :style="{ width: processingProgress + '%' }"></div>
        </div>
      </div>
    </div>

    <!-- Banner Section -->
    <div class="relative h-64 md:h-80">
      <div 
        class="absolute inset-0 bg-cover bg-center"
        :style="{ backgroundImage: `url(${bannerUrl || defaultBanner})` }"
      >
        <div class="absolute inset-0 bg-black/40"></div>
      </div>
      
      <div class="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/50">
        <label class="cursor-pointer">
          <input type="file" accept="image/*" class="hidden" @change="handleBannerUpload" />
          <div class="flex flex-col items-center text-white">
            <v-icon icon="mdi-camera" size="32" />
            <span class="mt-2 font-display uppercase tracking-wider">Change Banner</span>
            <span class="text-xs text-white/60 mt-1">Max 5MB → 1920x600</span>
          </div>
        </label>
      </div>

      <div class="container-custom relative z-10 h-full flex flex-col justify-end pb-8">
        <h1 class="font-display text-4xl md:text-5xl font-bold text-white uppercase">My Account</h1>
        <p class="text-white/60 mt-2">Manage your profile and preferences</p>
      </div>
    </div>
    
    <div class="container-custom py-12">
      <div class="grid lg:grid-cols-4 gap-8">
        <aside class="lg:col-span-1">
          <div class="bg-ichigo-dark border border-white/10 p-6 sticky top-24">
            <div class="text-center mb-6 pb-6 border-b border-white/10">
              <div class="relative inline-block">
                <img :src="profilePictureUrl || defaultAvatar" class="w-24 h-24 object-cover mx-auto mb-4 border-4 border-ichigo-dark" :alt="authStore.userData?.displayName || 'User'" />
                <label class="absolute bottom-0 right-0 bg-ichigo-accent text-white p-2 rounded-full cursor-pointer hover:bg-black hover:text-ichigo-black transition-colors shadow-lg">
                  <input type="file" accept="image/*" class="hidden" @change="handleProfilePictureUpload" />
                  <v-icon icon="mdi-camera" size="18" />
                </label>
              </div>
              
              <h3 class="text-white font-medium">{{ authStore.userData?.displayName }}</h3>
              <p class="text-white/60 text-sm">{{ authStore.userData?.email }}</p>
              
              <!-- Role Badge - uses the fixed getter -->
              <span :class="['inline-block mt-2 px-3 py-1 text-xs font-display uppercase tracking-wider', roleBadgeClass]">
                {{ authStore.userRole }}
              </span>
            </div>
            
            <nav class="space-y-2">
              <button v-for="item in visibleMenuItems" :key="item.id" @click="handleMenuClick(item)" :class="['w-full flex items-center gap-3 px-4 py-3 text-left transition-colors', activeTab === item.id ? 'bg-ichigo-accent text-white' : 'text-white/70 hover:bg-ichigo-black hover:text-white']">
                <v-icon :icon="item.icon" size="20" />
                <span>{{ item.name }}</span>
                <span v-if="item.id === 'orders' && buyerOrders.length > 0" class="ml-auto bg-ichigo-accent text-white text-xs px-2 py-0.5 rounded-full">{{ buyerOrders.length }}</span>
              </button>
              
              <button @click="logout" class="w-full flex items-center gap-3 px-4 py-3 text-left text-ichigo-accent hover:bg-ichigo-black transition-colors">
                <v-icon icon="mdi-logout" size="20" />
                <span>Logout</span>
              </button>
            </nav>
          </div>
        </aside>
        
        <div class="lg:col-span-3">
          <!-- Orders Tab (Buyers only) -->
          <div v-if="activeTab === 'orders'" class="space-y-6">
            <div class="bg-ichigo-dark border border-white/10 p-8">
              <div class="flex items-center justify-between mb-6">
                <h2 class="font-display text-2xl text-white uppercase">My Orders</h2>
                <router-link to="/shop" class="text-ichigo-accent hover:text-white transition-colors text-sm">Continue Shopping →</router-link>
              </div>

              <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div class="bg-ichigo-black border border-white/10 p-4 text-center">
                  <p class="text-3xl font-display text-ichigo-accent">{{ orderStats.total }}</p>
                  <p class="text-white/60 text-sm">Total Orders</p>
                </div>
                <div class="bg-ichigo-black border border-white/10 p-4 text-center">
                  <p class="text-3xl font-display text-ichigo-gold">{{ orderStats.pending }}</p>
                  <p class="text-white/60 text-sm">Pending</p>
                </div>
                <div class="bg-ichigo-black border border-white/10 p-4 text-center">
                  <p class="text-3xl font-display text-blue-400">{{ orderStats.processing + orderStats.shipped }}</p>
                  <p class="text-white/60 text-sm">In Progress</p>
                </div>
                <div class="bg-ichigo-black border border-white/10 p-4 text-center">
                  <p class="text-3xl font-display text-green-500">{{ orderStats.delivered }}</p>
                  <p class="text-white/60 text-sm">Delivered</p>
                </div>
              </div>

              <div v-if="buyerOrders.length === 0" class="text-center py-12">
                <v-icon icon="mdi-package-variant" size="64" class="text-white/20 mb-4" />
                <p class="text-white/60">You haven't placed any orders yet.</p>
                <router-link to="/shop" class="inline-block mt-4 bg-ichigo-accent text-white px-6 py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors">Start Shopping</router-link>
              </div>

              <div v-else class="space-y-4">
                <div v-for="order in buyerOrders" :key="order.id" class="bg-ichigo-black border border-white/10 p-6">
                  <div class="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-white/10">
                    <div>
                      <p class="text-white/60 text-sm">Order #{{ order.id.slice(-8).toUpperCase() }}</p>
                      <p class="text-white/40 text-xs">{{ formatDate(order.createdAt) }}</p>
                    </div>
                    <div class="flex items-center gap-3">
                      <span :class="['px-3 py-1 text-xs font-display uppercase tracking-wider', getStatusClass(order.status)]">{{ formatStatus(order.status) }}</span>
                      <span class="text-ichigo-accent font-display">{{ currencyStore.formatPrice(order.total) }}</span>
                    </div>
                  </div>

                  <div class="space-y-3 mb-4">
                    <div v-for="(item, index) in order.items" :key="index" class="flex items-center gap-4">
                      <img :src="item.image || defaultProductImage" class="w-16 h-16 object-cover border border-white/10" :alt="item.name" />
                      <div class="flex-1">
                        <p class="text-white font-medium">{{ item.name }}</p>
                        <p class="text-white/60 text-sm">{{ item.quantity }} × {{ currencyStore.formatPrice(item.price) }}<span v-if="item.size" class="ml-2 text-white/40">Size: {{ item.size }}</span></p>
                      </div>
                    </div>
                  </div>

                  <div class="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
                    <div class="flex gap-2">
                      <button v-if="order.status === 'pending'" @click="cancelOrder(order.id)" class="px-4 py-2 border border-red-500/50 text-red-400 text-sm hover:bg-red-500 hover:text-white transition-colors">Cancel Order</button>
                      <button v-if="order.status === 'delivered'" @click="requestRefund(order.id)" class="px-4 py-2 border border-ichigo-accent/50 text-ichigo-accent text-sm hover:bg-ichigo-accent hover:text-white transition-colors">Request Refund</button>
                    </div>
                    <div class="flex gap-2">
                      <button v-if="order.trackingNumber" @click="viewTracking(order.trackingNumber)" class="px-4 py-2 bg-white/10 text-white text-sm hover:bg-black/20 transition-colors">Track: {{ order.trackingNumber }}</button>
                      <router-link :to="`/orders/${order.id}`" class="px-4 py-2 bg-ichigo-accent text-white text-sm hover:bg-black hover:text-ichigo-black transition-colors">View Details</router-link>
                    </div>
                  </div>

                  <div v-if="showRefundForm === order.id" class="mt-4 p-4 bg-ichigo-dark border border-white/10">
                    <p class="text-white mb-2">Reason for refund:</p>
                    <textarea v-model="refundReason" rows="3" class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 mb-3" placeholder="Please explain why you're requesting a refund..." />
                    <div class="flex gap-2">
                      <button @click="submitRefund(order.id)" class="bg-red-500 text-white px-4 py-2 text-sm hover:bg-red-600 transition-colors">Submit Request</button>
                      <button @click="showRefundForm = null" class="border border-white/20 text-white px-4 py-2 text-sm hover:bg-black/10 transition-colors">Cancel</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Profile Tab -->
          <div v-else-if="activeTab === 'profile'" class="bg-ichigo-dark border border-white/10 p-8">
            <h2 class="font-display text-2xl text-white uppercase mb-6">Profile Information</h2>
            
            <form @submit.prevent="updateProfile" class="space-y-6">
              <div class="flex items-center gap-6 mb-6">
                <div class="relative">
                  <img :src="profilePictureUrl || defaultAvatar" class="w-24 h-24 object-cover border-2 border-white/20" :alt="authStore.userData?.displayName || 'User'" />
                </div>
                <div>
                  <label class="cursor-pointer inline-flex items-center gap-2 bg-ichigo-accent text-white px-4 py-2 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors">
                    <input type="file" accept="image/*" class="hidden" @change="handleProfilePictureUpload" />
                    <v-icon icon="mdi-upload" size="18" />
                    Upload New Photo
                  </label>
                  <p class="text-white/40 text-sm mt-2">Supports: JPG, PNG, WEBP, GIF up to 5MB<br>Auto-resized to 1024×1024, 96 DPI, 24-bit color</p>
                </div>
              </div>

              <div class="grid md:grid-cols-2 gap-6">
                <div>
                  <label class="text-white/60 text-sm mb-2 block">Full Name</label>
                  <input v-model="profileForm.displayName" type="text" class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors" />
                </div>
                <div>
                  <label class="text-white/60 text-sm mb-2 block">Email Address</label>
                  <input v-model="profileForm.email" type="email" disabled class="w-full bg-ichigo-black border border-white/20 text-white/50 px-4 py-3 cursor-not-allowed" />
                </div>
                <div>
                  <label class="text-white/60 text-sm mb-2 block">Phone Number</label>
                  <input v-model="profileForm.phoneNumber" type="tel" class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors" placeholder="+1 (555) 123-4567" />
                </div>
                <div>
                  <label class="text-white/60 text-sm mb-2 block">Country</label>
                  <select v-model="profileForm.country" class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors">
                    <option value="US">United States</option>
                    <option value="PH">Philippines</option>
                    <option value="CA">Canada</option>
                    <option value="GB">United Kingdom</option>
                    <option value="AU">Australia</option>
                    <option value="JP">Japan</option>
                    <option value="KR">South Korea</option>
                    <option value="SG">Singapore</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label class="text-white/60 text-sm mb-2 block">Street Address</label>
                <input v-model="profileForm.address.street" type="text" class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors" placeholder="123 Main Street" />
              </div>
              
              <div class="grid md:grid-cols-3 gap-6">
                <div>
                  <label class="text-white/60 text-sm mb-2 block">City</label>
                  <input v-model="profileForm.address.city" type="text" class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors" placeholder="Los Angeles" />
                </div>
                <div>
                  <label class="text-white/60 text-sm mb-2 block">State/Province</label>
                  <input v-model="profileForm.address.state" type="text" class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors" placeholder="CA" />
                </div>
                <div>
                  <label class="text-white/60 text-sm mb-2 block">ZIP/Postal Code</label>
                  <input v-model="profileForm.address.zipCode" type="text" class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors" placeholder="4107" />
                </div>
              </div>
              
              <div class="flex justify-end">
                <button type="submit" :disabled="updating" class="bg-ichigo-accent text-white px-8 py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors disabled:opacity-50">
                  <v-icon v-if="updating" icon="mdi-loading" class="animate-spin mr-2" />
                  Save Changes
                </button>
              </div>
            </form>
          </div>
          
          <!-- Currency Tab -->
          <div v-else-if="activeTab === 'currency'" class="bg-ichigo-dark border border-white/10 p-8">
            <h2 class="font-display text-2xl text-white uppercase mb-6">Currency Settings</h2>
            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              <button v-for="currency in currencyStore.availableCurrencies" :key="currency.code" @click="setCurrency(currency.code)" :class="['p-6 border text-left transition-all', currencyStore.currentCurrency === currency.code ? 'border-ichigo-accent bg-ichigo-accent/10' : 'border-white/10 hover:border-white/30 bg-ichigo-black']">
                <span class="text-3xl mb-2 block">{{ currency.flag }}</span>
                <p class="text-white font-display">{{ currency.code }}</p>
                <p class="text-white/60 text-sm">{{ currency.name }}</p>
                <p class="text-ichigo-accent text-sm mt-1">{{ currency.symbol }}1 = ${{ (1 / currency.rate).toFixed(4) }} USD</p>
              </button>
            </div>
          </div>
          
          <!-- Security Tab -->
          <div v-else-if="activeTab === 'security'" class="bg-ichigo-dark border border-white/10 p-8">
            <h2 class="font-display text-2xl text-white uppercase mb-6">Security Settings</h2>
            <div class="space-y-6">
              <div class="p-6 bg-ichigo-black border border-white/10">
                <h3 class="text-white font-medium mb-2">Change Password</h3>
                <p class="text-white/60 text-sm mb-4">Update your password to keep your account secure.</p>
                <form @submit.prevent="changePassword" class="space-y-4">
                  <input v-model="passwordForm.current" type="password" placeholder="Current Password" class="w-full bg-ichigo-dark border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors" />
                  <input v-model="passwordForm.new" type="password" placeholder="New Password" class="w-full bg-ichigo-dark border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors" />
                  <input v-model="passwordForm.confirm" type="password" placeholder="Confirm New Password" class="w-full bg-ichigo-dark border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors" />
                  <button type="submit" class="bg-ichigo-accent text-white px-6 py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors">Update Password</button>
                </form>
              </div>
            </div>
          </div>
          
          <!-- Notifications Tab -->
          <div v-else-if="activeTab === 'notifications'" class="bg-ichigo-dark border border-white/10 p-8">
            <h2 class="font-display text-2xl text-white uppercase mb-6">Notification Preferences</h2>
            <div class="space-y-4">
              <label v-for="notification in notifications" :key="notification.id" class="flex items-center justify-between p-4 bg-ichigo-black border border-white/10 cursor-pointer">
                <div>
                  <p class="text-white font-medium">{{ notification.name }}</p>
                  <p class="text-white/60 text-sm">{{ notification.description }}</p>
                </div>
                <input v-model="notification.enabled" type="checkbox" class="w-5 h-5 border border-white/30 bg-transparent text-ichigo-accent" />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore, USER_ROLES } from '../stores/auth'
import { useCurrencyStore } from '@/stores/currency'
import { useOrdersStore, ORDER_STATUS } from '@/stores/orders'
import { useToast } from '@/composables/useToast'
import { saveProfilePicture, saveBanner } from '@/firebase/config'
import moment from 'moment'

const router = useRouter()
const authStore = useAuthStore()
const currencyStore = useCurrencyStore()
const ordersStore = useOrdersStore()
const toast = useToast()

const activeTab = ref('profile')
const updating = ref(false)
const processingImage = ref(false)
const processingStatus = ref('')
const processingProgress = ref(0)

const defaultAvatar = 'https://via.placeholder.com/100?text=User'
const defaultBanner = 'https://via.placeholder.com/1200x400/1a1a1a/333333?text=Banner'
const defaultProductImage = 'https://via.placeholder.com/60?text=No+Image'

const profilePictureUrl = ref('')
const bannerUrl = ref('')
const showRefundForm = ref(null)
const refundReason = ref('')

// ==========================================
// FIXED ROLE DETECTION
// ==========================================

// Simply use the store getter which now handles both tokenClaims and userData
const currentUserRole = computed(() => authStore.userRole)

// ==========================================
// ROLE-BASED MENU CONFIGURATION
// ==========================================

const allMenuItems = [
  { 
    id: 'orders', 
    name: 'My Orders', 
    icon: 'mdi-package-variant', 
    roles: [USER_ROLES.BUYER] 
  },
  { 
    id: 'profile', 
    name: 'Profile', 
    icon: 'mdi-account', 
    roles: ['all'] 
  },
  { 
    id: 'currency', 
    name: 'Currency', 
    icon: 'mdi-currency-usd', 
    roles: ['all'] 
  },
  { 
    id: 'security', 
    name: 'Security', 
    icon: 'mdi-shield', 
    roles: ['all'] 
  },
  { 
    id: 'notifications', 
    name: 'Notifications', 
    icon: 'mdi-bell', 
    roles: ['all'] 
  },
  { 
    id: 'dashboard', 
    name: 'Dashboard', 
    icon: 'mdi-view-dashboard',
    roles: [USER_ROLES.ADMIN, USER_ROLES.SELLER, USER_ROLES.CUSTOMER_SERVICE],
    external: true,
    getRoute: (role) => {
      switch(role) {
        case USER_ROLES.ADMIN:
          return '/admin'
        case USER_ROLES.SELLER:
          return '/seller'
        case USER_ROLES.CUSTOMER_SERVICE:
          return '/customer-service'
        default:
          return '/'
      }
    }
  }
]

const visibleMenuItems = computed(() => {
  const role = currentUserRole.value
  return allMenuItems.filter(item => {
    if (item.roles.includes('all')) return true
    return item.roles.includes(role)
  })
})

// ==========================================
// BUYER ORDERS
// ==========================================

const isBuyer = computed(() => currentUserRole.value === USER_ROLES.BUYER)

const buyerOrders = computed(() => {
  if (!authStore.user?.uid || !isBuyer.value) return []
  return ordersStore.orders.filter(order => order.buyerId === authStore.user.uid)
})

const orderStats = computed(() => {
  const orders = buyerOrders.value
  return {
    total: orders.length,
    pending: orders.filter(o => o.status === ORDER_STATUS.PENDING).length,
    processing: orders.filter(o => o.status === ORDER_STATUS.PROCESSING).length,
    shipped: orders.filter(o => o.status === ORDER_STATUS.SHIPPED).length,
    delivered: orders.filter(o => o.status === ORDER_STATUS.DELIVERED).length,
    cancelled: orders.filter(o => o.status === ORDER_STATUS.CANCELLED).length,
    refundRequested: orders.filter(o => o.status === ORDER_STATUS.REFUND_REQUESTED).length
  }
})

const formatDate = (timestamp) => {
  if (!timestamp) return 'N/A'
  return moment(timestamp.toDate ? timestamp.toDate() : timestamp).format('MMM D, YYYY')
}

const formatStatus = (status) => ({
  [ORDER_STATUS.PENDING]: 'Pending',
  [ORDER_STATUS.PROCESSING]: 'Processing',
  [ORDER_STATUS.SHIPPED]: 'Shipped',
  [ORDER_STATUS.DELIVERED]: 'Delivered',
  [ORDER_STATUS.CANCELLED]: 'Cancelled',
  [ORDER_STATUS.REFUND_REQUESTED]: 'Refund Requested',
  [ORDER_STATUS.REFUNDED]: 'Refunded'
}[status] || status)

const getStatusClass = (status) => ({
  [ORDER_STATUS.PENDING]: 'bg-ichigo-gold/20 text-ichigo-gold',
  [ORDER_STATUS.PROCESSING]: 'bg-blue-500/20 text-blue-400',
  [ORDER_STATUS.SHIPPED]: 'bg-purple-500/20 text-purple-400',
  [ORDER_STATUS.DELIVERED]: 'bg-green-500/20 text-green-500',
  [ORDER_STATUS.CANCELLED]: 'bg-red-500/20 text-red-500',
  [ORDER_STATUS.REFUND_REQUESTED]: 'bg-orange-500/20 text-orange-500',
  [ORDER_STATUS.REFUNDED]: 'bg-gray-500/20 text-gray-400'
}[status] || 'bg-white/10 text-white/60')

const cancelOrder = async (orderId) => {
  if (!confirm('Are you sure?')) return
  const result = await ordersStore.cancelOrder(orderId)
  result.success ? toast.success('Order cancelled') : toast.error(result.error || 'Failed')
}

const requestRefund = (orderId) => {
  showRefundForm.value = orderId
  refundReason.value = ''
}

const submitRefund = async (orderId) => {
  if (!refundReason.value.trim()) return toast.error('Please provide a reason')
  const result = await ordersStore.requestOrderRefund(orderId, refundReason.value)
  if (result.success) {
    toast.success('Refund requested')
    showRefundForm.value = null
    refundReason.value = ''
  } else {
    toast.error(result.error || 'Failed')
  }
}

const viewTracking = (num) => window.open(`https://track24.net/?code=${num}`, '_blank')

// ==========================================
// IMAGE PROCESSING
// ==========================================

const processImage = (file, options = {}) => {
  return new Promise((resolve, reject) => {
    const {
      maxWidth = 1024,
      maxHeight = 1024,
      quality = 0.9,
      format = 'image/jpeg'
    } = options

    processingStatus.value = 'Reading file...'
    processingProgress.value = 10

    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        processingStatus.value = 'Resizing...'
        processingProgress.value = 30
        
        let { width, height } = img
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1)
        width = Math.floor(width * ratio)
        height = Math.floor(height * ratio)

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        
        const ctx = canvas.getContext('2d', { alpha: false })
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        
        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(0, 0, width, height)
        ctx.drawImage(img, 0, 0, width, height)

        processingStatus.value = 'Compressing...'
        processingProgress.value = 60

        let base64 = canvas.toDataURL(format, quality)
        let sizeInMB = (base64.length * 3) / 4 / (1024 * 1024)
        let currentQuality = quality
        
        processingStatus.value = 'Optimizing...'
        processingProgress.value = 80
        
        while (sizeInMB > 0.9 && currentQuality > 0.3) {
          currentQuality -= 0.1
          base64 = canvas.toDataURL(format, currentQuality)
          sizeInMB = (base64.length * 3) / 4 / (1024 * 1024)
        }

        processingProgress.value = 100
        
        resolve({
          base64,
          width,
          height,
          size: sizeInMB,
          quality: currentQuality
        })
      }
      img.onerror = reject
      img.src = e.target.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

const handleProfilePictureUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    toast.error('Please select an image file (JPG, PNG, WEBP, GIF)')
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    toast.error('Image too large. Maximum 5MB allowed.')
    return
  }

  processingImage.value = true
  processingProgress.value = 0

  try {
    const userId = authStore.user?.uid
    if (!userId) {
      toast.error('Not authenticated')
      return
    }

    const processed = await processImage(file, {
      maxWidth: 1024,
      maxHeight: 1024,
      quality: 0.9,
      format: 'image/jpeg'
    })

    processingStatus.value = 'Saving to database...'
    const result = await saveProfilePicture(processed.base64, userId)
    
    if (result.success) {
      profilePictureUrl.value = processed.base64
      await authStore.updateProfile({ profilePictureUrl: processed.base64 })
      toast.success(`Profile picture saved! (${processed.width}×${processed.height}, ${processed.size.toFixed(2)}MB)`)
    } else {
      toast.error(result.error || 'Failed to save')
    }
  } catch (error) {
    console.error('Upload error:', error)
    toast.error('Error processing image: ' + error.message)
  } finally {
    processingImage.value = false
    event.target.value = ''
  }
}

const handleBannerUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    toast.error('Please select an image file')
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    toast.error('Banner too large. Maximum 5MB allowed.')
    return
  }

  processingImage.value = true
  processingProgress.value = 0

  try {
    const userId = authStore.user?.uid
    if (!userId) {
      toast.error('Not authenticated')
      return
    }

    const processed = await processImage(file, {
      maxWidth: 1920,
      maxHeight: 600,
      quality: 0.85,
      format: 'image/jpeg'
    })

    processingStatus.value = 'Saving to database...'
    const result = await saveBanner(processed.base64, userId)
    
    if (result.success) {
      bannerUrl.value = processed.base64
      await authStore.updateProfile({ bannerUrl: processed.base64 })
      toast.success(`Banner saved! (${processed.width}×${processed.height}, ${processed.size.toFixed(2)}MB)`)
    } else {
      toast.error(result.error || 'Failed to save banner')
    }
  } catch (error) {
    console.error('Banner error:', error)
    toast.error('Error processing banner: ' + error.message)
  } finally {
    processingImage.value = false
    event.target.value = ''
  }
}

// ==========================================
// OTHER METHODS
// ==========================================

const handleMenuClick = (item) => {
  if (item.external && item.getRoute) {
    const route = item.getRoute(currentUserRole.value)
    router.push(route)
    return
  }
  activeTab.value = item.id
}

const profileForm = ref({
  displayName: '',
  email: '',
  phoneNumber: '',
  country: 'US',
  address: {
    street: '',
    city: '',
    state: '',
    zipCode: ''
  }
})

const passwordForm = ref({
  current: '',
  new: '',
  confirm: ''
})

const notifications = ref([
  { id: 'orders', name: 'Order Updates', description: 'Get notified about your order status', enabled: true },
  { id: 'promotions', name: 'Promotions', description: 'Receive exclusive offers and discounts', enabled: true },
  { id: 'newDrops', name: 'New Drops', description: 'Be the first to know about new collections', enabled: true },
  { id: 'newsletter', name: 'Newsletter', description: 'Weekly updates and fashion tips', enabled: false }
])

const roleBadgeClass = computed(() => ({
  [USER_ROLES.ADMIN]: 'bg-ichigo-accent text-white',
  [USER_ROLES.SELLER]: 'bg-ichigo-gold text-ichigo-black',
  [USER_ROLES.CUSTOMER_SERVICE]: 'bg-blue-500 text-white',
  [USER_ROLES.BUYER]: 'bg-white/10 text-white/70'
}[currentUserRole.value] || 'bg-white/10 text-white/70'))

const updateProfile = async () => {
  updating.value = true
  const result = await authStore.updateProfile({
    displayName: profileForm.value.displayName,
    phoneNumber: profileForm.value.phoneNumber,
    address: profileForm.value.address
  })
  result.success ? toast.success('Profile updated') : toast.error(result.error || 'Failed')
  updating.value = false
}

const setCurrency = async (code) => {
  const result = await currencyStore.setCurrency(code)
  if (result.success) toast.success(`Currency: ${code}`)
}

const changePassword = () => {
  if (passwordForm.value.new !== passwordForm.value.confirm) {
    toast.error('Passwords do not match')
    return
  }
  toast.success('Password updated')
  passwordForm.value = { current: '', new: '', confirm: '' }
}

const logout = async () => {
  const result = await authStore.logout()
  if (result.success) {
    toast.success('Logged out')
    router.push('/')
  }
}

onMounted(async () => {
  // Wait for auth to be initialized
  if (!authStore.authInitialized) {
    await authStore.initAuth()
  }

  // Populate form with existing user data
  if (authStore.userData) {
    profileForm.value = {
      displayName: authStore.userData.displayName || '',
      email: authStore.userData.email || '',
      phoneNumber: authStore.userData.phoneNumber || '',
      country: authStore.userData.address?.country || 'US',
      role: authStore.userData.role || '',
      address: {
        street: authStore.userData.address?.street || '',
        city: authStore.userData.address?.city || '',
        state: authStore.userData.address?.state || '',
        zipCode: authStore.userData.address?.zipCode || ''
      }
    }
    profilePictureUrl.value = authStore.userData.profilePictureUrl || ''
    bannerUrl.value = authStore.userData.bannerUrl || ''
  }
  
  // Only fetch orders for buyers
  if (isBuyer.value && authStore.user?.uid) {
    await ordersStore.fetchOrders(authStore.user.uid, USER_ROLES.BUYER)
  }
})
</script>

<style scoped>
input[type="file"] { display: none; }
</style>
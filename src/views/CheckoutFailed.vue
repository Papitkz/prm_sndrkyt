<template>
  <div class="min-h-screen bg-ichigo-black flex items-center justify-center px-4">
    <div class="max-w-md w-full text-center">
      <!-- Error Icon -->
      <div class="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
        <v-icon icon="mdi-close-circle" size="64" class="text-red-500" />
      </div>
      
      <h1 class="text-3xl text-white font-display uppercase mb-2">Payment Failed</h1>
      <p class="text-white/60 mb-6">We couldn't process your payment. Please try again or use a different payment method.</p>
      
      <!-- Order Details -->
      <div v-if="order" class="bg-ichigo-dark border border-red-500/30 p-6 mb-6 text-left">
        <div class="flex justify-between mb-2">
          <span class="text-white/60">Order ID</span>
          <span class="text-white font-mono text-sm">{{ order.id?.substring(0, 12) }}...</span>
        </div>
        <div class="flex justify-between mb-2">
          <span class="text-white/60">Status</span>
          <span class="text-red-400 capitalize">{{ order.status?.replace('_', ' ') }}</span>
        </div>
        <div class="flex justify-between pt-2 border-t border-white/10 mt-2">
          <span class="text-white/60">Amount</span>
          <span class="text-ichigo-accent font-display">{{ formatPrice(order.total) }}</span>
        </div>
        
        <!-- Error Details -->
        <div v-if="order.paymentError" class="mt-4 p-3 bg-red-500/10 rounded">
          <p class="text-red-400 text-xs">{{ order.paymentError }}</p>
        </div>
      </div>
      
      <!-- Loading -->
      <div v-else-if="loading" class="py-8">
        <v-icon icon="mdi-loading" size="32" class="text-ichigo-accent animate-spin" />
        <p class="text-white/60 mt-4">Loading order details...</p>
      </div>
      
      <!-- Action Buttons -->
      <div class="space-y-3">
        <!-- Retry GCash Payment -->
        <button
          v-if="orderId && !retrying"
          @click="retryPayment"
          class="block w-full bg-ichigo-accent text-white py-4 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
        >
          <v-icon icon="mdi-refresh" size="20" class="mr-2" />
          Try GCash Again
        </button>
        
        <button
          v-if="retrying"
          disabled
          class="block w-full bg-ichigo-accent/50 text-white py-4 font-display uppercase tracking-wider cursor-not-allowed"
        >
          <v-icon icon="mdi-loading" size="20" class="mr-2 animate-spin" />
          Processing...
        </button>
        
        <!-- Back to Checkout -->
        <router-link 
          to="/checkout" 
          class="block w-full border border-white/20 text-white py-4 font-display uppercase tracking-wider hover:border-white hover:bg-black/5 transition-colors"
        >
          Change Payment Method
        </router-link>
        
        <!-- View Orders -->
        <router-link 
          to="/orders" 
          class="block w-full text-white/60 py-4 text-sm hover:text-white transition-colors"
        >
          View My Orders
        </router-link>
      </div>
      
      <!-- Help Text -->
      <div class="mt-6 p-4 bg-ichigo-dark border border-white/10 rounded">
        <p class="text-white/60 text-sm mb-2">Common issues:</p>
        <ul class="text-white/40 text-xs text-left space-y-1">
          <li>• Insufficient GCash balance</li>
          <li>• GCash account not verified</li>
          <li>• Payment session expired</li>
          <li>• Network connection interrupted</li>
        </ul>
      </div>
      
      <!-- Contact Support -->
      <p class="text-white/40 text-xs mt-6">
        Need help? 
        <router-link to="/contact" class="text-ichigo-accent hover:underline">Contact Support</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOrdersStore } from '@/stores/orders'
import { useToast } from '@/composables/useToast'

const route = useRoute()
const router = useRouter()
const ordersStore = useOrdersStore()
const toast = useToast()

const loading = ref(true)
const order = ref(null)
const orderId = ref(null)
const retrying = ref(false)

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP'
  }).format(price || 0)
}

const fetchOrderDetails = async () => {
  orderId.value = route.query.orderId
  
  if (!orderId.value) {
    loading.value = false
    return
  }
  
  try {
    await ordersStore.fetchOrderById(orderId.value)
    order.value = ordersStore.currentOrder
  } catch (err) {
    console.error('Failed to fetch order:', err)
  } finally {
    loading.value = false
  }
}

const retryPayment = async () => {
  if (!order.value) return
  
  retrying.value = true
  
  try {
    const result = await ordersStore.retryGcashPayment(orderId.value, order.value.total)
    
    if (result.success) {
      // Redirect to new GCash checkout URL
      toast.success('Redirecting to GCash...')
      window.location.href = result.checkoutUrl
    } else {
      throw new Error(result.error)
    }
  } catch (err) {
    toast.error(err.message || 'Failed to retry payment')
    retrying.value = false
  }
}

onMounted(() => {
  fetchOrderDetails()
})
</script>

<style scoped>
.bg-ichigo-black { background-color: #0a0a0a; }
.bg-ichigo-dark { background-color: #141414; }
.text-ichigo-accent { color: #ff4757; }
.font-display { font-family: 'Inter', system-ui, sans-serif; }
</style>
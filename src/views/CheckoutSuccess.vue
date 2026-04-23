<template>
  <div class="min-h-screen bg-ichigo-black flex items-center justify-center p-4">
    <div class="bg-ichigo-dark border border-white/10 p-8 max-w-md w-full text-center">
      
      <!-- Loading -->
      <div v-if="verifying">
        <v-icon icon="mdi-loading" size="48" class="text-ichigo-accent animate-spin mb-4" />
        <h2 class="font-display text-2xl text-white uppercase mb-2">Verifying Payment</h2>
        <p class="text-white/60">Please wait while we confirm your payment...</p>
      </div>
      
      <!-- Success -->
      <div v-else-if="paymentSuccess">
        <v-icon icon="mdi-check-circle" size="48" class="text-green-500 mb-4" />
        <h2 class="font-display text-2xl text-white uppercase mb-2">Payment Successful!</h2>
        <p class="text-white/60 mb-6">Your order has been confirmed.</p>
        <router-link 
          :to="`/orders/${orderId}`" 
          class="block w-full bg-ichigo-accent text-white py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
        >
          View Order
        </router-link>
      </div>
      
      <!-- Failed -->
      <div v-else-if="paymentFailed">
        <v-icon icon="mdi-alert-circle" size="48" class="text-red-500 mb-4" />
        <h2 class="font-display text-2xl text-white uppercase mb-2">Payment Failed</h2>
        <p class="text-white/60 mb-2">{{ errorMessage }}</p>
        <p class="text-white/40 text-sm mb-6">Stock has been released. You can try again.</p>
        <div class="space-y-3">
          <button 
            @click="retryPayment"
            :disabled="retrying"
            class="w-full bg-ichigo-accent text-white py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors disabled:opacity-50"
          >
            <v-icon v-if="retrying" icon="mdi-loading" class="animate-spin mr-2" />
            {{ retrying ? 'Retrying...' : 'Try Again' }}
          </button>
          <router-link 
            to="/checkout" 
            class="block w-full border border-white/20 text-white py-3 font-display uppercase tracking-wider hover:border-ichigo-accent transition-colors"
          >
            Back to Checkout
          </router-link>
        </div>
      </div>
      
      <!-- Pending -->
      <div v-else>
        <v-icon icon="mdi-clock-outline" size="48" class="text-yellow-500 mb-4" />
        <h2 class="font-display text-2xl text-white uppercase mb-2">Payment Pending</h2>
        <p class="text-white/60 mb-6">Your payment is being processed.</p>
        <router-link 
          :to="`/orders/${orderId}`" 
          class="block w-full bg-ichigo-accent text-white py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
        >
          View Order Status
        </router-link>
      </div>
      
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

const orderId = ref(route.params.orderId || route.query.orderId)
const verifying = ref(true)
const paymentSuccess = ref(false)
const paymentFailed = ref(false)
const retrying = ref(false)
const errorMessage = ref('')

onMounted(async () => {
  if (!orderId.value) {
    toast.error('Order ID not found')
    router.push('/shop')
    return
  }
  
  const result = await ordersStore.verifyGcashPayment(orderId.value)
  
  verifying.value = false
  
  if (result.success) {
    if (result.isPaid) {
      paymentSuccess.value = true
      toast.success('Payment confirmed!')
    } else if (result.status === 'FAILED' || result.status === 'EXPIRED') {
      paymentFailed.value = true
      errorMessage.value = 'Payment was not completed'
    }
  } else {
    paymentFailed.value = true
    errorMessage.value = result.error || 'Failed to verify payment'
  }
})

const retryPayment = async () => {
  retrying.value = true
  
  const order = ordersStore.currentOrder
  if (!order) {
    router.push('/checkout')
    return
  }
  
  const result = await ordersStore.retryGcashPayment(orderId.value, order.total)
  
  retrying.value = false
  
  if (result.success) {
    window.location.href = result.checkoutUrl
  } else {
    toast.error(result.error || 'Failed to retry payment')
  }
}
</script>

<style scoped>
.bg-ichigo-black { background-color: #0a0a0a; }
.bg-ichigo-dark { background-color: #141414; }
.text-ichigo-accent { color: #ff4757; }
.bg-ichigo-accent { background-color: #ff4757; }
.font-display { font-family: 'Inter', system-ui, sans-serif; }
</style>
<template>
  <div class="min-h-screen bg-ichigo-black">
    <!-- Page Header -->
    <div class="bg-ichigo-dark py-16">
      <div class="container-custom">
        <h1 class="font-display text-4xl md:text-5xl font-bold text-white uppercase">
          My Orders
        </h1>
        <p class="text-white/60 mt-2">
          Track and manage your orders
        </p>
      </div>
    </div>
    
    <!-- Orders Content -->
    <div class="container-custom py-12">
      <!-- Loading State -->
      <div v-if="ordersStore.loading" class="py-20">
        <LoadingSpinner text="Loading orders..." />
      </div>
      
      <!-- Empty State -->
      <div v-else-if="ordersStore.orders.length === 0" class="text-center py-20">
        <v-icon icon="mdi-package-variant" size="80" class="text-white/20 mb-6" />
        <h2 class="font-display text-2xl text-white mb-4">No orders yet</h2>
        <p class="text-white/60 mb-8">Start shopping to see your orders here.</p>
        <router-link 
          to="/shop"
          class="bg-ichigo-accent text-white px-8 py-4 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
        >
          Start Shopping
        </router-link>
      </div>
      
      <!-- Orders List -->
      <div v-else class="space-y-6">
        <div
          v-for="order in ordersStore.orders"
          :key="order.id"
          class="bg-ichigo-dark border border-white/10"
        >
          <!-- Order Header -->
          <div class="p-6 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p class="text-white/60 text-sm">Order #{{ order.id.slice(-8).toUpperCase() }}</p>
              <p class="text-white">{{ formatDate(order.createdAt) }}</p>
            </div>
            <div class="flex items-center gap-4">
              <span 
                class="px-4 py-2 font-display uppercase text-sm tracking-wider"
                :class="getStatusClass(order.status)"
              >
                {{ order.status }}
              </span>
              <router-link
                :to="`/orders/${order.id}`"
                class="text-ichigo-accent hover:underline"
              >
                View Details
              </router-link>
            </div>
          </div>
          
          <!-- Order Items -->
          <div class="p-6">
            <div
              v-for="(item, index) in order.items"
              :key="index"
              class="flex gap-4 mb-4 last:mb-0"
            >
              <img
                :src="item.image"
                class="w-20 h-20 object-cover"
                :alt="item.name"
              />
              <div class="flex-1">
                <h4 class="text-white font-medium">{{ item.name }}</h4>
                <p v-if="item.size" class="text-white/60 text-sm">Size: {{ item.size }}</p>
                <p class="text-white/60 text-sm">Qty: {{ item.quantity }}</p>
              </div>
              <div class="text-right">
                <p class="text-ichigo-accent font-display">
                  {{ currencyStore.formatPrice(item.price * item.quantity) }}
                </p>
              </div>
            </div>
          </div>
          
          <!-- Order Footer -->
          <div class="p-6 border-t border-white/10 bg-ichigo-black">
            <div class="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p class="text-white/60 text-sm">Total</p>
                <p class="text-white font-display text-xl">{{ currencyStore.formatPrice(order.total) }}</p>
              </div>
              
              <!-- Actions -->
              <div class="flex gap-3">
                <button
                  v-if="order.status === 'delivered' && !order.refundRequested"
                  @click="requestRefund(order)"
                  class="border border-white/20 text-white px-4 py-2 font-display uppercase text-sm hover:border-ichigo-accent hover:text-ichigo-accent transition-colors"
                >
                  Request Refund
                </button>
                <button
                  v-if="order.status === 'pending'"
                  @click="cancelOrder(order)"
                  class="border border-red-500/50 text-red-500 px-4 py-2 font-display uppercase text-sm hover:bg-red-500 hover:text-white transition-colors"
                >
                  Cancel Order
                </button>
                <button
                  v-if="order.trackingNumber"
                  class="bg-ichigo-accent text-white px-4 py-2 font-display uppercase text-sm hover:bg-black hover:text-ichigo-black transition-colors"
                >
                  Track Order
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Refund Modal -->
    <v-dialog v-model="refundModalOpen" max-width="500">
      <v-card class="bg-ichigo-dark">
        <v-card-title class="p-6 border-b border-white/10">
          <h3 class="font-display text-xl text-white uppercase">Request Refund</h3>
        </v-card-title>
        <v-card-text class="p-6">
          <p class="text-white/60 mb-4">Please tell us why you'd like a refund:</p>
          <textarea
            v-model="refundReason"
            rows="4"
            class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
            placeholder="Enter your reason..."
          />
        </v-card-text>
        <v-card-actions class="p-6 border-t border-white/10">
          <button
            @click="refundModalOpen = false"
            class="border border-white/20 text-white px-6 py-3 font-display uppercase text-sm hover:border-white transition-colors mr-3"
          >
            Cancel
          </button>
          <button
            @click="submitRefund"
            :disabled="!refundReason"
            class="bg-ichigo-accent text-white px-6 py-3 font-display uppercase text-sm hover:bg-black hover:text-ichigo-black transition-colors disabled:opacity-50"
          >
            Submit Request
          </button>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useOrdersStore, ORDER_STATUS } from '../stores/orders'
import { useCurrencyStore } from '@/stores/currency'
import { useToast } from '@/composables/useToast'
import moment from 'moment'

import LoadingSpinner from '@/components/LoadingSpinner.vue'

const authStore = useAuthStore()
const ordersStore = useOrdersStore()
const currencyStore = useCurrencyStore()
const toast = useToast()

const refundModalOpen = ref(false)
const refundReason = ref('')
const selectedOrder = ref(null)

const formatDate = (timestamp) => {
  if (!timestamp) return 'N/A'
  return moment(timestamp.toDate ? timestamp.toDate() : timestamp).format('MMMM D, YYYY')
}

const getStatusClass = (status) => {
  switch (status) {
    case ORDER_STATUS.PENDING:
      return 'bg-yellow-500/20 text-yellow-500'
    case ORDER_STATUS.PROCESSING:
      return 'bg-blue-500/20 text-blue-500'
    case ORDER_STATUS.SHIPPED:
      return 'bg-purple-500/20 text-purple-500'
    case ORDER_STATUS.DELIVERED:
      return 'bg-green-500/20 text-green-500'
    case ORDER_STATUS.CANCELLED:
      return 'bg-red-500/20 text-red-500'
    case ORDER_STATUS.REFUND_REQUESTED:
      return 'bg-orange-500/20 text-orange-500'
    case ORDER_STATUS.REFUNDED:
      return 'bg-gray-500/20 text-gray-500'
    default:
      return 'bg-white/10 text-white/60'
  }
}

const requestRefund = (order) => {
  selectedOrder.value = order
  refundReason.value = ''
  refundModalOpen.value = true
}

const submitRefund = async () => {
  if (!refundReason.value) return
  
  const result = await ordersStore.requestOrderRefund(selectedOrder.value.id, refundReason.value)
  
  if (result.success) {
    toast.success('Refund request submitted')
    refundModalOpen.value = false
  } else {
    toast.error(result.error || 'Failed to submit refund request')
  }
}

const cancelOrder = async (order) => {
  if (!confirm('Are you sure you want to cancel this order?')) return
  
  const result = await ordersStore.cancelOrder(order.id)
  
  if (result.success) {
    toast.success('Order cancelled successfully')
  } else {
    toast.error(result.error || 'Failed to cancel order')
  }
}

onMounted(async () => {
  await ordersStore.fetchOrders(authStore.user?.uid, authStore.userRole)
})
</script>

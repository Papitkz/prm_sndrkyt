<template>
  <div class="min-h-screen bg-ichigo-black">
    <!-- Page Header -->
    <div class="bg-ichigo-dark py-16">
      <div class="container-custom">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 class="font-display text-4xl md:text-5xl font-bold text-white uppercase">
              Order Details
            </h1>
            <p class="text-white/60 mt-2">
              Order #{{ order?.id?.slice(-8).toUpperCase() }}
            </p>
          </div>
          <router-link 
            to="/orders"
            class="border border-white/20 text-white px-6 py-3 font-display uppercase tracking-wider text-sm hover:border-white hover:text-white transition-colors"
          >
            <v-icon icon="mdi-arrow-left" class="mr-2" />
            Back to Orders
          </router-link>
        </div>
      </div>
    </div>
    
    <!-- Order Content -->
    <div class="container-custom py-12">
      <div v-if="!order" class="text-center py-20">
        <v-icon icon="mdi-package-variant" size="64" class="text-white/20 mb-4" />
        <h2 class="font-display text-2xl text-white mb-2">Order Not Found</h2>
        <p class="text-white/60">The order you're looking for doesn't exist.</p>
      </div>
      
      <div v-else class="grid lg:grid-cols-3 gap-8">
        <!-- Main Info -->
        <div class="lg:col-span-2 space-y-8">
          <!-- Status -->
          <div class="bg-ichigo-dark border border-white/10 p-8">
            <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <p class="text-white/60 text-sm">Order Status</p>
                <span 
                  class="inline-block mt-2 px-4 py-2 font-display uppercase tracking-wider"
                  :class="getStatusClass(order.status)"
                >
                  {{ order.status }}
                </span>
              </div>
              <div class="text-right">
                <p class="text-white/60 text-sm">Order Date</p>
                <p class="text-white">{{ formatDate(order.createdAt) }}</p>
              </div>
            </div>
            
            <!-- Timeline -->
            <div class="relative">
              <div class="absolute left-4 top-0 bottom-0 w-0.5 bg-white/10" />
              <div class="space-y-6">
                <div
                  v-for="(step, index) in timelineSteps"
                  :key="step.status"
                  class="relative flex items-center gap-4"
                  :class="{ 'opacity-40': !step.completed }"
                >
                  <div 
                    class="w-8 h-8 flex items-center justify-center z-10"
                    :class="step.completed ? 'bg-ichigo-accent' : 'bg-ichigo-dark border border-white/20'"
                  >
                    <v-icon 
                      :icon="step.completed ? 'mdi-check' : 'mdi-circle-outline'" 
                      size="16"
                      class="text-white"
                    />
                  </div>
                  <div>
                    <p class="text-white font-medium">{{ step.label }}</p>
                    <p v-if="step.date" class="text-white/60 text-sm">{{ step.date }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Items -->
          <div class="bg-ichigo-dark border border-white/10 p-8">
            <h2 class="font-display text-xl text-white uppercase mb-6">Order Items</h2>
            
            <div class="space-y-6">
              <div
                v-for="(item, index) in order.items"
                :key="index"
                class="flex gap-6 pb-6 border-b border-white/10 last:border-0 last:pb-0"
              >
                <img
                  :src="item.image"
                  class="w-24 h-24 object-cover"
                  :alt="item.name"
                />
                <div class="flex-1">
                  <h4 class="text-white font-medium text-lg">{{ item.name }}</h4>
                  <p v-if="item.size" class="text-white/60">Size: {{ item.size }}</p>
                  <p class="text-white/60">Quantity: {{ item.quantity }}</p>
                </div>
                <div class="text-right">
                  <p class="text-ichigo-accent font-display text-lg">
                    {{ currencyStore.formatPrice(item.price * item.quantity) }}
                  </p>
                  <p class="text-white/40 text-sm">
                    {{ currencyStore.formatPrice(item.price) }} each
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Shipping Address -->
          <div class="bg-ichigo-dark border border-white/10 p-8">
            <h2 class="font-display text-xl text-white uppercase mb-6">Shipping Address</h2>
            <div class="text-white/70">
              <p class="text-white font-medium">{{ order.buyerName }}</p>
              <p>{{ order.shippingAddress?.address }}</p>
              <p v-if="order.shippingAddress?.apartment">{{ order.shippingAddress.apartment }}</p>
              <p>
                {{ order.shippingAddress?.city }}, 
                {{ order.shippingAddress?.state }} 
                {{ order.shippingAddress?.zipCode }}
              </p>
              <p>{{ getCountryName(order.shippingAddress?.country) }}</p>
            </div>
          </div>
        </div>
        
        <!-- Sidebar -->
        <div class="lg:col-span-1">
          <div class="bg-ichigo-dark border border-white/10 p-6 sticky top-24">
            <h2 class="font-display text-xl text-white uppercase mb-6">Order Summary</h2>
            
            <div class="space-y-3 mb-6">
              <div class="flex justify-between text-white/60">
                <span>Subtotal</span>
                <span>{{ currencyStore.formatPrice(order.subtotal) }}</span>
              </div>
              <div class="flex justify-between text-white/60">
                <span>Shipping</span>
                <span>{{ order.shippingCost === 0 ? 'FREE' : currencyStore.formatPrice(order.shippingCost) }}</span>
              </div>
              <div class="flex justify-between text-white/60">
                <span>Tax</span>
                <span>{{ currencyStore.formatPrice(order.tax) }}</span>
              </div>
            </div>
            
            <div class="border-t border-white/10 pt-4">
              <div class="flex justify-between text-white">
                <span class="font-display uppercase">Total</span>
                <span class="font-display text-xl text-ichigo-accent">{{ currencyStore.formatPrice(order.total) }}</span>
              </div>
            </div>
            
            <!-- Actions -->
            <div class="space-y-3 mt-6">
              <button
                v-if="order.status === 'delivered' && !order.refundRequested"
                @click="requestRefund"
                class="w-full border border-white/20 text-white py-3 font-display uppercase tracking-wider text-sm hover:border-ichigo-accent hover:text-ichigo-accent transition-colors"
              >
                Request Refund
              </button>
              <button
                v-if="order.trackingNumber"
                class="w-full bg-ichigo-accent text-white py-3 font-display uppercase tracking-wider text-sm hover:bg-black hover:text-ichigo-black transition-colors"
              >
                Track Order
              </button>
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
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useOrdersStore, ORDER_STATUS } from '@/stores/orders'
import { useCurrencyStore } from '@/stores/currency'
import { useToast } from '@/composables/useToast'
import moment from 'moment'

const route = useRoute()
const ordersStore = useOrdersStore()
const currencyStore = useCurrencyStore()
const toast = useToast()

const refundModalOpen = ref(false)
const refundReason = ref('')

const order = computed(() => ordersStore.getOrderById(route.params.id))

const formatDate = (timestamp) => {
  if (!timestamp) return 'N/A'
  return moment(timestamp.toDate ? timestamp.toDate() : timestamp).format('MMMM D, YYYY [at] h:mm A')
}

const getStatusClass = (status) => {
  const classes = {
    [ORDER_STATUS.PENDING]: 'bg-yellow-500/20 text-yellow-500',
    [ORDER_STATUS.PROCESSING]: 'bg-blue-500/20 text-blue-500',
    [ORDER_STATUS.SHIPPED]: 'bg-purple-500/20 text-purple-500',
    [ORDER_STATUS.DELIVERED]: 'bg-green-500/20 text-green-500',
    [ORDER_STATUS.CANCELLED]: 'bg-red-500/20 text-red-500',
    [ORDER_STATUS.REFUND_REQUESTED]: 'bg-orange-500/20 text-orange-500',
    [ORDER_STATUS.REFUNDED]: 'bg-gray-500/20 text-gray-500'
  }
  return classes[status] || 'bg-white/10 text-white/60'
}

const timelineSteps = computed(() => [
  { status: ORDER_STATUS.PENDING, label: 'Order Placed', completed: true, date: formatDate(order.value?.createdAt) },
  { status: ORDER_STATUS.PROCESSING, label: 'Processing', completed: ['processing', 'shipped', 'delivered'].includes(order.value?.status), date: order.value?.processedAt ? formatDate(order.value.processedAt) : null },
  { status: ORDER_STATUS.SHIPPED, label: 'Shipped', completed: ['shipped', 'delivered'].includes(order.value?.status), date: order.value?.shippedAt ? formatDate(order.value.shippedAt) : null },
  { status: ORDER_STATUS.DELIVERED, label: 'Delivered', completed: order.value?.status === 'delivered', date: order.value?.deliveredAt ? formatDate(order.value.deliveredAt) : null }
])

const countryNames = {
  US: 'United States',
  CA: 'Canada',
  GB: 'United Kingdom',
  AU: 'Australia',
  PH: 'Philippines',
  JP: 'Japan',
  KR: 'South Korea'
}

const getCountryName = (code) => countryNames[code] || code

const requestRefund = () => {
  refundReason.value = ''
  refundModalOpen.value = true
}

const submitRefund = async () => {
  if (!refundReason.value) return
  
  const result = await ordersStore.requestOrderRefund(order.value.id, refundReason.value)
  
  if (result.success) {
    toast.success('Refund request submitted')
    refundModalOpen.value = false
  } else {
    toast.error(result.error || 'Failed to submit refund request')
  }
}

onMounted(async () => {
  if (!order.value) {
    await ordersStore.fetchOrders()
  }
})
</script>

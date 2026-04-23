<template>
  <div class="min-h-screen bg-ichigo-black">
    <!-- Page Header -->
    <div class="bg-ichigo-dark py-16">
      <div class="container-custom">
        <h1 class="font-display text-4xl md:text-5xl font-bold text-white uppercase">
          Customer Service
        </h1>
        <p class="text-white/60 mt-2">
          Handle refund requests and customer inquiries
        </p>
      </div>
    </div>
    
    <!-- Dashboard Content -->
    <div class="container-custom py-12">
      <!-- Stats -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <div class="bg-ichigo-dark border border-white/10 p-6">
          <p class="text-white/60 text-sm mb-2">Pending Refunds</p>
          <p class="text-ichigo-gold font-display text-3xl">{{ pendingRefunds.length }}</p>
        </div>
        <div class="bg-ichigo-dark border border-white/10 p-6">
          <p class="text-white/60 text-sm mb-2">Approved Today</p>
          <p class="text-green-500 font-display text-3xl">{{ approvedToday }}</p>
        </div>
        <div class="bg-ichigo-dark border border-white/10 p-6">
          <p class="text-white/60 text-sm mb-2">Total Refunds</p>
          <p class="text-white font-display text-3xl">{{ totalRefunds }}</p>
        </div>
        <div class="bg-ichigo-dark border border-white/10 p-6">
          <p class="text-white/60 text-sm mb-2">Refund Amount</p>
          <p class="text-ichigo-accent font-display text-3xl">{{ currencyStore.formatPrice(refundAmount) }}</p>
        </div>
      </div>
      
      <!-- Refund Requests -->
      <div class="space-y-6">
        <h2 class="font-display text-xl text-white uppercase">Refund Requests</h2>
        
        <div v-if="pendingRefunds.length === 0" class="text-center py-12 bg-ichigo-dark border border-white/10">
          <v-icon icon="mdi-check-circle" size="48" class="text-green-500 mb-4" />
          <p class="text-white">No pending refund requests</p>
        </div>
        
        <div v-else class="space-y-4">
          <div
            v-for="order in pendingRefunds"
            :key="order.id"
            class="bg-ichigo-dark border border-white/10 p-6"
          >
            <div class="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <p class="text-white/60 text-sm">Order #{{ order.id.slice(-8).toUpperCase() }}</p>
                <p class="text-white text-lg">{{ order.buyerName }}</p>
                <p class="text-white/60">{{ order.buyerEmail }}</p>
              </div>
              <div class="text-right">
                <p class="text-ichigo-accent font-display text-2xl">{{ currencyStore.formatPrice(order.total) }}</p>
                <p class="text-white/60 text-sm">{{ formatDate(order.createdAt) }}</p>
              </div>
            </div>
            
            <!-- Order Items -->
            <div class="bg-ichigo-black p-4 mb-4">
              <p class="text-white/60 text-sm mb-2">Items:</p>
              <div class="space-y-2">
                <div
                  v-for="(item, index) in order.items"
                  :key="index"
                  class="flex items-center gap-3"
                >
                  <img :src="item.image" class="w-10 h-10 object-cover" />
                  <span class="text-white text-sm">{{ item.name }} x{{ item.quantity }}</span>
                  <span class="text-ichigo-accent ml-auto">{{ currencyStore.formatPrice(item.price * item.quantity) }}</span>
                </div>
              </div>
            </div>
            
            <!-- Refund Reason -->
            <div class="bg-ichigo-black p-4 mb-6">
              <p class="text-white/60 text-sm mb-1">Refund Reason:</p>
              <p class="text-white">{{ order.refundReason }}</p>
              <p class="text-white/60 text-sm mt-2">
                Requested: {{ formatDate(order.refundRequestedAt) }}
              </p>
            </div>
            
            <!-- Actions -->
            <div class="flex gap-3">
              <button
                @click="approveRefund(order)"
                class="bg-green-500 text-white px-6 py-3 font-display uppercase tracking-wider hover:bg-green-600 transition-colors"
              >
                <v-icon icon="mdi-check" class="mr-2" />
                Approve Refund
              </button>
              <button
                @click="rejectRefund(order)"
                class="bg-red-500 text-white px-6 py-3 font-display uppercase tracking-wider hover:bg-red-600 transition-colors"
              >
                <v-icon icon="mdi-close" class="mr-2" />
                Reject
              </button>
              <button
                @click="contactCustomer(order)"
                class="border border-white/20 text-white px-6 py-3 font-display uppercase tracking-wider hover:border-white transition-colors ml-auto"
              >
                <v-icon icon="mdi-email" class="mr-2" />
                Contact Customer
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Recent Refunds -->
      <div class="mt-12">
        <h2 class="font-display text-xl text-white uppercase mb-6">Recent Refunds</h2>
        
        <div class="bg-ichigo-dark border border-white/10 overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-white/10">
                <th class="text-left text-white/60 p-4">Order #</th>
                <th class="text-left text-white/60 p-4">Customer</th>
                <th class="text-left text-white/60 p-4">Amount</th>
                <th class="text-left text-white/60 p-4">Status</th>
                <th class="text-left text-white/60 p-4">Date</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="refund in recentRefunds"
                :key="refund.id"
                class="border-b border-white/10 last:border-0"
              >
                <td class="p-4 text-white">#{{ refund.id.slice(-8).toUpperCase() }}</td>
                <td class="p-4 text-white/60">{{ refund.buyerName }}</td>
                <td class="p-4 text-ichigo-accent">{{ currencyStore.formatPrice(refund.total) }}</td>
                <td class="p-4">
                  <span 
                    class="px-2 py-1 text-xs font-display uppercase"
                    :class="refund.status === 'refunded' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'"
                  >
                    {{ refund.status }}
                  </span>
                </td>
                <td class="p-4 text-white/60">{{ formatDate(refund.refundedAt || refund.refundRequestedAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useOrdersStore, ORDER_STATUS } from '@/stores/orders'
import { useCurrencyStore } from '@/stores/currency'
import { useToast } from '@/composables/useToast'
import moment from 'moment'

const ordersStore = useOrdersStore()
const currencyStore = useCurrencyStore()
const toast = useToast()

const formatDate = (timestamp) => {
  if (!timestamp) return 'N/A'
  return moment(timestamp.toDate ? timestamp.toDate() : timestamp).format('MMM D, YYYY')
}

const pendingRefunds = computed(() => ordersStore.refundRequests)

const recentRefunds = computed(() => {
  return [...ordersStore.refundedOrders, ...ordersStore.refundRequests]
    .sort((a, b) => new Date(b.refundRequestedAt || b.refundedAt) - new Date(a.refundRequestedAt || a.refundedAt))
    .slice(0, 10)
})

const approvedToday = computed(() => {
  const today = moment().startOf('day')
  return ordersStore.refundedOrders.filter(o => 
    moment(o.refundedAt?.toDate ? o.refundedAt.toDate() : o.refundedAt).isSameOrAfter(today)
  ).length
})

const totalRefunds = computed(() => ordersStore.refundedOrders.length)

const refundAmount = computed(() => {
  return ordersStore.refundedOrders.reduce((total, order) => total + (order.total || 0), 0)
})

const approveRefund = async (order) => {
  const result = await ordersStore.approveRefund(order.id)
  if (result.success) {
    toast.success('Refund approved successfully')
  } else {
    toast.error(result.error || 'Failed to approve refund')
  }
}

const rejectRefund = async (order) => {
  const result = await ordersStore.updateStatus(order.id, ORDER_STATUS.DELIVERED)
  if (result.success) {
    toast.success('Refund request rejected')
  } else {
    toast.error(result.error || 'Failed to reject refund')
  }
}

const contactCustomer = (order) => {
  window.location.href = `mailto:${order.buyerEmail}?subject=Re: Order #${order.id.slice(-8).toUpperCase()}`
}

onMounted(async () => {
  await ordersStore.fetchOrders()
})
</script>

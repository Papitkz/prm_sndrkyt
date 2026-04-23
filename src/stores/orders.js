import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  // Existing functions
  createOrderWithStock,
  updateOrderStatus,
  requestRefund,
  getOrders,
  getOrderById,
  updateOrder,
  cancelOrderWithStockRestore,
  approveRefundWithStockRestore,
  createGcashPayment,
  checkPaymentStatus,
  clearCart,
  ORDER_STATUS,
  PAYMENT_METHODS,
  getAvailableStock,
  confirmStockDeduction,
  releaseReservedStock,
  auth
} from '@/firebase/config'

// Re-export constants so components can import from store
export { ORDER_STATUS, PAYMENT_METHODS }

export const useOrdersStore = defineStore('orders', () => {
  // ==========================================
  // STATE
  // ==========================================
  const orders = ref([])
  const currentOrder = ref(null)
  const loading = ref(false)
  const error = ref(null)
  const paymentProcessing = ref(false) // NEW: Track payment processing state

  // ==========================================
  // GETTERS
  // ==========================================
  const pendingOrders = computed(() => {
    return orders.value.filter(o => o.status === ORDER_STATUS.PENDING)
  })

  const processingOrders = computed(() => {
    return orders.value.filter(o => o.status === ORDER_STATUS.PROCESSING)
  })

  const shippedOrders = computed(() => {
    return orders.value.filter(o => o.status === ORDER_STATUS.SHIPPED)
  })

  const deliveredOrders = computed(() => {
    return orders.value.filter(o => o.status === ORDER_STATUS.DELIVERED)
  })

  const refundRequests = computed(() => {
    return orders.value.filter(o => o.status === ORDER_STATUS.REFUND_REQUESTED)
  })

  const refundedOrders = computed(() => {
    return orders.value.filter(o => o.status === ORDER_STATUS.REFUNDED)
  })

  // NEW: Pending payment orders (GCash waiting for payment)
  const pendingPaymentOrders = computed(() => {
    return orders.value.filter(o => o.status === ORDER_STATUS.PENDING_PAYMENT)
  })

  // NEW: Failed payment orders
  const failedPaymentOrders = computed(() => {
    return orders.value.filter(o => o.status === ORDER_STATUS.PAYMENT_FAILED)
  })

  const getOrdersByStatus = computed(() => (status) => {
    return orders.value.filter(o => o.status === status)
  })

  const totalRevenue = computed(() => {
    return orders.value
      .filter(o => 
        o.status !== ORDER_STATUS.CANCELLED && 
        o.status !== ORDER_STATUS.REFUNDED && 
        o.status !== ORDER_STATUS.PENDING_PAYMENT &&
        o.status !== ORDER_STATUS.PAYMENT_FAILED
      )
      .reduce((total, order) => total + (order.total || 0), 0)
  })

  // NEW: Total pending payment amount (at risk)
  const atRiskRevenue = computed(() => {
    return orders.value
      .filter(o => o.status === ORDER_STATUS.PENDING_PAYMENT)
      .reduce((total, order) => total + (order.total || 0), 0)
  })

  // ==========================================
  // ACTIONS
  // ==========================================

  /**
   * Fetch orders with optional filtering
   */
  const fetchOrders = async (userId = null, role = null) => {
    loading.value = true
    error.value = null
    
    const result = await getOrders(userId, role)
    
    if (result.success) {
      orders.value = result.orders
    } else {
      error.value = result.error
    }
    
    loading.value = false
    return result
  }

  /**
   * NEW: Fetch single order by ID (for checkout success page)
   */
  const fetchOrderById = async (orderId) => {
    loading.value = true
    error.value = null
    
    const result = await getOrderById(orderId)
    
    if (result.success) {
      currentOrder.value = result.order
    } else {
      error.value = result.error
    }
    
    loading.value = false
    return result
  }

  /**
   * Place order with automatic stock deduction
   * UPDATED: Supports all payment methods including GCash
   */
  const placeOrder = async (orderData) => {
    loading.value = true
    error.value = null
    
    try {
      // Use stock-aware function
      const result = await createOrderWithStock(orderData)
      
      if (result.success) {
        // Add to local orders list with proper status
        const newOrder = {
          id: result.orderId,
          ...orderData,
          status: orderData.status || ORDER_STATUS.PENDING,
          createdAt: new Date()
        }
        
        orders.value.unshift(newOrder)
        currentOrder.value = newOrder
      }
      
      loading.value = false
      return result
    } catch (err) {
      error.value = err.message
      loading.value = false
      return { success: false, error: err.message }
    }
  }

  /**
   * NEW: Update order with any fields (for payment info, etc.)
   */
  const updateOrderData = async (orderId, updates) => {
    loading.value = true
    error.value = null
    
    try {
      const result = await updateOrder(orderId, updates)
      
      if (result.success) {
        // Update local state
        const orderIndex = orders.value.findIndex(o => o.id === orderId)
        if (orderIndex > -1) {
          orders.value[orderIndex] = {
            ...orders.value[orderIndex],
            ...updates,
            updatedAt: new Date()
          }
        }
        
        // Update current order if it's the same
        if (currentOrder.value?.id === orderId) {
          currentOrder.value = {
            ...currentOrder.value,
            ...updates,
            updatedAt: new Date()
          }
        }
      }
      
      loading.value = false
      return result
    } catch (err) {
      error.value = err.message
      loading.value = false
      return { success: false, error: err.message }
    }
  }

  /**
   * Update order status
   */
  const updateStatus = async (orderId, status, additionalData = {}) => {
    loading.value = true
    error.value = null
    
    const result = await updateOrderStatus(orderId, status, additionalData)
    
    if (result.success) {
      const orderIndex = orders.value.findIndex(o => o.id === orderId)
      if (orderIndex > -1) {
        orders.value[orderIndex] = {
          ...orders.value[orderIndex],
          status,
          ...additionalData
        }
      }
      
      if (currentOrder.value?.id === orderId) {
        currentOrder.value = {
          ...currentOrder.value,
          status,
          ...additionalData
        }
      }
    } else {
      error.value = result.error
    }
    
    loading.value = false
    return result
  }

  /**
   * Request refund
   */
  const requestOrderRefund = async (orderId, reason) => {
    loading.value = true
    error.value = null
    
    const result = await requestRefund(orderId, reason)
    
    if (result.success) {
      const orderIndex = orders.value.findIndex(o => o.id === orderId)
      if (orderIndex > -1) {
        orders.value[orderIndex].status = ORDER_STATUS.REFUND_REQUESTED
        orders.value[orderIndex].refundReason = reason
        orders.value[orderIndex].refundRequestedAt = new Date()
      }
      
      if (currentOrder.value?.id === orderId) {
        currentOrder.value.status = ORDER_STATUS.REFUND_REQUESTED
        currentOrder.value.refundReason = reason
        currentOrder.value.refundRequestedAt = new Date()
      }
    } else {
      error.value = result.error
    }
    
    loading.value = false
    return result
  }

  /**
   * Approve refund with stock restoration
   */
  const approveRefund = async (orderId) => {
    loading.value = true
    error.value = null
    
    // Find order to get items
    const order = orders.value.find(o => o.id === orderId)
    if (!order) {
      loading.value = false
      return { success: false, error: 'Order not found' }
    }
    
    const result = await approveRefundWithStockRestore(orderId, order.items || [])
    
    if (result.success) {
      const orderIndex = orders.value.findIndex(o => o.id === orderId)
      if (orderIndex > -1) {
        orders.value[orderIndex].status = ORDER_STATUS.REFUNDED
        orders.value[orderIndex].refundedAt = new Date()
      }
      
      if (currentOrder.value?.id === orderId) {
        currentOrder.value.status = ORDER_STATUS.REFUNDED
        currentOrder.value.refundedAt = new Date()
      }
    } else {
      error.value = result.error
    }
    
    loading.value = false
    return result
  }

  /**
   * Cancel order with stock restoration
   */
  const cancelOrder = async (orderId) => {
    loading.value = true
    error.value = null
    
    // Find order to get items
    const order = orders.value.find(o => o.id === orderId)
    if (!order) {
      loading.value = false
      return { success: false, error: 'Order not found' }
    }
    
    const result = await cancelOrderWithStockRestore(orderId, order.items || [])
    
    if (result.success) {
      const orderIndex = orders.value.findIndex(o => o.id === orderId)
      if (orderIndex > -1) {
        orders.value[orderIndex].status = ORDER_STATUS.CANCELLED
        orders.value[orderIndex].cancelledAt = new Date()
      }
      
      if (currentOrder.value?.id === orderId) {
        currentOrder.value.status = ORDER_STATUS.CANCELLED
        currentOrder.value.cancelledAt = new Date()
      }
    } else {
      error.value = result.error
    }
    
    loading.value = false
    return result
  }

  /**
   * Ship order
   */
  const shipOrder = async (orderId, trackingNumber) => {
    return await updateStatus(orderId, ORDER_STATUS.SHIPPED, {
      trackingNumber,
      shippedAt: new Date()
    })
  }

  /**
   * Mark order as delivered
   */
  const deliverOrder = async (orderId) => {
    return await updateStatus(orderId, ORDER_STATUS.DELIVERED, {
      deliveredAt: new Date()
    })
  }

  /**
   * Process order (start fulfillment)
   */
  const processOrder = async (orderId) => {
    return await updateStatus(orderId, ORDER_STATUS.PROCESSING, {
      processedAt: new Date()
    })
  }

  /**
   * Get order from local state by ID
   */
  const getOrderByIdLocal = (orderId) => {
    return orders.value.find(o => o.id === orderId)
  }

  /**
   * Set current order
   */
  const setCurrentOrder = (order) => {
    currentOrder.value = order
  }

  /**
   * Clear current order
   */
  const clearCurrentOrder = () => {
    currentOrder.value = null
  }

  // ==========================================
  // GCASH PAYMENT ACTIONS (NEW)
  // ==========================================

  /**
   * NEW: Initialize GCash payment
   * Creates order with pending_payment status and gets GCash checkout URL
   */
const initiateGcashPayment = async (orderData, amountInPHP) => {
  paymentProcessing.value = true
  error.value = null
  
  try {
    // DEBUG: Log what we're checking
    console.log('=== STOCK CHECK DEBUG ===')
    console.log('Items to check:', orderData.items)
    
    // Step 1: Check available stock FIRST (before creating order)
    for (const item of orderData.items) {
      console.log(`Checking: ${item.name}, ID: ${item.productId}, size: ${item.size}, qty: ${item.quantity}`)
      
      // FIXED: Handle null/undefined size properly
      const sizeToCheck = item.size && item.size !== 'null' ? item.size : null
      
      const stockCheck = await getAvailableStock(item.productId, sizeToCheck)
      
      console.log('Stock check result:', stockCheck)
      
      if (!stockCheck.success) {
        throw new Error(`Cannot check stock for "${item.name}": ${stockCheck.error}`)
      }
      
      if (stockCheck.availableStock < item.quantity) {
        throw new Error(`"${item.name}" is out of stock. Available: ${stockCheck.availableStock}, Requested: ${item.quantity}`)
      }
    }
    console.log('=== All items in stock ===')
    
    // Step 2: Create order with RESERVED stock (reserveOnly: true)
   const orderPayload = {
  ...orderData,
  paymentMethod: PAYMENT_METHODS.GCASH,
  status: ORDER_STATUS.PENDING_PAYMENT,
  currency: 'PHP',
  total: amountInPHP,
  createdAt: new Date(),  // MUST be present for rules
  updatedAt: new Date()
}
    
    // IMPORTANT: Pass reserveOnly: true to reserve stock instead of deducting
    const orderResult = await createOrderWithStock(orderPayload, { 
      reserveOnly: true, 
      reservationExpiryMinutes: 30 
    })
    
    if (!orderResult.success) {
      throw new Error(orderResult.error || 'Failed to create order')
    }
    
    const orderId = orderResult.orderId
    
    // Step 3: Create GCash payment
    const amountInCentavos = Math.round(amountInPHP * 100)
    
    const paymentResult = await createGcashPayment(
      orderId,
      amountInCentavos,
      `Luxxy Order #${orderId}`,
      {
        buyer_email: orderData.buyerEmail,
        buyer_name: orderData.buyerName,
        buyer_phone: orderData.buyerPhone
      }
    )
    
    if (!paymentResult.success) {
      // IMPORTANT: Release reserved stock if payment creation fails
      await releaseReservedStock(orderId, orderData.items)
      throw new Error(paymentResult.error || 'Failed to initialize GCash payment')
    }
    
    // Step 4: Save payment info to order
    await updateOrderData(orderId, {
      paymentSourceId: paymentResult.sourceId,
      paymentCheckoutUrl: paymentResult.checkoutUrl
    })
    
    // Add to local orders list
    const newOrder = {
      id: orderId,
      ...orderPayload,
      paymentSourceId: paymentResult.sourceId,
      paymentCheckoutUrl: paymentResult.checkoutUrl,
      createdAt: new Date()
    }
    orders.value.unshift(newOrder)
    currentOrder.value = newOrder
    
    paymentProcessing.value = false
    
    return {
      success: true,
      orderId: orderId,
      checkoutUrl: paymentResult.checkoutUrl,
      sourceId: paymentResult.sourceId
    }
    
  } catch (err) {
    error.value = err.message
    paymentProcessing.value = false
    return { success: false, error: err.message }
  }
}


  /**
   * NEW: Verify GCash payment status after redirect
   * Call this on checkout success page
   */
  const verifyGcashPayment = async (orderId) => {
  loading.value = true
  error.value = null
  
  try {
    // Check payment status via Firebase Function
    const result = await checkPaymentStatus(orderId)
    
    if (!result.success) {
      throw new Error(result.error)
    }
    
    const order = getOrderByIdLocal(orderId) || currentOrder.value
    
    // If payment is successful, confirm stock deduction
    if (result.status === 'PAID' || result.paymentStatus === 'PAID') {
      if (order && order.stockReserved) {
        // Convert reservation to permanent deduction
        const confirmResult = await confirmStockDeduction(orderId, order.items)
        if (!confirmResult.success) {
          console.error('Failed to confirm stock deduction:', confirmResult.error)
          // Don't throw - payment succeeded, stock issue can be fixed manually
        }
      }
      
      // Update order status to processing
      await updateStatus(orderId, ORDER_STATUS.PROCESSING, {
        paidAt: new Date(),
        paymentStatus: 'PAID'
      })
    } else if (result.status === 'FAILED' || result.status === 'EXPIRED' || result.status === 'CANCELLED') {
      // Release reserved stock on failure
      if (order && order.items && order.stockReserved) {
        await releaseReservedStock(orderId, order.items)
      }
    }
    
    // Refresh order data
    await fetchOrderById(orderId)
    
    loading.value = false
    
    return {
      success: true,
      status: result.status,
      paymentStatus: result.paymentStatus,
      isPaid: result.status === 'PAID' || result.paymentStatus === 'PAID'
    }
    
  } catch (err) {
    error.value = err.message
    loading.value = false
    return { success: false, error: err.message }
  }
}

  /**
   * NEW: Retry failed GCash payment
   */
const retryGcashPayment = async (orderId, amountInPHP) => {
  paymentProcessing.value = true
  error.value = null
  
  try {
    const order = getOrderByIdLocal(orderId)
    if (!order) {
      throw new Error('Order not found')
    }
    
    // Check if stock reservation expired
    if (order.stockReservationExpiresAt && new Date(order.stockReservationExpiresAt) < new Date()) {
      // Release old reservation first
      await releaseReservedStock(orderId, order.items)
      
      // Check stock availability again
      for (const item of order.items) {
        const stockCheck = await getAvailableStock(item.productId, item.size)
        if (!stockCheck.success || stockCheck.availableStock < item.quantity) {
          throw new Error(`"${item.name}" is now out of stock. Cannot retry.`)
        }
      }
      
      // Create new reservation
      const reserveResult = await createOrderWithStock({
        ...order,
        status: ORDER_STATUS.PENDING_PAYMENT
      }, { reserveOnly: true, reservationExpiryMinutes: 30 })
      
      if (!reserveResult.success) {
        throw new Error('Failed to reserve stock for retry')
      }
    }
    
    const amountInCentavos = Math.round(amountInPHP * 100)
    
    const paymentResult = await createGcashPayment(
      orderId,
      amountInCentavos,
      `Luxxy Order #${orderId} (Retry)`
    )
    
    if (!paymentResult.success) {
      throw new Error(paymentResult.error)
    }
    
    // Update order with new payment source
    await updateOrderData(orderId, {
      status: ORDER_STATUS.PENDING_PAYMENT,
      paymentSourceId: paymentResult.sourceId,
      paymentCheckoutUrl: paymentResult.checkoutUrl,
      paymentError: null,
      retriedAt: new Date(),
      stockReservationExpiresAt: new Date(Date.now() + 30 * 60000)
    })
    
    paymentProcessing.value = false
    
    return {
      success: true,
      checkoutUrl: paymentResult.checkoutUrl
    }
    
  } catch (err) {
    error.value = err.message
    paymentProcessing.value = false
    return { success: false, error: err.message }
  }
}


  /**
   * NEW: Handle payment timeout/cancellation
   * Call this when user cancels or payment expires
   */
const cancelPendingPayment = async (orderId) => {
  loading.value = true
  
  try {
    const order = getOrderByIdLocal(orderId)
    
    // Release reserved stock if order has reserved stock
    if (order && order.items && order.stockReserved) {
      await releaseReservedStock(orderId, order.items)
    } else {
      // Just update order status if no stock to release
      await updateStatus(orderId, ORDER_STATUS.CANCELLED, {
        cancellationReason: 'Payment cancelled by user',
        cancelledAt: new Date()
      })
    }
    
    loading.value = false
    return { success: true }
    
  } catch (err) {
    error.value = err.message
    loading.value = false
    return { success: false, error: err.message }
  }
}

  // ==========================================
  // UTILITY ACTIONS
  // ==========================================

  /**
   * Clear all errors
   */
  const clearError = () => {
    error.value = null
  }

  /**
   * Reset store state
   */
  const resetStore = () => {
    orders.value = []
    currentOrder.value = null
    loading.value = false
    error.value = null
    paymentProcessing.value = false
  }

  // ==========================================
  // RETURN STORE INTERFACE
  // ==========================================
  return {
    // State
    orders,
    currentOrder,
    loading,
    error,
    paymentProcessing,
    
    // Getters
    pendingOrders,
    processingOrders,
    shippedOrders,
    deliveredOrders,
    refundRequests,
    refundedOrders,
    pendingPaymentOrders,      // NEW
    failedPaymentOrders,       // NEW
    getOrdersByStatus,
    totalRevenue,
    atRiskRevenue,             // NEW
    
    // Actions
    fetchOrders,
    fetchOrderById,            // NEW
    placeOrder,
    updateOrderData,           // NEW (renamed from updateOrder)
    updateStatus,
    requestOrderRefund,
    approveRefund,
    cancelOrder,
    shipOrder,
    deliverOrder,
    processOrder,
    getOrderById: getOrderByIdLocal,
    setCurrentOrder,
    clearCurrentOrder,
    
    // GCash Payment Actions (NEW)
    initiateGcashPayment,
    verifyGcashPayment,
    retryGcashPayment,
    cancelPendingPayment,
    
    // Utility Actions
    clearError,
    resetStore
  }
})
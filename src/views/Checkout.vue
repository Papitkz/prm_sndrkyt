<template>
  <div class="min-h-screen bg-ichigo-black">
    <!-- Page Header -->
    <div class="bg-ichigo-dark py-16">
      <div class="container-custom">
        <h1 class="font-display text-4xl md:text-5xl font-bold text-white uppercase">
          Checkout
        </h1>
        <p class="text-white/60 mt-2">
          Complete your purchase
        </p>
      </div>
    </div>
    
    <!-- Checkout Content -->
    <div class="container-custom py-12">
      <div class="grid lg:grid-cols-3 gap-8">
        <!-- Main Form -->
        <div class="lg:col-span-2 space-y-8">
          <!-- Contact Information -->
          <div class="bg-ichigo-dark border border-white/10 p-8">
            <h2 class="font-display text-xl text-white uppercase mb-6 flex items-center">
              <span class="w-8 h-8 bg-ichigo-accent text-white flex items-center justify-center mr-3 text-sm">1</span>
              Contact Information
            </h2>
            
            <div class="grid md:grid-cols-2 gap-6">
              <div>
                <label class="text-white/60 text-sm mb-2 block">Email *</label>
                <input
                  v-model="checkoutForm.email"
                  type="email"
                  class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label class="text-white/60 text-sm mb-2 block">Phone *</label>
                <input
                  v-model="checkoutForm.phone"
                  type="tel"
                  class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                  placeholder="+63 912 345 6789"
                />
              </div>
            </div>
          </div>
          
          <!-- Shipping Address -->
          <div class="bg-ichigo-dark border border-white/10 p-8">
            <h2 class="font-display text-xl text-white uppercase mb-6 flex items-center">
              <span class="w-8 h-8 bg-ichigo-accent text-white flex items-center justify-center mr-3 text-sm">2</span>
              Shipping Address
            </h2>
            
            <div class="space-y-6">
              <div class="grid md:grid-cols-2 gap-6">
                <div>
                  <label class="text-white/60 text-sm mb-2 block">First Name *</label>
                  <input
                    v-model="checkoutForm.shipping.firstName"
                    type="text"
                    class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                  />
                </div>
                <div>
                  <label class="text-white/60 text-sm mb-2 block">Last Name *</label>
                  <input
                    v-model="checkoutForm.shipping.lastName"
                    type="text"
                    class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                  />
                </div>
              </div>
              
              <div>
                <label class="text-white/60 text-sm mb-2 block">Address *</label>
                <input
                  v-model="checkoutForm.shipping.address"
                  type="text"
                  class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                  placeholder="Street address"
                />
              </div>
              
              <div>
                <label class="text-white/60 text-sm mb-2 block">Apartment, suite, etc. (optional)</label>
                <input
                  v-model="checkoutForm.shipping.apartment"
                  type="text"
                  class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                  placeholder="Apt 123"
                />
              </div>
              
              <div class="grid md:grid-cols-3 gap-6">
                <div>
                  <label class="text-white/60 text-sm mb-2 block">City *</label>
                  <input
                    v-model="checkoutForm.shipping.city"
                    type="text"
                    class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                  />
                </div>
                <div>
                  <label class="text-white/60 text-sm mb-2 block">State/Province *</label>
                  <input
                    v-model="checkoutForm.shipping.state"
                    type="text"
                    class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                  />
                </div>
                <div>
                  <label class="text-white/60 text-sm mb-2 block">ZIP/Postal Code *</label>
                  <input
                    v-model="checkoutForm.shipping.zipCode"
                    type="text"
                    class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                  />
                </div>
              </div>
              
              <div>
                <label class="text-white/60 text-sm mb-2 block">Country *</label>
                <select
                  v-model="checkoutForm.shipping.country"
                  class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                >
                  <option value="PH">Philippines (GCash Available)</option>
                  <option value="US">United States</option>
                  <option value="CA">Canada</option>
                  <option value="GB">United Kingdom</option>
                  <option value="AU">Australia</option>
                  <option value="JP">Japan</option>
                  <option value="KR">South Korea</option>
                </select>
              </div>
            </div>
          </div>
          
          <!-- Shipping Method -->
          <div class="bg-ichigo-dark border border-white/10 p-8">
            <h2 class="font-display text-xl text-white uppercase mb-6 flex items-center">
              <span class="w-8 h-8 bg-ichigo-accent text-white flex items-center justify-center mr-3 text-sm">3</span>
              Shipping Method
            </h2>
            
            <div class="space-y-3">
              <label
                v-for="method in availableShippingMethods"
                :key="method.id"
                class="flex items-center justify-between p-4 border cursor-pointer transition-colors"
                :class="checkoutForm.shippingMethod === method.id
                  ? 'border-ichigo-accent bg-ichigo-accent/10'
                  : 'border-white/20 hover:border-white/40'"
              >
                <div class="flex items-center">
                  <input
                    v-model="checkoutForm.shippingMethod"
                    type="radio"
                    :value="method.id"
                    class="w-4 h-4 border border-white/30 bg-transparent text-ichigo-accent"
                  />
                  <div class="ml-4">
                    <p class="text-white font-medium">{{ method.name }}</p>
                    <p class="text-white/60 text-sm">{{ method.description }}</p>
                  </div>
                </div>
                <p class="text-ichigo-accent font-display">
                  {{ shippingCost === 0 ? 'FREE' : formatPrice(method.price) }}
                </p>
              </label>
            </div>
          </div>

          <!-- Payment Method -->
          <div class="bg-ichigo-dark border border-white/10 p-8">
            <h2 class="font-display text-xl text-white uppercase mb-6 flex items-center">
              <span class="w-8 h-8 bg-ichigo-accent text-white flex items-center justify-center mr-3 text-sm">4</span>
              Payment Method
            </h2>
            
            <!-- Payment Selector -->
            <div class="grid grid-cols-3 gap-4 mb-6">
              <div 
                @click="selectPaymentMethod('card')"
                class="border p-4 cursor-pointer text-center transition-colors"
                :class="paymentMethod === 'card' ? 'border-ichigo-accent bg-ichigo-accent/10' : 'border-white/20 hover:border-white/40'"
              >
                <v-icon icon="mdi-credit-card-outline" size="24" class="text-white mb-2" />
                <p class="text-white text-sm">Credit Card</p>
              </div>
              
              <div 
                @click="selectPaymentMethod('paypal')"
                class="border p-4 cursor-pointer text-center transition-colors"
                :class="paymentMethod === 'paypal' ? 'border-ichigo-accent bg-ichigo-accent/10' : 'border-white/20 hover:border-white/40'"
              >
                <v-icon icon="mdi-paypal" size="24" class="text-blue-400 mb-2" />
                <p class="text-white text-sm">PayPal</p>
              </div>
              
              <div 
                @click="selectPaymentMethod('gcash')"
                class="border p-4 cursor-pointer text-center transition-colors"
                :class="[paymentMethod === 'gcash' ? 'border-ichigo-accent bg-ichigo-accent/10' : 'border-white/20 hover:border-white/40', 
                        !isGcashAvailable ? 'opacity-50 cursor-not-allowed' : '']"
              >
                <v-icon icon="mdi-wallet-outline" size="24" class="text-blue-400 mb-2" />
                <p class="text-white text-sm">GCash</p>
                <p v-if="!isGcashAvailable" class="text-white/40 text-xs mt-1">PH only</p>
              </div>
            </div>

            <!-- Card Payment Form -->
            <div v-if="paymentMethod === 'card'" class="space-y-4">
              <div>
                <label class="text-white/60 text-sm mb-2 block">Card Number *</label>
                <input
                  v-model="checkoutForm.paymentDetails.cardNumber"
                  type="text"
                  maxlength="19"
                  @input="formatCardNumber"
                  class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                  placeholder="1234 5678 9012 3456"
                />
              </div>
              <div>
                <label class="text-white/60 text-sm mb-2 block">Name on Card *</label>
                <input
                  v-model="checkoutForm.paymentDetails.cardName"
                  type="text"
                  class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                  placeholder="JOHN DOE"
                />
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="text-white/60 text-sm mb-2 block">Expiry Date *</label>
                  <input
                    v-model="checkoutForm.paymentDetails.expiry"
                    type="text"
                    maxlength="5"
                    @input="formatExpiry"
                    class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                    placeholder="MM/YY"
                  />
                </div>
                <div>
                  <label class="text-white/60 text-sm mb-2 block">CVV *</label>
                  <input
                    v-model="checkoutForm.paymentDetails.cvv"
                    type="password"
                    maxlength="4"
                    class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                    placeholder="***"
                  />
                </div>
              </div>
            </div>

            <!-- PayPal Info -->
            <div v-if="paymentMethod === 'paypal'" class="text-center py-6 bg-ichigo-black border border-white/10">
              <v-icon icon="mdi-paypal" size="48" class="text-blue-400 mb-4" />
              <p class="text-white">You will be redirected to PayPal to complete your purchase securely.</p>
            </div>

            <!-- GCash Info -->
            <div v-if="paymentMethod === 'gcash'" class="text-center py-6 bg-ichigo-black border border-white/10">
              <div class="w-16 h-16 bg-blue-500 rounded-lg flex items-center justify-center mx-auto mb-4">
                <span class="text-white font-bold text-xl">G</span>
              </div>
              <p class="text-white font-medium mb-2">Pay with GCash</p>
              <p class="text-white/60 text-sm">You will be redirected to GCash to complete your payment.</p>
              <p class="text-ichigo-accent text-sm mt-2 font-medium">Total: {{ formatPrice(totalInPHP) }} PHP</p>
            </div>
          </div>
        </div>
        
        <!-- Order Summary -->
        <div class="lg:col-span-1">
          <div class="bg-ichigo-dark border border-white/10 p-6 sticky top-24">
            <h2 class="font-display text-xl text-white uppercase mb-6">Order Summary</h2>
            
            <!-- Items -->
            <div class="space-y-4 mb-6 max-h-64 overflow-y-auto">
              <div
                v-for="item in cartStore.items"
                :key="`${item.productId}-${item.size}`"
                class="flex gap-4"
              >
                <div class="relative">
                  <img :src="item.image" class="w-16 h-16 object-cover bg-ichigo-black" :alt="item.name" />
                  <span class="absolute -top-2 -right-2 w-5 h-5 bg-ichigo-accent text-white text-xs flex items-center justify-center">
                    {{ item.quantity }}
                  </span>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-white text-sm truncate">{{ item.name }}</p>
                  <p v-if="item.size" class="text-white/60 text-xs">Size: {{ item.size }}</p>
                </div>
                <p class="text-white text-sm">{{ formatPrice(item.price * item.quantity) }}</p>
              </div>
            </div>
            
            <!-- Summary -->
            <div class="border-t border-white/10 pt-4 space-y-3">
              <div class="flex justify-between text-white/60">
                <span>Subtotal</span>
                <span>{{ formatPrice(cartStore.subtotal) }}</span>
              </div>
              <div class="flex justify-between text-white/60">
                <span>Shipping</span>
                <span>{{ shippingCost === 0 ? 'FREE' : formatPrice(shippingCost) }}</span>
              </div>
              <div class="flex justify-between text-white/60">
                <span>Tax</span>
                <span>{{ formatPrice(cartStore.tax) }}</span>
              </div>
              
              <div v-if="paymentMethod === 'gcash'" class="flex justify-between text-blue-400 text-sm">
                <span>Converted to PHP</span>
                <span>{{ formatPrice(totalInPHP) }} PHP</span>
              </div>
            </div>
            
            <!-- Total -->
            <div class="border-t border-white/10 pt-4 mt-4">
              <div class="flex justify-between text-white">
                <span class="font-display uppercase">Total</span>
                <span class="font-display text-2xl text-ichigo-accent">{{ formatPrice(total) }}</span>
              </div>
            </div>
            
            <!-- Place Order Button -->
            <button
              @click="placeOrder"
              :disabled="placingOrder || ordersStore.paymentProcessing || !isFormValid"
              class="w-full bg-ichigo-accent text-white py-4 font-display uppercase tracking-wider mt-6 hover:bg-black hover:text-ichigo-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              <v-icon v-if="placingOrder || ordersStore.paymentProcessing" icon="mdi-loading" class="animate-spin mr-2" />
              {{ placingOrder || ordersStore.paymentProcessing ? 'Processing...' : 'Place Order' }}
            </button>
            
            <p class="text-white/40 text-xs text-center mt-4">
              By placing your order, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useOrdersStore, ORDER_STATUS, PAYMENT_METHODS } from '@/stores/orders'
import { useCurrencyStore } from '@/stores/currency'
import { useToast } from '@/composables/useToast'

const router = useRouter()
const authStore = useAuthStore()
const cartStore = useCartStore()
const ordersStore = useOrdersStore()
const currencyStore = useCurrencyStore()
const toast = useToast()

// Reactive State
const placingOrder = ref(false)
const paymentMethod = ref('card')

const checkoutForm = ref({
  email: '',
  phone: '',
  shipping: {
    firstName: '',
    lastName: '',
    address: '',
    apartment: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'PH'
  },
  shippingMethod: 'ph-standard',
  paymentDetails: {
    cardNumber: '',
    cardName: '',
    expiry: '',
    cvv: ''
  }
})

// Shipping Zones
const shippingZones = {
  PH: [
    { id: 'ph-standard', name: 'J&T Express', description: '3-7 business days', price:4.99 },      // Was 80
    { id: 'ph-express', name: 'LBC Express', description: '1-2 business days', price: 9.99 }        // Was 150
  ],
  US: [
    { id: 'us-standard', name: 'USPS Ground', description: '5-8 business days', price: 3.99 },      // Was 8
    { id: 'us-express', name: 'Priority Mail', description: '2-3 business days', price: 8.99 }      // Was 18
  ],
  CA: [
    { id: 'ca-standard', name: 'Canada Post Regular', description: '5-10 business days', price: 5.99 },   // Was 12
    { id: 'ca-express', name: 'Canada Post Xpresspost', description: '2-3 business days', price: 12.99 }  // Was 25
  ],
  GB: [
    { id: 'gb-standard', name: 'Royal Mail Standard', description: '5-7 business days', price: 4.99 },     // Was 10
    { id: 'gb-express', name: 'Royal Mail Tracked', description: '2-3 business days', price: 9.99 }       // Was 20
  ],
  AU: [
    { id: 'au-standard', name: 'Australia Post Standard', description: '5-10 business days', price: 6.99 },  // Was 15
    { id: 'au-express', name: 'Australia Post Express', description: '2-4 business days', price: 14.99 }   // Was 30
  ],
  JP: [
    { id: 'jp-standard', name: 'Japan Post Standard', description: '7-14 business days', price: 8.99 },     // Was 20
    { id: 'jp-express', name: 'Japan Post EMS', description: '3-5 business days', price: 18.99 }          // Was 40
  ],
  KR: [
    { id: 'kr-standard', name: 'Korea Post Standard', description: '7-14 business days', price: 7.99 },     // Was 18
    { id: 'kr-express', name: 'Korea Post EMS', description: '3-5 business days', price: 16.99 }           // Was 35
  ],
  DEFAULT: [
    { id: 'int-standard', name: 'International Standard', description: '10-20 business days', price: 9.99 },  // Was 25
    { id: 'int-express', name: 'DHL Express', description: '5-10 business days', price: 19.99 }              // Was 50
  ]
}

// Computed
const availableShippingMethods = computed(() => {
  const country = checkoutForm.value.shipping.country
  return shippingZones[country] || shippingZones.DEFAULT
})

const isGcashAvailable = computed(() => checkoutForm.value.shipping.country === 'PH')

const shippingCost = computed(() => {
  const method = availableShippingMethods.value.find(m => m.id === checkoutForm.value.shippingMethod)
  const freeThreshold = 1500  // Was 5000 - now free shipping at ₱1,500
  if (cartStore.subtotal >= freeThreshold) return 0
  return method?.price || 0
})

const total = computed(() => cartStore.subtotal + shippingCost.value + cartStore.tax)

const totalInPHP = computed(() => {
  if (currencyStore.currentCurrency === 'PHP') return total.value
  return Math.round(total.value * (currencyStore.currencyRate || 56.5))
})

const isFormValid = computed(() => {
  const s = checkoutForm.value.shipping
  const p = checkoutForm.value.paymentDetails
  
  const basicValid = checkoutForm.value.email && 
    checkoutForm.value.phone &&
    s.firstName && s.lastName && s.address && s.city && s.state && s.zipCode

  if (!basicValid) return false

  if (paymentMethod.value === 'card') {
    return p.cardNumber.length >= 16 && p.cardName && p.expiry.length === 5 && p.cvv.length >= 3
  }
  
  if (paymentMethod.value === 'gcash') return isGcashAvailable.value
  
  return true
})

// Watchers
watch(() => checkoutForm.value.shipping.country, (newCountry) => {
  const methods = shippingZones[newCountry] || shippingZones.DEFAULT
  checkoutForm.value.shippingMethod = methods[0].id
  
  if (newCountry !== 'PH' && paymentMethod.value === 'gcash') {
    paymentMethod.value = 'card'
  }
})

// Methods
const formatPrice = (price) => currencyStore.formatPrice(price)

const selectPaymentMethod = (method) => {
  if (method === 'gcash' && !isGcashAvailable.value) {
    toast.error('GCash is only available for Philippines')
    return
  }
  paymentMethod.value = method
}

const formatCardNumber = (e) => {
  let value = e.target.value.replace(/\D/g, '')
  value = value.substring(0, 16)
  const parts = value.match(/.{1,4}/g)
  checkoutForm.value.paymentDetails.cardNumber = parts ? parts.join(' ') : value
}

const formatExpiry = (e) => {
  let value = e.target.value.replace(/\D/g, '')
  if (value.length >= 2) value = value.substring(0, 2) + '/' + value.substring(2, 4)
  checkoutForm.value.paymentDetails.expiry = value
}

// ==========================================
// MAIN PLACE ORDER FUNCTION
// ==========================================
const placeOrder = async () => {
  if (!isFormValid.value) {
    toast.error('Please fill in all required fields')
    return
  }
  
  placingOrder.value = true
  
  try {
    // ========== GCASH PAYMENT FLOW ==========
    if (paymentMethod.value === 'gcash') {
      toast.info('Preparing GCash payment...')
      
      // Check GCash availability
      if (!isGcashAvailable.value) {
        throw new Error('GCash is only available for Philippines')
      }
      
      const result = await ordersStore.initiateGcashPayment(
        {
          buyerId: authStore.user.uid,
          buyerEmail: checkoutForm.value.email,
          buyerName: `${checkoutForm.value.shipping.firstName} ${checkoutForm.value.shipping.lastName}`,
          buyerPhone: checkoutForm.value.phone,
          items: cartStore.items.map(item => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          size: item.size || null,
          image: item.image,
          sellerId: item.sellerId || null
        })),
          shippingAddress: {
            ...checkoutForm.value.shipping,
            apartment: checkoutForm.value.shipping.apartment || null
          },
          shippingMethod: checkoutForm.value.shippingMethod,
          shippingCost: shippingCost.value,
          subtotal: cartStore.subtotal,
          tax: cartStore.tax
        },
        totalInPHP.value
      )
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to initialize GCash payment')
      }
      
      // Clear cart AFTER successful reservation
      await cartStore.clearCart(authStore.user.uid)
      
      // Redirect to GCash checkout
      toast.success('Redirecting to GCash...')
      window.location.href = result.checkoutUrl
      
      return // Stop execution here
    }
    
    // ========== CARD PAYMENT FLOW ==========
    if (paymentMethod.value === 'card') {
      toast.info('Processing card payment...')
      
      const orderData = {
        buyerId: authStore.user.uid,
        buyerEmail: checkoutForm.value.email,
        buyerName: `${checkoutForm.value.shipping.firstName} ${checkoutForm.value.shipping.lastName}`,
        buyerPhone: checkoutForm.value.phone,
        items: cartStore.items,
        shippingAddress: checkoutForm.value.shipping,
        shippingMethod: checkoutForm.value.shippingMethod,
        shippingCost: shippingCost.value,
        subtotal: cartStore.subtotal,
        tax: cartStore.tax,
        total: total.value,
        currency: currencyStore.currentCurrency,
        paymentMethod: PAYMENT_METHODS.CARD,
        status: ORDER_STATUS.PENDING,
        createdAt: new Date(),
        updatedAt: new Date()
      }
      
      // Card payment deducts stock immediately (no reservation needed)
      const result = await ordersStore.placeOrder(orderData)
      
      if (result.success) {
        await cartStore.clearCart(authStore.user.uid)
        toast.success('Order placed successfully!')
        router.push(`/orders/${result.orderId}`)
      } else {
        throw new Error(result.error || 'Failed to place order')
      }
    }
    
    // ========== PAYPAL PAYMENT FLOW ==========
    if (paymentMethod.value === 'paypal') {
      toast.info('Redirecting to PayPal...')
      // TODO: Implement PayPal with same reservation pattern as GCash
      toast.error('PayPal integration coming soon')
    }
    
  } catch (error) {
    console.error('Order placement error:', error)
    toast.error(error.message || 'Failed to process order. Please try again.')
  } finally {
    placingOrder.value = false
  }
}

// Initialize
onMounted(() => {
  // Redirect if cart is empty
  if (cartStore.items.length === 0) {
    toast.error('Your cart is empty')
    router.push('/shop')
    return
  }
  
  // Pre-fill user data
  if (authStore.userData) {
    checkoutForm.value.email = authStore.userData.email || ''
    checkoutForm.value.shipping.firstName = authStore.userData.displayName?.split(' ')[0] || ''
    checkoutForm.value.shipping.lastName = authStore.userData.displayName?.split(' ').slice(1).join(' ') || ''
    
    if (authStore.userData.address) {
      checkoutForm.value.shipping.address = authStore.userData.address.street || ''
      checkoutForm.value.shipping.city = authStore.userData.address.city || ''
      checkoutForm.value.shipping.state = authStore.userData.address.state || ''
      checkoutForm.value.shipping.zipCode = authStore.userData.address.zipCode || ''
      checkoutForm.value.shipping.country = authStore.userData.address.country || 'PH'
    }
  }
})
</script>

<style scoped>
.container-custom {
  @apply max-w-7xl mx-auto px-4 sm:px-6 lg:px-8;
}
.bg-ichigo-black { background-color: #0a0a0a; }
.bg-ichigo-dark { background-color: #141414; }
.text-ichigo-accent { color: #ff4757; }
.bg-ichigo-accent { background-color: #ff4757; }
.border-ichigo-accent { border-color: #ff4757; }
.font-display { font-family: 'Inter', system-ui, sans-serif; }
</style>
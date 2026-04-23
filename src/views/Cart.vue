<template>
  <div class="min-h-screen bg-ichigo-black">
    <!-- Page Header -->
    <div class="bg-ichigo-dark py-16">
      <div class="container-custom">
        <h1 class="font-display text-4xl md:text-5xl font-bold text-white uppercase">
          Shopping Cart
        </h1>
        <p class="text-white/60 mt-2">
          {{ cartStore.itemCount }} items in your cart
        </p>
      </div>
    </div>
    
    <!-- Cart Content -->
    <div class="container-custom py-12">
      <div v-if="cartStore.isEmpty" class="text-center py-20">
        <v-icon icon="mdi-shopping-outline" size="80" class="text-white/20 mb-6" />
        <h2 class="font-display text-2xl text-white mb-4">Your cart is empty</h2>
        <p class="text-white/60 mb-8">Looks like you haven't added anything yet.</p>
        <router-link 
          to="/shop"
          class="bg-ichigo-accent text-white px-8 py-4 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
        >
          Continue Shopping
        </router-link>
      </div>
      
      <div v-else class="grid lg:grid-cols-3 gap-8">
        <!-- Cart Items -->
        <div class="lg:col-span-2">
          <div class="bg-ichigo-dark border border-white/10">
            <!-- Header -->
            <div class="hidden md:grid grid-cols-12 gap-4 p-4 border-b border-white/10 text-white/60 text-sm">
              <div class="col-span-6">Product</div>
              <div class="col-span-2 text-center">Price</div>
              <div class="col-span-2 text-center">Quantity</div>
              <div class="col-span-2 text-right">Total</div>
            </div>
            
            <!-- Items -->
            <div
              v-for="item in cartStore.items"
              :key="`${item.productId}-${item.size}`"
              class="grid md:grid-cols-12 gap-4 p-4 border-b border-white/10 items-center"
            >
              <!-- Product -->
              <div class="md:col-span-6 flex gap-4">
                <router-link :to="`/product/${item.productId}`" class="w-20 h-20 flex-shrink-0">
                  <img :src="item.image" class="w-full h-full object-cover" :alt="item.name" />
                </router-link>
                <div>
                  <router-link :to="`/product/${item.productId}`">
                    <h3 class="text-white font-medium hover:text-ichigo-accent transition-colors">
                      {{ item.name }}
                    </h3>
                  </router-link>
                  <p v-if="item.size" class="text-white/60 text-sm mt-1">Size: {{ item.size }}</p>
                  <button
                    @click="removeItem(item)"
                    class="text-white/40 hover:text-ichigo-accent text-sm mt-2 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
              
              <!-- Price -->
              <div class="md:col-span-2 text-center">
                <span class="text-white md:hidden mr-2">Price:</span>
                <span class="text-white">{{ currencyStore.formatPrice(item.price) }}</span>
              </div>
              
              <!-- Quantity -->
              <div class="md:col-span-2 flex justify-center">
                <span class="text-white md:hidden mr-2">Qty:</span>
                <div class="flex items-center border border-white/20">
                  <button
                    @click="updateQuantity(item, -1)"
                    class="w-8 h-8 flex items-center justify-center text-white/60 hover:text-white hover:bg-ichigo-accent transition-colors"
                  >
                    <v-icon icon="mdi-minus" size="14" />
                  </button>
                  <span class="w-10 text-center text-white">{{ item.quantity }}</span>
                  <button
                    @click="updateQuantity(item, 1)"
                    class="w-8 h-8 flex items-center justify-center text-white/60 hover:text-white hover:bg-ichigo-accent transition-colors"
                  >
                    <v-icon icon="mdi-plus" size="14" />
                  </button>
                </div>
              </div>
              
              <!-- Total -->
              <div class="md:col-span-2 text-right">
                <span class="text-white md:hidden mr-2">Total:</span>
                <span class="text-ichigo-accent font-display">
                  {{ currencyStore.formatPrice(item.price * item.quantity) }}
                </span>
              </div>
            </div>
          </div>
          
          <!-- Actions -->
          <div class="flex flex-wrap gap-4 mt-6">
            <router-link 
              to="/shop"
              class="border border-white/20 text-white px-6 py-3 font-display uppercase tracking-wider text-sm hover:border-white hover:text-white transition-colors"
            >
              <v-icon icon="mdi-arrow-left" class="mr-2" />
              Continue Shopping
            </router-link>
            <button
              @click="clearCart"
              class="border border-white/20 text-white/60 px-6 py-3 font-display uppercase tracking-wider text-sm hover:border-ichigo-accent hover:text-ichigo-accent transition-colors"
            >
              <v-icon icon="mdi-delete-outline" class="mr-2" />
              Clear Cart
            </button>
          </div>
        </div>
        
        <!-- Order Summary -->
        <div class="lg:col-span-1">
          <div class="bg-ichigo-dark border border-white/10 p-6 sticky top-24">
            <h2 class="font-display text-xl text-white uppercase mb-6">Order Summary</h2>
            
            <!-- Coupon Code -->
            <div class="mb-6">
              <label class="text-white/60 text-sm mb-2 block">Coupon Code</label>
              <div class="flex gap-2">
                <input
                  v-model="couponCode"
                  type="text"
                  placeholder="Enter code"
                  class="flex-1 bg-ichigo-black border border-white/20 text-white px-3 py-2 text-sm"
                />
                <button
                  @click="applyCoupon"
                  class="bg-ichigo-accent text-white px-4 py-2 font-display uppercase text-sm hover:bg-black hover:text-ichigo-black transition-colors"
                >
                  Apply
                </button>
              </div>
            </div>
            
            <!-- Summary -->
            <div class="space-y-3 mb-6">
              <div class="flex justify-between text-white/60">
                <span>Subtotal</span>
                <span>{{ currencyStore.formatPrice(cartStore.subtotal) }}</span>
              </div>
              <div class="flex justify-between text-white/60">
                <span>Shipping</span>
                <span>{{ cartStore.shippingCost === 0 ? 'FREE' : currencyStore.formatPrice(cartStore.shippingCost) }}</span>
              </div>
              <div class="flex justify-between text-white/60">
                <span>Tax</span>
                <span>{{ currencyStore.formatPrice(cartStore.tax) }}</span>
              </div>
              <div v-if="discount > 0" class="flex justify-between text-green-500">
                <span>Discount</span>
                <span>-{{ currencyStore.formatPrice(discount) }}</span>
              </div>
            </div>
            
            <!-- Free Shipping Notice -->
            <div v-if="cartStore.shippingCost > 0" class="bg-ichigo-black p-4 mb-6">
              <p class="text-white/60 text-sm">
                Add {{ currencyStore.formatPrice(100 - cartStore.subtotal) }} more for 
                <span class="text-ichigo-gold">FREE SHIPPING</span>
              </p>
              <div class="w-full h-1 bg-white/10 mt-2">
                <div 
                  class="h-full bg-ichigo-accent transition-all"
                  :style="{ width: `${Math.min(100, (cartStore.subtotal / 100) * 100)}%` }"
                />
              </div>
            </div>
            
            <!-- Total -->
            <div class="border-t border-white/10 pt-4 mb-6">
              <div class="flex justify-between text-white">
                <span class="font-display uppercase">Total</span>
                <span class="font-display text-2xl text-ichigo-accent">
                  {{ currencyStore.formatPrice(cartStore.total - discount) }}
                </span>
              </div>
              <p class="text-white/40 text-sm mt-1">
                Including {{ currencyStore.formatPrice(cartStore.tax) }} in taxes
              </p>
            </div>
            
            <!-- Checkout Button -->
            <button
              @click="checkout"
              class="w-full bg-ichigo-accent text-white py-4 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
            >
              Proceed to Checkout
            </button>
            
            <!-- Payment Icons -->
            <div class="flex justify-center gap-3 mt-6">
              <v-icon icon="mdi-credit-card" size="28" class="text-white/30" />
              <v-icon icon="mdi-paypal" size="28" class="text-white/30" />
              <v-icon icon="mdi-apple" size="28" class="text-white/30" />
              <v-icon icon="mdi-google" size="28" class="text-white/30" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useCurrencyStore } from '@/stores/currency'
import { useToast } from '@/composables/useToast'

const router = useRouter()
const authStore = useAuthStore()
const cartStore = useCartStore()
const currencyStore = useCurrencyStore()
const toast = useToast()

const couponCode = ref('')
const discount = ref(0)

const updateQuantity = async (item, change) => {
  const newQuantity = item.quantity + change
  if (newQuantity < 1) return
  
  await cartStore.updateQuantity(
    item.productId,
    newQuantity,
    item.size,
    authStore.user?.uid
  )
}

const removeItem = async (item) => {
  await cartStore.removeFromCart(item.productId, item.size, authStore.user?.uid)
  toast.success('Item removed from cart')
}

const clearCart = async () => {
  if (confirm('Are you sure you want to clear your cart?')) {
    await cartStore.clearCart(authStore.user?.uid)
    toast.success('Cart cleared')
  }
}

const applyCoupon = () => {
  if (!couponCode.value) {
    toast.error('Please enter a coupon code')
    return
  }
  
  // Mock coupon logic
  if (couponCode.value.toUpperCase() === 'Ichigo10') {
    discount.value = cartStore.subtotal * 0.1
    toast.success('Coupon applied! 10% off')
  } else {
    toast.error('Invalid coupon code')
  }
}

const checkout = () => {
  if (!authStore.isAuthenticated) {
    router.push({
      path: '/login',
      query: { redirect: '/checkout' }
    })
    toast.info('Please login to continue')
    return
  }
  
  router.push('/checkout')
}
</script>

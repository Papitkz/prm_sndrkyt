<template>
  <v-navigation-drawer
    v-model="cartStore.drawerOpen"
    location="right"
    temporary
    width="420"
    class="bg-ichigo-dark cart-drawer"
  >
    <div class="h-full flex flex-col">
      <!-- Header -->
      <div class="p-6 border-b border-white/10 flex items-center justify-between">
        <h2 class="font-display text-xl text-white uppercase tracking-wider">
          Your Cart ({{ cartStore.itemCount }})
        </h2>
        <button 
          @click="cartStore.drawerOpen = false"
          class="text-white/60 hover:text-white transition-colors"
        >
          <v-icon icon="mdi-close" size="24" />
        </button>
      </div>
      
      <!-- Cart Items -->
      <div class="flex-1 overflow-y-auto p-6">
        <div v-if="cartStore.isEmpty" class="h-full flex flex-col items-center justify-center text-center">
          <v-icon icon="mdi-shopping-outline" size="64" class="text-white/20 mb-4" />
          <h3 class="font-display text-xl text-white mb-2">Your cart is empty</h3>
          <p class="text-white/60 mb-6">Add some items to get started</p>
          <button 
            @click="goToShop"
            class="bg-ichigo-accent text-white px-8 py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
          >
            Continue Shopping
          </button>
        </div>
        
        <div v-else class="space-y-6">
          <div 
            v-for="item in cartStore.items" 
            :key="`${item.productId}-${item.size}`"
            class="flex gap-4 pb-6 border-b border-white/10"
          >
            <!-- Product Image -->
            <router-link 
              :to="`/product/${item.productId}`"
              @click="cartStore.drawerOpen = false"
              class="w-24 h-24 bg-ichigo-black flex-shrink-0 overflow-hidden"
            >
              <img 
                :src="item.image || '/placeholder-product.jpg'" 
                class="w-full h-full object-cover"
                :alt="item.name"
              />
            </router-link>
            
            <!-- Product Info -->
            <div class="flex-1 min-w-0">
              <router-link 
                :to="`/product/${item.productId}`"
                @click="cartStore.drawerOpen = false"
                class="block"
              >
                <h4 class="text-white font-medium truncate hover:text-ichigo-accent transition-colors">
                  {{ item.name }}
                </h4>
              </router-link>
              <p v-if="item.size" class="text-white/60 text-sm mt-1">
                Size: {{ item.size }}
              </p>
              <p class="text-ichigo-accent font-display mt-1">
                {{ currencyStore.formatPrice(item.price) }}
              </p>
              
              <!-- Quantity Controls -->
              <div class="flex items-center justify-between mt-3">
                <div class="flex items-center border border-white/20">
                  <button 
                    @click="updateQuantity(item, -1)"
                    class="w-8 h-8 flex items-center justify-center text-white/60 hover:text-white hover:bg-ichigo-accent transition-colors"
                  >
                    <v-icon icon="mdi-minus" size="16" />
                  </button>
                  <span class="w-10 text-center text-white text-sm">{{ item.quantity }}</span>
                  <button 
                    @click="updateQuantity(item, 1)"
                    class="w-8 h-8 flex items-center justify-center text-white/60 hover:text-white hover:bg-ichigo-accent transition-colors"
                  >
                    <v-icon icon="mdi-plus" size="16" />
                  </button>
                </div>
                
                <button 
                  @click="removeItem(item)"
                  class="text-white/40 hover:text-ichigo-accent transition-colors"
                >
                  <v-icon icon="mdi-delete-outline" size="20" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Footer -->
      <div v-if="!cartStore.isEmpty" class="p-6 border-t border-white/10 bg-ichigo-black">
        <!-- Order Summary -->
        <div class="space-y-2 mb-6">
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
          <div v-if="cartStore.shippingCost === 0" class="text-ichigo-gold text-sm">
            <v-icon icon="mdi-check-circle" size="16" class="mr-1" />
            You qualify for free shipping!
          </div>
          <div v-else class="text-white/40 text-sm">
            Add {{ currencyStore.formatPrice(100 - cartStore.subtotal) }} more for free shipping
          </div>
          <div class="border-t border-white/10 pt-2 mt-2">
            <div class="flex justify-between text-white font-display text-lg">
              <span>Total</span>
              <span>{{ currencyStore.formatPrice(cartStore.total) }}</span>
            </div>
          </div>
        </div>
        
        <!-- Actions -->
        <div class="space-y-3">
          <button 
            @click="checkout"
            class="w-full bg-ichigo-accent text-white py-4 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
          >
            Proceed to Checkout
          </button>
          <button 
            @click="goToCart"
            class="w-full border border-white text-white py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
          >
            View Cart
          </button>
        </div>
      </div>
    </div>
  </v-navigation-drawer>
</template>

<script setup>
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

// Update quantity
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

// Remove item
const removeItem = async (item) => {
  await cartStore.removeFromCart(item.productId, item.size, authStore.user?.uid)
  toast.success('Item removed from cart')
}

// Go to shop
const goToShop = () => {
  cartStore.drawerOpen = false
  router.push('/shop')
}

// Go to cart page
const goToCart = () => {
  cartStore.drawerOpen = false
  router.push('/cart')
}

// Checkout
const checkout = () => {
  if (!authStore.isAuthenticated) {
    cartStore.drawerOpen = false
    router.push({
      path: '/login',
      query: { redirect: '/checkout' }
    })
    toast.info('Please login to continue')
    return
  }
  
  cartStore.drawerOpen = false
  router.push('/checkout')
}
</script>

<style scoped>
.cart-drawer :deep(.v-navigation-drawer__content) {
  scrollbar-width: thin;
  scrollbar-color: #ff0040 #0a0a0a;
}

.cart-drawer :deep(.v-navigation-drawer__content)::-webkit-scrollbar {
  width: 4px;
}

.cart-drawer :deep(.v-navigation-drawer__content)::-webkit-scrollbar-track {
  background: #0a0a0a;
}

.cart-drawer :deep(.v-navigation-drawer__content)::-webkit-scrollbar-thumb {
  background: #ff0040;
}
</style>

<template>
  <div class="min-h-screen bg-ichigo-black">
    <!-- Page Header -->
    <div class="bg-ichigo-dark py-16">
      <div class="container-custom">
        <h1 class="font-display text-4xl md:text-5xl font-bold text-white uppercase">
          My Wishlist
        </h1>
        <p class="text-white/60 mt-2">
          {{ wishlistItems.length }} items saved
        </p>
      </div>
    </div>
    
    <!-- Wishlist Content -->
    <div class="container-custom py-12">
      <div v-if="wishlistItems.length === 0" class="text-center py-20">
        <v-icon icon="mdi-heart-outline" size="80" class="text-white/20 mb-6" />
        <h2 class="font-display text-2xl text-white mb-4">Your wishlist is empty</h2>
        <p class="text-white/60 mb-8">Save items you love for later.</p>
        <router-link 
          to="/shop"
          class="bg-ichigo-accent text-white px-8 py-4 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
        >
          Start Shopping
        </router-link>
      </div>
      
      <div v-else>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          <div
            v-for="item in wishlistItems"
            :key="item.id"
            class="group relative bg-ichigo-dark border border-white/10 overflow-hidden"
          >
            <!-- Image -->
            <div class="relative aspect-[3/4] overflow-hidden">
              <img
                :src="item.image"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                :alt="item.name"
              />
              
              <!-- Remove Button -->
              <button
                @click="removeFromWishlist(item)"
                class="absolute top-3 right-3 w-10 h-10 bg-ichigo-black/80 flex items-center justify-center text-white hover:bg-red-500 transition-colors"
              >
                <v-icon icon="mdi-close" size="18" />
              </button>
            </div>
            
            <!-- Info -->
            <div class="p-4">
              <router-link :to="`/product/${item.id}`">
                <h3 class="text-white font-medium hover:text-ichigo-accent transition-colors line-clamp-2">
                  {{ item.name }}
                </h3>
              </router-link>
              <p class="text-ichigo-accent font-display mt-2">{{ currencyStore.formatPrice(item.price) }}</p>
              
              <button
                @click="addToCart(item)"
                class="w-full bg-ichigo-accent text-white py-2 font-display uppercase tracking-wider text-sm mt-4 hover:bg-black hover:text-ichigo-black transition-colors"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useCurrencyStore } from '@/stores/currency'
import { useToast } from '@/composables/useToast'

const authStore = useAuthStore()
const cartStore = useCartStore()
const currencyStore = useCurrencyStore()
const toast = useToast()

const wishlistItems = ref([])

// Load wishlist from localStorage
onMounted(() => {
  const saved = localStorage.getItem('ichigo_wishlist')
  if (saved) {
    wishlistItems.value = JSON.parse(saved)
  }
})

const saveWishlist = () => {
  localStorage.setItem('ichigo_wishlist', JSON.stringify(wishlistItems.value))
}

const removeFromWishlist = (item) => {
  wishlistItems.value = wishlistItems.value.filter(i => i.id !== item.id)
  saveWishlist()
  toast.success('Removed from wishlist')
}

const addToCart = async (item) => {
  // This is a simplified version - in production, you'd fetch the full product
  const result = await cartStore.addToCart(
    { id: item.id, name: item.name, price: item.price, images: [item.image] },
    1,
    null,
    authStore.user?.uid
  )
  
  if (result.success) {
    toast.success('Added to cart!')
  }
}
</script>

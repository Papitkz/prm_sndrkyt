<template>
  <v-dialog
    v-model="productsStore.quickViewOpen"
    max-width="900"
    class="quick-view-modal"
  >
    <v-card v-if="productsStore.quickViewProduct" class="bg-ichigo-dark">
      <div class="grid md:grid-cols-2">
        <!-- Image -->
        <div class="relative bg-ichigo-black">
          <img
            :src="selectedImage || productsStore.quickViewProduct.images?.[0]"
            class="w-full h-96 md:h-full object-cover"
            :alt="productsStore.quickViewProduct.name"
          />
          
          <!-- Thumbnail Navigation -->
          <div 
            v-if="productsStore.quickViewProduct.images?.length > 1"
            class="absolute bottom-4 left-4 right-4 flex gap-2 overflow-x-auto"
          >
            <button
              v-for="(image, index) in productsStore.quickViewProduct.images"
              :key="index"
              @click="selectedImage = image"
              class="w-16 h-16 border-2 flex-shrink-0 overflow-hidden transition-colors"
              :class="selectedImage === image ? 'border-ichigo-accent' : 'border-white/20'"
            >
              <img :src="image" class="w-full h-full object-cover" />
            </button>
          </div>
          
          <!-- Close Button -->
          <button
            @click="productsStore.quickViewOpen = false"
            class="absolute top-4 right-4 w-10 h-10 bg-ichigo-black/80 flex items-center justify-center text-white hover:bg-ichigo-accent transition-colors"
          >
            <v-icon icon="mdi-close" size="20" />
          </button>
        </div>
        
        <!-- Product Info -->
        <div class="p-8">
          <!-- Badges -->
          <div class="flex gap-2 mb-4">
            <span v-if="productsStore.quickViewProduct.isNew" class="badge-new">
              New
            </span>
            <span v-if="productsStore.quickViewProduct.salePrice" class="badge-sale">
              Sale
            </span>
            <span v-if="productsStore.quickViewProduct.stock === 0" class="badge-sold-out">
              Sold Out
            </span>
          </div>
          
          <!-- Name -->
          <h2 class="font-display text-2xl md:text-3xl text-white mb-2">
            {{ productsStore.quickViewProduct.name }}
          </h2>
          
          <!-- Price -->
          <div class="flex items-center gap-3 mb-4">
            <span class="price-current text-2xl">
              {{ currencyStore.formatPrice(productsStore.quickViewProduct.salePrice || productsStore.quickViewProduct.price) }}
            </span>
            <span v-if="productsStore.quickViewProduct.salePrice" class="price-original">
              {{ currencyStore.formatPrice(productsStore.quickViewProduct.price) }}
            </span>
          </div>
          
          <!-- Rating -->
          <div class="flex items-center gap-2 mb-6">
            <div class="flex text-ichigo-gold">
              <v-icon 
                v-for="n in 5" 
                :key="n"
                :icon="n <= Math.round(productsStore.quickViewProduct.rating || 0) ? 'mdi-star' : 'mdi-star-outline'"
                size="18"
              />
            </div>
            <span class="text-white/60 text-sm">
              ({{ productsStore.quickViewProduct.reviewCount || 0 }} reviews)
            </span>
          </div>
          
          <!-- Description -->
          <p class="text-white/70 mb-6 line-clamp-3">
            {{ productsStore.quickViewProduct.description }}
          </p>
          
          <!-- Size Selection -->
          <div v-if="productsStore.quickViewProduct.sizes?.length > 0" class="mb-6">
            <label class="block text-white text-sm mb-3">Select Size</label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="size in productsStore.quickViewProduct.sizes"
                :key="size"
                @click="selectedSize = size"
                class="w-12 h-12 border font-display text-sm transition-all"
                :class="selectedSize === size 
                  ? 'border-ichigo-accent bg-ichigo-accent text-white' 
                  : 'border-white/20 text-white/70 hover:border-white hover:text-white'"
              >
                {{ size }}
              </button>
            </div>
          </div>
          
          <!-- Quantity -->
          <div class="mb-6">
            <label class="block text-white text-sm mb-3">Quantity</label>
            <div class="flex items-center border border-white/20 w-fit">
              <button
                @click="quantity = Math.max(1, quantity - 1)"
                class="w-10 h-10 flex items-center justify-center text-white/60 hover:text-white hover:bg-ichigo-accent transition-colors"
              >
                <v-icon icon="mdi-minus" size="16" />
              </button>
              <span class="w-12 text-center text-white">{{ quantity }}</span>
              <button
                @click="quantity++"
                class="w-10 h-10 flex items-center justify-center text-white/60 hover:text-white hover:bg-ichigo-accent transition-colors"
              >
                <v-icon icon="mdi-plus" size="16" />
              </button>
            </div>
          </div>
          
          <!-- Delivery Estimate -->
          <div class="flex items-center gap-2 text-white/60 text-sm mb-6">
            <v-icon icon="mdi-truck-delivery-outline" size="18" />
            <span>Estimated delivery: {{ productsStore.quickViewProduct.estimatedDelivery || '7-14 days' }}</span>
          </div>
          
          <!-- Actions -->
          <div class="flex gap-4">
            <button
              @click="addToCart"
              :disabled="!canAddToCart"
              class="flex-1 bg-ichigo-accent text-white py-4 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <v-icon icon="mdi-cart-plus" class="mr-2" />
              Add to Cart
            </button>
            <button
              @click="toggleWishlist"
              class="w-14 h-14 border border-white/20 flex items-center justify-center text-white hover:border-ichigo-accent hover:text-ichigo-accent transition-colors"
            >
              <v-icon :icon="isInWishlist ? 'mdi-heart' : 'mdi-heart-outline'" size="24" />
            </button>
          </div>
          
          <!-- View Full Details -->
          <router-link
            :to="`/product/${productsStore.quickViewProduct.id}`"
            @click="productsStore.quickViewOpen = false"
            class="block text-center text-white/60 hover:text-ichigo-accent mt-6 transition-colors"
          >
            View Full Details →
          </router-link>
        </div>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useProductsStore } from '@/stores/products'
import { useCurrencyStore } from '@/stores/currency'
import { useToast } from '@/composables/useToast'

const authStore = useAuthStore()
const cartStore = useCartStore()
const productsStore = useProductsStore()
const currencyStore = useCurrencyStore()
const toast = useToast()

// State
const selectedImage = ref(null)
const selectedSize = ref(null)
const quantity = ref(1)
const isInWishlist = ref(false)

// Reset state when modal opens
watch(() => productsStore.quickViewOpen, (isOpen) => {
  if (isOpen) {
    selectedImage.value = null
    selectedSize.value = productsStore.quickViewProduct?.sizes?.[0] || null
    quantity.value = 1
  }
})

// Can add to cart
const canAddToCart = computed(() => {
  const product = productsStore.quickViewProduct
  if (!product) return false
  if (product.stock === 0) return false
  if (product.sizes?.length > 0 && !selectedSize.value) return false
  return true
})

// Add to cart
const addToCart = async () => {
  if (!canAddToCart.value) return
  
  const result = await cartStore.addToCart(
    productsStore.quickViewProduct,
    quantity.value,
    selectedSize.value,
    authStore.user?.uid
  )
  
  if (result.success) {
    toast.success('Added to cart!')
    productsStore.quickViewOpen = false
  } else {
    toast.error('Failed to add to cart')
  }
}

// Toggle wishlist
const toggleWishlist = () => {
  isInWishlist.value = !isInWishlist.value
  toast.success(isInWishlist.value ? 'Added to wishlist' : 'Removed from wishlist')
}
</script>

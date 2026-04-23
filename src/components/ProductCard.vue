<template>
  <div 
    class="group relative bg-ichigo-dark border border-white/10 overflow-hidden transition-all hover:border-ichigo-accent/50"
    :class="{
      'flex flex-col': layout === 'default' || layout === 'compact',
      'flex flex-row': layout === 'horizontal' || layout === 'list',
      'card-hover': layout === 'default' || layout === 'compact'
    }"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
  >
    <!-- Image Container -->
    <div 
      class="relative overflow-hidden bg-ichigo-black"
      :class="{
        'aspect-[3/4]': layout === 'default' || layout === 'compact',
        'w-32 h-32 md:w-40 md:h-40 flex-shrink-0': layout === 'horizontal',
        'w-24 h-24 md:w-32 md:h-32 flex-shrink-0': layout === 'list'
      }"
    >
      <router-link :to="`/product/${product.id}`">
        <img 
          :src="product.images?.[0] || '/placeholder-product.jpg'" 
          class="w-full h-full object-cover transition-transform duration-700"
          :class="isHovered ? 'scale-110' : 'scale-100'"
          :alt="product.name"
        />
      </router-link>
      
      <!-- Badges -->
      <div class="absolute top-3 left-3 flex flex-col gap-2">
        <span v-if="isNew" class="badge-new">New</span>
        <span v-if="product.salePrice && showSale" class="badge-sale">
          -{{ discountPercentage }}%
        </span>
        <span v-if="product.stock === 0" class="badge-sold-out">Sold Out</span>
      </div>
      
      <!-- Quick Actions (default/compact only) -->
      <div 
        v-if="layout === 'default' || layout === 'compact'"
        class="absolute right-3 top-3 flex flex-col gap-2 transition-all duration-300"
        :class="isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'"
      >
        <button
          @click.stop="toggleWishlist"
          class="w-10 h-10 bg-ichigo-black/80 flex items-center justify-center text-white hover:bg-ichigo-accent transition-colors"
        >
          <v-icon :icon="isInWishlist ? 'mdi-heart' : 'mdi-heart-outline'" size="18" />
        </button>
        <button
          @click.stop="quickView"
          class="w-10 h-10 bg-ichigo-black/80 flex items-center justify-center text-white hover:bg-ichigo-accent transition-colors"
        >
          <v-icon icon="mdi-eye-outline" size="18" />
        </button>
      </div>
      
      <!-- Add to Cart Button (default/compact only) -->
      <div 
        v-if="layout === 'default' || layout === 'compact'"
        class="absolute bottom-0 left-0 right-0 p-4 transition-all duration-300"
        :class="isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-full'"
      >
        <button
          @click.stop="addToCart"
          :disabled="product.stock === 0"
          class="w-full bg-ichigo-accent text-white py-3 font-display uppercase tracking-wider text-sm hover:bg-black hover:text-ichigo-black transition-colors disabled:bg-ichigo-silver disabled:cursor-not-allowed"
        >
          <v-icon icon="mdi-cart-plus" size="18" class="mr-2" />
          {{ product.stock === 0 ? 'Sold Out' : 'Add to Cart' }}
        </button>
      </div>
    </div>
    
    <!-- Content -->
    <div class="p-4 flex-1 flex flex-col">
      <!-- Category -->
      <p class="text-white/50 text-xs uppercase tracking-wider mb-1">
        {{ product.category }}
      </p>
      
      <!-- Name -->
      <router-link :to="`/product/${product.id}`">
        <h3 
          class="font-medium mb-2 group-hover:text-ichigo-accent transition-colors line-clamp-2"
          :class="{
            'text-white': layout === 'default',
            'text-white text-sm': layout === 'compact' || layout === 'list'
          }"
        >
          {{ product.name }}
        </h3>
      </router-link>
      
      <!-- Rating (not in list layout) -->
      <div v-if="layout !== 'list'" class="flex items-center gap-2 mb-2">
        <div class="flex text-ichigo-gold">
          <v-icon 
            v-for="n in 5" 
            :key="n"
            :icon="n <= Math.round(product.rating || 0) ? 'mdi-star' : 'mdi-star-outline'"
            size="14"
          />
        </div>
        <span class="text-white/40 text-xs">({{ product.reviewCount || 0 }})</span>
      </div>
      
      <!-- Price -->
      <div class="flex items-center gap-2 mt-auto">
        <span 
          class="font-display text-ichigo-accent"
          :class="{ 'text-lg': layout === 'default', 'text-sm': layout === 'compact' || layout === 'list' }"
        >
          {{ currencyStore.formatPrice(product.salePrice || product.price) }}
        </span>
        <span v-if="product.salePrice && showSale" class="price-original">
          {{ currencyStore.formatPrice(product.price) }}
        </span>
      </div>
      
      <!-- Sizes (default only) -->
      <div v-if="layout === 'default' && product.sizes?.length > 0" class="flex gap-1 mt-3">
        <span
          v-for="size in product.sizes.slice(0, 4)"
          :key="size"
          class="w-7 h-7 border border-white/20 flex items-center justify-center text-white/60 text-xs"
        >
          {{ size }}
        </span>
        <span v-if="product.sizes.length > 4" class="text-white/40 text-xs flex items-center">
          +{{ product.sizes.length - 4 }}
        </span>
      </div>
      
      <!-- List layout actions -->
      <div v-if="layout === 'list'" class="flex gap-2 mt-3">
        <button
          @click="addToCart"
          :disabled="product.stock === 0"
          class="flex-1 bg-ichigo-accent text-white py-2 font-display uppercase text-xs tracking-wider hover:bg-black hover:text-ichigo-black transition-colors disabled:opacity-50"
        >
          Add to Cart
        </button>
        <button
          @click="toggleWishlist"
          class="w-10 h-10 border border-white/20 flex items-center justify-center text-white hover:border-ichigo-accent hover:text-ichigo-accent transition-colors"
        >
          <v-icon :icon="isInWishlist ? 'mdi-heart' : 'mdi-heart-outline'" size="18" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useProductsStore } from '@/stores/products'
import { useCurrencyStore } from '@/stores/currency'
import { useToast } from '@/composables/useToast'

const props = defineProps({
  product: {
    type: Object,
    required: true
  },
  layout: {
    type: String,
    default: 'default',
    validator: (value) => ['default', 'compact', 'horizontal', 'list'].includes(value)
  },
  showSale: {
    type: Boolean,
    default: false
  }
})

const authStore = useAuthStore()
const cartStore = useCartStore()
const productsStore = useProductsStore()
const currencyStore = useCurrencyStore()
const toast = useToast()

const isHovered = ref(false)
const isInWishlist = ref(false)

const isNew = computed(() => {
  if (!props.product.createdAt) return false
  const created = new Date(props.product.createdAt)
  const daysDiff = (Date.now() - created.getTime()) / (1000 * 60 * 60 * 24)
  return daysDiff <= 7
})

const discountPercentage = computed(() => {
  if (!props.product.salePrice || !props.product.price) return 0
  return Math.round((1 - props.product.salePrice / props.product.price) * 100)
})

const quickView = () => {
  productsStore.quickViewProduct = props.product
  productsStore.quickViewOpen = true
}

const addToCart = async () => {
  if (props.product.stock === 0) return
  
  const result = await cartStore.addToCart(
    props.product,
    1,
    props.product.sizes?.[0],
    authStore.user?.uid
  )
  
  if (result.success) {
    toast.success('Added to cart!')
  } else {
    toast.error('Failed to add to cart')
  }
}

const toggleWishlist = () => {
  isInWishlist.value = !isInWishlist.value
  toast.success(isInWishlist.value ? 'Added to wishlist' : 'Removed from wishlist')
}
</script>
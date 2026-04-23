<template>
  <div class="min-h-screen bg-ichigo-black">
    <!-- Page Header -->
    <div class="bg-ichigo-dark py-16">
      <div class="container-custom">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 class="font-display text-4xl md:text-5xl font-bold text-white uppercase">
              {{ pageTitle }}
            </h1>
            <p class="text-white/60 mt-2">
              {{ filteredProducts.length }} products found
            </p>
          </div>
          
          <!-- Breadcrumb -->
          <nav class="flex items-center text-sm text-white/60">
            <router-link to="/" class="hover:text-ichigo-accent transition-colors">Home</router-link>
            <v-icon icon="mdi-chevron-right" size="16" class="mx-2" />
            <span class="text-white">Shop</span>
            <template v-if="route.params.category">
              <v-icon icon="mdi-chevron-right" size="16" class="mx-2" />
              <span class="text-white capitalize">{{ route.params.category }}</span>
            </template>
          </nav>
        </div>
      </div>
    </div>
    
    <!-- Filters & Products -->
    <div class="container-custom py-12">
      <div class="flex flex-col lg:flex-row gap-8">
        <!-- Sidebar Filters -->
        <aside class="lg:w-64 flex-shrink-0">
          <div class="bg-ichigo-dark p-6 border border-white/10 sticky top-24">
            <!-- Mobile Filter Toggle -->
            <div class="lg:hidden flex items-center justify-between mb-4">
              <h3 class="font-display text-white uppercase tracking-wider">Filters</h3>
              <button @click="showFilters = !showFilters">
                <v-icon :icon="showFilters ? 'mdi-chevron-up' : 'mdi-chevron-down'" />
              </button>
            </div>
            
            <div :class="{ 'hidden lg:block': !showFilters }">
              <!-- Categories -->
              <div class="mb-8">
                <h4 class="font-display text-white uppercase tracking-wider mb-4">Categories</h4>
                <div class="space-y-2">
                  <label
                    v-for="cat in categories"
                    :key="cat"
                    class="flex items-center cursor-pointer group"
                  >
                    <input
                      v-model="filters.category"
                      type="radio"
                      :value="cat"
                      class="w-4 h-4 border border-white/30 bg-transparent text-ichigo-accent focus:ring-ichigo-accent"
                    />
                    <span class="ml-3 text-white/70 group-hover:text-white transition-colors capitalize">
                      {{ cat }}
                    </span>
                  </label>
                </div>
              </div>
              
              <!-- Price Range -->
              <div class="mb-8">
                <h4 class="font-display text-white uppercase tracking-wider mb-4">Price Range</h4>
                <div class="space-y-4">
                  <div class="flex gap-2">
                    <input
                      v-model.number="filters.minPrice"
                      type="number"
                      placeholder="Min"
                      class="w-full bg-ichigo-black border border-white/20 text-white px-3 py-2 text-sm"
                    />
                    <input
                      v-model.number="filters.maxPrice"
                      type="number"
                      placeholder="Max"
                      class="w-full bg-ichigo-black border border-white/20 text-white px-3 py-2 text-sm"
                    />
                  </div>
                  <input
                    v-model.number="filters.maxPrice"
                    type="range"
                    min="0"
                    max="500"
                    class="w-full accent-ichigo-accent"
                  />
                </div>
              </div>
              
              <!-- Sizes -->
              <div class="mb-8">
                <h4 class="font-display text-white uppercase tracking-wider mb-4">Sizes</h4>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="size in availableSizes"
                    :key="size"
                    @click="toggleSize(size)"
                    class="w-10 h-10 border text-sm font-display transition-all"
                    :class="filters.sizes.includes(size)
                      ? 'border-ichigo-accent bg-ichigo-accent text-white'
                      : 'border-white/20 text-white/70 hover:border-white hover:text-white'"
                  >
                    {{ size }}
                  </button>
                </div>
              </div>
              
              <!-- Sort -->
              <div class="mb-8">
                <h4 class="font-display text-white uppercase tracking-wider mb-4">Sort By</h4>
                <select
                  v-model="sortBy"
                  class="w-full bg-ichigo-black border border-white/20 text-white px-3 py-2"
                >
                  <option value="newest">Newest First</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="popular">Most Popular</option>
                </select>
              </div>
              
              <!-- Clear Filters -->
              <button
                @click="clearFilters"
                class="w-full border border-white/20 text-white/70 py-2 hover:border-ichigo-accent hover:text-ichigo-accent transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </aside>
        
        <!-- Products Grid -->
        <div class="flex-1">
          <!-- Toolbar -->
          <div class="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6 border-b border-white/10">
            <div class="flex items-center gap-4">
              <span class="text-white/60 text-sm">Show:</span>
              <div class="flex border border-white/20">
                <button
                  v-for="count in [12, 24, 48]"
                  :key="count"
                  @click="itemsPerPage = count"
                  class="px-3 py-1 text-sm transition-colors"
                  :class="itemsPerPage === count ? 'bg-ichigo-accent text-white' : 'text-white/70 hover:text-white'"
                >
                  {{ count }}
                </button>
              </div>
            </div>
            
            <div class="flex items-center gap-2">
              <span class="text-white/60 text-sm">View:</span>
              <button
                @click="viewMode = 'grid'"
                class="w-8 h-8 flex items-center justify-center transition-colors"
                :class="viewMode === 'grid' ? 'bg-ichigo-accent text-white' : 'text-white/60 hover:text-white'"
              >
                <v-icon icon="mdi-view-grid" size="18" />
              </button>
              <button
                @click="viewMode = 'list'"
                class="w-8 h-8 flex items-center justify-center transition-colors"
                :class="viewMode === 'list' ? 'bg-ichigo-accent text-white' : 'text-white/60 hover:text-white'"
              >
                <v-icon icon="mdi-view-list" size="18" />
              </button>
            </div>
          </div>
          
          <!-- Loading State -->
          <div v-if="productsStore.loading" class="py-20">
            <LoadingSpinner text="Loading products..." />
          </div>
          
          <!-- Empty State -->
          <div v-else-if="filteredProducts.length === 0" class="py-20 text-center">
            <v-icon icon="mdi-package-variant" size="64" class="text-white/20 mb-4" />
            <h3 class="font-display text-xl text-white mb-2">No products found</h3>
            <p class="text-white/60 mb-6">Try adjusting your filters</p>
            <button
              @click="clearFilters"
              class="bg-ichigo-accent text-white px-6 py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
            >
              Clear Filters
            </button>
          </div>
          
          <!-- Grid View -->
          <div
            v-else-if="viewMode === 'grid'"
            class="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6"
          >
            <ProductCard
              v-for="product in paginatedProducts"
              :key="product.id"
              :product="product"
            />
          </div>
          
          <!-- List View -->
          <div v-else class="space-y-4">
            <div
              v-for="product in paginatedProducts"
              :key="product.id"
              class="bg-ichigo-dark border border-white/10 flex flex-col md:flex-row gap-6 p-4"
            >
              <router-link :to="`/product/${product.id}`" class="w-full md:w-48 flex-shrink-0">
                <img
                  :src="product.images?.[0]"
                  class="w-full aspect-square object-cover"
                  :alt="product.name"
                />
              </router-link>
              <div class="flex-1">
                <p class="text-white/50 text-xs uppercase tracking-wider">{{ product.category }}</p>
                <router-link :to="`/product/${product.id}`">
                  <h3 class="text-white font-display text-xl hover:text-ichigo-accent transition-colors">
                    {{ product.name }}
                  </h3>
                </router-link>
                <div class="flex items-center gap-2 my-2">
                  <div class="flex text-ichigo-gold">
                    <v-icon
                      v-for="n in 5"
                      :key="n"
                      :icon="n <= Math.round(product.rating || 0) ? 'mdi-star' : 'mdi-star-outline'"
                      size="14"
                    />
                  </div>
                  <span class="text-white/40 text-sm">({{ product.reviewCount || 0 }})</span>
                </div>
                <p class="text-white/60 text-sm line-clamp-2 mb-4">{{ product.description }}</p>
                <div class="flex items-center justify-between">
                  <span class="price-current text-xl">{{ currencyStore.formatPrice(product.price) }}</span>
                  <button
                    @click="addToCart(product)"
                    class="bg-ichigo-accent text-white px-6 py-2 font-display uppercase tracking-wider text-sm hover:bg-black hover:text-ichigo-black transition-colors"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Pagination -->
          <div v-if="totalPages > 1" class="flex justify-center mt-12">
            <div class="flex items-center gap-2">
              <button
                @click="currentPage--"
                :disabled="currentPage === 1"
                class="w-10 h-10 border border-white/20 flex items-center justify-center text-white disabled:opacity-30 disabled:cursor-not-allowed hover:border-ichigo-accent hover:text-ichigo-accent transition-colors"
              >
                <v-icon icon="mdi-chevron-left" />
              </button>
              
              <button
                v-for="page in displayedPages"
                :key="page"
                @click="currentPage = page"
                class="w-10 h-10 border flex items-center justify-center font-display transition-colors"
                :class="currentPage === page
                  ? 'border-ichigo-accent bg-ichigo-accent text-white'
                  : 'border-white/20 text-white/70 hover:border-white hover:text-white'"
              >
                {{ page }}
              </button>
              
              <button
                @click="currentPage++"
                :disabled="currentPage === totalPages"
                class="w-10 h-10 border border-white/20 flex items-center justify-center text-white disabled:opacity-30 disabled:cursor-not-allowed hover:border-ichigo-accent hover:text-ichigo-accent transition-colors"
              >
                <v-icon icon="mdi-chevron-right" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProductsStore } from '@/stores/products'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useCurrencyStore } from '@/stores/currency'
import { useToast } from '@/composables/useToast'

import ProductCard from '@/components/ProductCard.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'

const route = useRoute()
const router = useRouter()
const productsStore = useProductsStore()
const authStore = useAuthStore()
const cartStore = useCartStore()
const currencyStore = useCurrencyStore()
const toast = useToast()

// State
const showFilters = ref(false)
const viewMode = ref('grid')
const itemsPerPage = ref(12)
const currentPage = ref(1)
const sortBy = ref('newest')

const filters = ref({
  category: '',
  minPrice: null,
  maxPrice: null,
  sizes: []
})

const categories = ['all', 'hoodies', 'tshirts', 'accessories', 'outerwear', 'bottoms']
const availableSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

// Computed
const pageTitle = computed(() => {
  if (route.params.category) {
    return route.params.category === 'new' ? 'New Arrivals' 
      : route.params.category === 'bestsellers' ? 'Best Sellers'
      : route.params.category
  }
  if (route.query.search) {
    return `Search: "${route.query.search}"`
  }
  return 'All Products'
})

const filteredProducts = computed(() => {
  let products = [...productsStore.products]
  
  // Category filter
  if (filters.value.category && filters.value.category !== 'all') {
    products = products.filter(p => p.category?.toLowerCase() === filters.value.category.toLowerCase())
  }
  
  // Search filter
  if (route.query.search) {
    const search = route.query.search.toLowerCase()
    products = products.filter(p => 
      p.name?.toLowerCase().includes(search) ||
      p.description?.toLowerCase().includes(search)
    )
  }
  
  // Price filter
  if (filters.value.minPrice) {
    products = products.filter(p => p.price >= filters.value.minPrice)
  }
  if (filters.value.maxPrice) {
    products = products.filter(p => p.price <= filters.value.maxPrice)
  }
  
  // Size filter
  if (filters.value.sizes.length > 0) {
    products = products.filter(p => 
      p.sizes?.some(size => filters.value.sizes.includes(size))
    )
  }
  
  // Sort
  switch (sortBy.value) {
    case 'price-low':
      products.sort((a, b) => a.price - b.price)
      break
    case 'price-high':
      products.sort((a, b) => b.price - a.price)
      break
    case 'popular':
      products.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
      break
    default:
      // Newest first (default)
      products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }
  
  return products
})

const totalPages = computed(() => Math.ceil(filteredProducts.value.length / itemsPerPage.value))

const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredProducts.value.slice(start, end)
})

const displayedPages = computed(() => {
  const pages = []
  const maxVisible = 5
  let start = Math.max(1, currentPage.value - Math.floor(maxVisible / 2))
  let end = Math.min(totalPages.value, start + maxVisible - 1)
  
  if (end - start < maxVisible - 1) {
    start = Math.max(1, end - maxVisible + 1)
  }
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

// Methods
const toggleSize = (size) => {
  const index = filters.value.sizes.indexOf(size)
  if (index > -1) {
    filters.value.sizes.splice(index, 1)
  } else {
    filters.value.sizes.push(size)
  }
}

const clearFilters = () => {
  filters.value = {
    category: '',
    minPrice: null,
    maxPrice: null,
    sizes: []
  }
  sortBy.value = 'newest'
}

const addToCart = async (product) => {
  const result = await cartStore.addToCart(
    product,
    1,
    product.sizes?.[0],
    authStore.user?.uid
  )
  
  if (result.success) {
    toast.success('Added to cart!')
  }
}

// Watch
watch(() => route.params.category, (newCategory) => {
  if (newCategory && newCategory !== 'all') {
    filters.value.category = newCategory
  } else {
    filters.value.category = ''
  }
})

watch([itemsPerPage, filters], () => {
  currentPage.value = 1
}, { deep: true })

// Lifecycle
onMounted(async () => {
  // Set category from route
  if (route.params.category && route.params.category !== 'all') {
    filters.value.category = route.params.category
  }
  
  // Fetch products
  await productsStore.fetchProducts()
})
</script>

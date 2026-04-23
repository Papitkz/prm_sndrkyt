<template>
  <div class="min-h-screen bg-ichigo-black">
    <!-- Loading State -->
    <div v-if="loading" class="py-32">
      <LoadingSpinner text="Loading store..." />
    </div>
    
    <!-- Store Not Found -->
    <div v-else-if="!storeInfo" class="py-32 text-center">
      <v-icon icon="mdi-store-off" size="64" class="text-white/20 mb-4" />
      <h2 class="font-display text-2xl text-white mb-2">Store Not Found</h2>
      <p class="text-white/60 mb-6">This store doesn't exist or has been removed.</p>
      <router-link 
        to="/shop"
        class="bg-ichigo-accent text-white px-6 py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
      >
        Browse Stores
      </router-link>
    </div>
    
    <!-- Store Content -->
    <div v-else>
      <!-- Store Header / Banner -->
      <div class="relative bg-ichigo-dark">
        <!-- Banner Background -->
        <div class="h-48 md:h-64 bg-gradient-to-r from-ichigo-black via-ichigo-dark to-ichigo-black relative overflow-hidden">
          <div v-if="storeInfo.bannerURL" class="absolute inset-0">
            <img :src="storeInfo.bannerURL" class="w-full h-full object-cover opacity-40" alt="Store Banner" />
          </div>
          <div class="absolute inset-0 opacity-20">
            <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
          </div>
        </div>
        
        <!-- Store Info Overlay -->
        <div class="container-custom relative -mt-16 md:-mt-20 pb-8">
          <div class="flex flex-col md:flex-row items-end md:items-end gap-6">
            <!-- Store Logo -->
            <div class="w-32 h-32 md:w-40 md:h-40 border-4 border-ichigo-black bg-ichigo-dark overflow-hidden flex-shrink-0 relative group">
              <img 
                v-if="storeInfo.photoURL"
                :src="storeInfo.photoURL" 
                class="w-full h-full object-cover"
                alt="Store Logo"
              />
              <div v-else class="w-full h-full flex items-center justify-center bg-ichigo-black">
                <v-icon icon="mdi-store" size="64" class="text-white/30" />
              </div>
            </div>
            
            <!-- Store Details -->
            <div class="flex-1 pb-2">
              <div class="flex flex-col md:flex-row md:items-center gap-3 mb-2">
                <h1 class="font-display text-3xl md:text-4xl text-white uppercase">
                  {{ storeInfo.name || 'Unknown Store' }}
                </h1>
                <span class="px-3 py-1 bg-ichigo-accent/20 text-ichigo-accent text-xs font-display uppercase tracking-wider w-fit">
                  Verified Seller
                </span>
              </div>
              
              <p class="text-white/60 mb-3 max-w-2xl">{{ storeInfo.description || 'Welcome to our store!' }}</p>
              
              <div class="flex flex-wrap items-center gap-6 text-sm">
                <div class="flex items-center gap-2 text-white/60">
                  <v-icon icon="mdi-map-marker" size="16" class="text-ichigo-accent" />
                  <span>{{ storeInfo.location || 'Location not set' }}</span>
                </div>
                <div class="flex items-center gap-2 text-white/60">
                  <v-icon icon="mdi-package" size="16" class="text-ichigo-accent" />
                  <span>{{ storeProducts.length }} Products</span>
                </div>
                <div class="flex items-center gap-2 text-white/60">
                  <v-icon icon="mdi-star" size="16" class="text-ichigo-gold" />
                  <span>{{ storeInfo.rating || '0.0' }} Rating</span>
                </div>
                <div class="flex items-center gap-2 text-white/60">
                  <v-icon icon="mdi-account-group" size="16" class="text-ichigo-accent" />
                  <span>{{ totalSales }} Sales</span>
                </div>
              </div>
            </div>
            
            <!-- Follow Button -->
            <div class="flex-shrink-0">
              <!-- Not authenticated: Show login button -->
              <button
                v-if="!authStore.isAuthenticated"
                @click="redirectToLogin"
                class="px-8 py-3 font-display uppercase tracking-wider transition-colors bg-ichigo-accent/50 text-white/70 cursor-pointer hover:bg-ichigo-accent hover:text-white"
              >
                <v-icon icon="mdi-login" class="mr-2" />
                Login to Follow
              </button>
              
              <!-- Authenticated but viewing own store: Show "Your Store" -->
              <button
                v-else-if="authStore.user?.uid === sellerId"
                disabled
                class="px-8 py-3 font-display uppercase tracking-wider bg-white/10 text-white/40 cursor-not-allowed"
              >
                <v-icon icon="mdi-store" class="mr-2" />
                Your Store
              </button>
              
              <!-- Authenticated: Show follow/unfollow button -->
              <button
                v-else
                @click="handleToggleFollow"
                :disabled="followsStore.loading"
                class="px-8 py-3 font-display uppercase tracking-wider transition-colors disabled:opacity-50"
                :class="isFollowing 
                  ? 'bg-white text-ichigo-black border border-white hover:bg-black/90' 
                  : 'bg-ichigo-accent text-white hover:bg-black hover:text-ichigo-black'"
              >
                <v-icon :icon="isFollowing ? 'mdi-check' : 'mdi-plus'" class="mr-2" />
                {{ followsStore.loading ? 'Loading...' : (isFollowing ? 'Following' : 'Follow Store') }}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Navigation Tabs -->
      <div class="sticky top-0 z-40 bg-ichigo-black/95 backdrop-blur-sm border-b border-white/10">
        <div class="container-custom">
          <div class="flex overflow-x-auto">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              @click="activeTab = tab.id"
              class="px-6 py-4 font-display uppercase tracking-wider text-sm whitespace-nowrap transition-colors border-b-2"
              :class="activeTab === tab.id 
                ? 'text-ichigo-accent border-ichigo-accent' 
                : 'text-white/60 border-transparent hover:text-white'"
            >
              {{ tab.name }}
            </button>
          </div>
        </div>
      </div>
      
      <!-- Tab Content -->
      <div class="container-custom py-8">
        <!-- Home Tab -->
        <div v-if="activeTab === 'home'" class="space-y-12">
          <!-- Hero Banner -->
          <div class="relative aspect-[21/9] md:aspect-[3/1] bg-ichigo-dark overflow-hidden group cursor-pointer">
            <img 
              :src="storeInfo.bannerURL || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200'" 
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              alt="Store Banner"
            />
            <div class="absolute inset-0 bg-gradient-to-r from-ichigo-black/80 to-transparent flex items-center">
              <div class="p-8 md:p-12">
                <p class="text-ichigo-accent font-display uppercase tracking-wider mb-2">New Collection</p>
                <h2 class="font-display text-3xl md:text-5xl text-white uppercase mb-4">Summer Essentials</h2>
                <p class="text-white/70 mb-6 max-w-md">Discover the latest trends in anime-inspired fashion</p>
                <button 
                  @click="activeTab = 'all'"
                  class="bg-ichigo-accent text-white px-6 py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
                >
                  Shop Now
                </button>
              </div>
            </div>
          </div>
          
          <!-- Trending Now Section -->
          <section v-if="trendingProducts.length > 0">
            <div class="flex items-center justify-between mb-6">
              <div class="flex items-center gap-3">
                <v-icon icon="mdi-fire" size="28" class="text-red-500" />
                <h2 class="font-display text-2xl text-white uppercase">Trending Now</h2>
              </div>
              <button 
                @click="activeTab = 'all'; sortBy = 'popular'"
                class="text-white/60 hover:text-ichigo-accent transition-colors text-sm font-display uppercase"
              >
                View All
              </button>
            </div>
            
            <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              <ProductCard
                v-for="product in trendingProducts.slice(0, 5)"
                :key="product.id"
                :product="product"
                layout="compact"
              />
            </div>
          </section>
          
          <!-- New Arrivals Section -->
          <section v-if="newArrivals.length > 0" class="bg-ichigo-dark/30 -mx-4 px-4 py-8">
            <div class="flex items-center justify-between mb-6">
              <div class="flex items-center gap-3">
                <v-icon icon="mdi-sparkles" size="28" class="text-ichigo-gold" />
                <h2 class="font-display text-2xl text-white uppercase">New Arrivals</h2>
              </div>
              <div class="flex gap-2">
                <button 
                  @click="scrollNewArrivals('left')"
                  class="w-10 h-10 border border-white/20 flex items-center justify-center text-white/60 hover:text-white hover:border-ichigo-accent transition-colors"
                >
                  <v-icon icon="mdi-chevron-left" />
                </button>
                <button 
                  @click="scrollNewArrivals('right')"
                  class="w-10 h-10 border border-white/20 flex items-center justify-center text-white/60 hover:text-white hover:border-ichigo-accent transition-colors"
                >
                  <v-icon icon="mdi-chevron-right" />
                </button>
              </div>
            </div>
            
            <div ref="newArrivalsRef" class="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
              <ProductCard
                v-for="product in newArrivals"
                :key="product.id"
                :product="product"
                layout="horizontal"
                class="flex-shrink-0 w-72"
              />
            </div>
          </section>
          
          <!-- Best Sellers Section -->
          <section v-if="bestSellers.length > 0">
            <div class="flex items-center justify-between mb-6">
              <div class="flex items-center gap-3">
                <v-icon icon="mdi-trophy" size="28" class="text-ichigo-gold" />
                <h2 class="font-display text-2xl text-white uppercase">Best Sellers</h2>
              </div>
            </div>
            
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              <ProductCard
                v-for="product in bestSellers.slice(0, 4)"
                :key="product.id"
                :product="product"
              />
            </div>
          </section>
          
          <!-- On Sale Section -->
          <section v-if="saleProducts.length > 0">
            <div class="flex items-center justify-between mb-6">
              <div class="flex items-center gap-3">
                <v-icon icon="mdi-tag-multiple" size="28" class="text-green-500" />
                <h2 class="font-display text-2xl text-white uppercase">On Sale</h2>
              </div>
              <div class="flex items-center gap-2 text-ichigo-accent">
                <v-icon icon="mdi-clock-outline" size="16" />
                <span class="text-sm">Limited Time</span>
              </div>
            </div>
            
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              <ProductCard
                v-for="product in saleProducts.slice(0, 4)"
                :key="product.id"
                :product="product"
                show-sale
              />
            </div>
          </section>
          
          <!-- All Products Preview -->
          <section>
            <div class="flex items-center justify-between mb-6">
              <h2 class="font-display text-2xl text-white uppercase">All Products</h2>
              <button 
                @click="activeTab = 'all'"
                class="text-ichigo-accent hover:text-white transition-colors text-sm font-display uppercase"
              >
                View All
              </button>
            </div>
            
            <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              <ProductCard
                v-for="product in storeProducts.slice(0, 6)"
                :key="product.id"
                :product="product"
                layout="compact"
              />
            </div>
          </section>
        </div>
        
        <!-- All Products Tab -->
        <div v-else-if="activeTab === 'all'" class="space-y-6">
          <!-- Filters -->
          <div class="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
            <p class="text-white/60">{{ filteredProducts.length }} products found</p>
            
            <div class="flex items-center gap-4">
              <select
                v-model="sortBy"
                class="bg-ichigo-dark border border-white/20 text-white px-4 py-2 outline-none focus:border-ichigo-accent"
              >
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="popular">Most Popular</option>
              </select>
              
              <div class="flex border border-white/20">
                <button
                  @click="viewMode = 'grid'"
                  class="w-10 h-10 flex items-center justify-center transition-colors"
                  :class="viewMode === 'grid' ? 'bg-ichigo-accent text-white' : 'text-white/60 hover:text-white'"
                >
                  <v-icon icon="mdi-view-grid" size="20" />
                </button>
                <button
                  @click="viewMode = 'list'"
                  class="w-10 h-10 flex items-center justify-center transition-colors"
                  :class="viewMode === 'list' ? 'bg-ichigo-accent text-white' : 'text-white/60 hover:text-white'"
                >
                  <v-icon icon="mdi-view-list" size="20" />
                </button>
              </div>
            </div>
          </div>
          
          <!-- Category Filter Chips -->
          <div class="flex flex-wrap gap-2">
            <button
              @click="selectedCategory = null"
              class="px-4 py-2 border font-display uppercase text-xs tracking-wider transition-colors"
              :class="!selectedCategory ? 'bg-ichigo-accent border-ichigo-accent text-white' : 'border-white/20 text-white/60 hover:border-white hover:text-white'"
            >
              All
            </button>
            <button
              v-for="cat in availableCategories"
              :key="cat"
              @click="selectedCategory = cat"
              class="px-4 py-2 border font-display uppercase text-xs tracking-wider transition-colors"
              :class="selectedCategory === cat ? 'bg-ichigo-accent border-ichigo-accent text-white' : 'border-white/20 text-white/60 hover:border-white hover:text-white'"
            >
              {{ cat }}
            </button>
          </div>
          
          <!-- Products Grid -->
          <div v-if="filteredProducts.length > 0" :class="viewMode === 'grid' ? 'grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4' : 'space-y-4'">
            <ProductCard
              v-for="product in paginatedProducts"
              :key="product.id"
              :product="product"
              :layout="viewMode === 'list' ? 'list' : 'default'"
            />
          </div>
          
          <div v-else class="py-16 text-center">
            <v-icon icon="mdi-package-variant" size="64" class="text-white/20 mb-4" />
            <p class="text-white/60">No products found in this category</p>
          </div>
          
          <!-- Pagination -->
          <div v-if="totalPages > 1" class="flex justify-center gap-2 pt-8">
            <button
              @click="currentPage--"
              :disabled="currentPage === 1"
              class="w-10 h-10 border border-white/20 flex items-center justify-center text-white/60 hover:text-white hover:border-ichigo-accent transition-colors disabled:opacity-30"
            >
              <v-icon icon="mdi-chevron-left" />
            </button>
            
            <button
              v-for="page in displayedPages"
              :key="page"
              @click="currentPage = page"
              class="w-10 h-10 border font-display transition-colors"
              :class="currentPage === page 
                ? 'bg-ichigo-accent border-ichigo-accent text-white' 
                : 'border-white/20 text-white/60 hover:border-white hover:text-white'"
            >
              {{ page }}
            </button>
            
            <button
              @click="currentPage++"
              :disabled="currentPage === totalPages"
              class="w-10 h-10 border border-white/20 flex items-center justify-center text-white/60 hover:text-white hover:border-ichigo-accent transition-colors disabled:opacity-30"
            >
              <v-icon icon="mdi-chevron-right" />
            </button>
          </div>
        </div>
        
        <!-- Reviews Tab -->
        <div v-else-if="activeTab === 'reviews'" class="max-w-4xl">
          <div class="flex items-center gap-4 mb-8">
            <div class="text-center">
              <p class="font-display text-5xl text-white">{{ storeRating }}</p>
              <div class="flex text-ichigo-gold justify-center my-2">
                <v-icon
                  v-for="n in 5"
                  :key="n"
                  :icon="n <= Math.round(storeRating) ? 'mdi-star' : 'mdi-star-outline'"
                  size="20"
                />
              </div>
              <p class="text-white/60 text-sm">Based on {{ totalReviews }} reviews</p>
            </div>
          </div>
          
          <div class="space-y-6">
            <div
              v-for="review in storeReviews"
              :key="review.id"
              class="bg-ichigo-dark p-6 border border-white/10"
            >
              <div class="flex items-start gap-4">
                <img 
                  :src="review.userPhotoURL || 'https://via.placeholder.com/50'" 
                  class="w-12 h-12 object-cover border border-white/20"
                  :alt="review.userName"
                />
                <div class="flex-1">
                  <div class="flex items-center justify-between mb-2">
                    <div>
                      <p class="text-white font-medium">{{ review.userName }}</p>
                      <div class="flex text-ichigo-gold">
                        <v-icon
                          v-for="n in 5"
                          :key="n"
                          :icon="n <= review.rating ? 'mdi-star' : 'mdi-star-outline'"
                          size="14"
                        />
                      </div>
                    </div>
                    <span class="text-white/40 text-sm">{{ formatDate(review.createdAt) }}</span>
                  </div>
                  <p class="text-white/70">{{ review.text }}</p>
                  <p class="text-white/40 text-sm mt-2">Product: {{ review.productName }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- About Tab -->
        <div v-else-if="activeTab === 'about'" class="max-w-3xl">
          <div class="bg-ichigo-dark p-8 border border-white/10 space-y-8">
            <div>
              <h3 class="font-display text-xl text-white uppercase mb-4">About Store</h3>
              <p class="text-white/70 leading-relaxed">{{ storeInfo.description || 'No description available.' }}</p>
            </div>
            
            <div class="grid md:grid-cols-2 gap-6">
              <div>
                <h4 class="text-white font-medium mb-3 flex items-center gap-2">
                  <v-icon icon="mdi-map-marker" size="18" class="text-ichigo-accent" />
                  Location
                </h4>
                <p class="text-white/60">{{ storeInfo.location || 'Not specified' }}</p>
              </div>
              
              <div>
                <h4 class="text-white font-medium mb-3 flex items-center gap-2">
                  <v-icon icon="mdi-email" size="18" class="text-ichigo-accent" />
                  Email
                </h4>
                <p class="text-white/60">{{ storeInfo.email || 'Not provided' }}</p>
              </div>
              
              <div>
                <h4 class="text-white font-medium mb-3 flex items-center gap-2">
                  <v-icon icon="mdi-phone" size="18" class="text-ichigo-accent" />
                  Phone
                </h4>
                <p class="text-white/60">{{ storeInfo.phone || 'Not provided' }}</p>
              </div>
              
              <div v-if="storeInfo.website">
                <h4 class="text-white font-medium mb-3 flex items-center gap-2">
                  <v-icon icon="mdi-web" size="18" class="text-ichigo-accent" />
                  Website
                </h4>
                <a 
                  :href="storeInfo.website" 
                  target="_blank"
                  class="text-ichigo-accent hover:underline"
                >
                  {{ storeInfo.website }}
                </a>
              </div>
            </div>
            
            <div class="grid grid-cols-3 gap-4 pt-6 border-t border-white/10">
              <div class="text-center">
                <p class="font-display text-3xl text-ichigo-accent">{{ storeProducts.length }}</p>
                <p class="text-white/50 text-sm uppercase">Products</p>
              </div>
              <div class="text-center">
                <p class="font-display text-3xl text-ichigo-accent">{{ totalSales }}</p>
                <p class="text-white/50 text-sm uppercase">Sales</p>
              </div>
              <div class="text-center">
                <p class="font-display text-3xl text-ichigo-accent">{{ storeInfo.rating || '0.0' }}</p>
                <p class="text-white/50 text-sm uppercase">Rating</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProductsStore } from '@/stores/products'
import { useAuthStore } from '@/stores/auth'
import { useFollowsStore } from '@/stores/useFollowsStore'
import { useToast } from '@/composables/useToast'
import { db, doc, getDoc } from '@/firebase/config'

import ProductCard from '@/components/ProductCard.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'

const route = useRoute()
const router = useRouter()
const productsStore = useProductsStore()
const authStore = useAuthStore()
const followsStore = useFollowsStore()
const toast = useToast()

// State
const loading = ref(true)
const storeInfo = ref(null)
const storeProducts = ref([])
const storeReviews = ref([])
const activeTab = ref('home')
const sortBy = ref('newest')
const viewMode = ref('grid')
const selectedCategory = ref(null)
const currentPage = ref(1)
const productsPerPage = 20
const newArrivalsRef = ref(null)

// Tabs configuration
const tabs = [
  { id: 'home', name: 'Home' },
  { id: 'all', name: 'All Products' },
  { id: 'reviews', name: 'Reviews' },
  { id: 'about', name: 'About' }
]

// Get seller ID from route
const sellerId = computed(() => route.params.id)

// Computed
const isFollowing = computed(() => 
  followsStore.isFollowing(sellerId.value)
)

const trendingProducts = computed(() => {
  return [...storeProducts.value]
    .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
    .slice(0, 10)
})

const newArrivals = computed(() => {
  return [...storeProducts.value]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10)
})

const bestSellers = computed(() => {
  return [...storeProducts.value]
    .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
    .slice(0, 8)
})

const saleProducts = computed(() => {
  return storeProducts.value.filter(p => p.salePrice || p.discount > 0)
})

const availableCategories = computed(() => {
  const cats = new Set(storeProducts.value.map(p => p.category))
  return Array.from(cats)
})

const filteredProducts = computed(() => {
  let filtered = [...storeProducts.value]
  
  if (selectedCategory.value) {
    filtered = filtered.filter(p => p.category === selectedCategory.value)
  }
  
  switch (sortBy.value) {
    case 'price-low':
      filtered.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price))
      break
    case 'price-high':
      filtered.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price))
      break
    case 'popular':
      filtered.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
      break
    case 'newest':
    default:
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }
  
  return filtered
})

const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * productsPerPage
  return filteredProducts.value.slice(start, start + productsPerPage)
})

const totalPages = computed(() => 
  Math.ceil(filteredProducts.value.length / productsPerPage)
)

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

const totalSales = computed(() => {
  return storeProducts.value.reduce((sum, p) => sum + (p.soldCount || 0), 0)
})

const storeRating = computed(() => {
  if (storeReviews.value.length === 0) return 0
  const sum = storeReviews.value.reduce((acc, r) => acc + r.rating, 0)
  return (sum / storeReviews.value.length).toFixed(1)
})

const totalReviews = computed(() => storeReviews.value.length)

// Methods
const fetchStoreData = async () => {
  loading.value = true
  
  try {
    // 1. Fetch Store Info from Firebase Firestore (PUBLIC - no auth required)
    const userDocRef = doc(db, 'users', sellerId.value)
    const userDocSnap = await getDoc(userDocRef)
    
    if (userDocSnap.exists()) {
      const userData = userDocSnap.data()
      
      storeInfo.value = {
        name: userData.storeName || userData.displayName || 'Unknown Store',
        description: userData.storeDescription || 'Welcome to our store!',
        photoURL: userData.profilePictureUrl || '',
        bannerURL: userData.bannerUrl || '',
        location: userData.storeLocation || '',
        email: userData.storeEmail || userData.email || '',
        phone: userData.storePhone || '',
        website: userData.storeWebsite || '',
        rating: userData.storeRating || 0
      }
    } else {
      storeInfo.value = null
      loading.value = false
      return
    }
    
    // 2. Fetch store products (public read, no auth required)
    const result = await productsStore.fetchProducts({ 
      sellerId: sellerId.value 
    })
    
    if (result.success) {
      storeProducts.value = result.products
    }
    
    // 3. Fetch followed stores ONLY if authenticated
    if (authStore.isAuthenticated && authStore.user?.uid) {
      try {
        await followsStore.fetchFollowedSellers(authStore.user.uid)
      } catch (err) {
        console.warn('Failed to fetch follows:', err)
      }
    }
    
    storeReviews.value = []
    
  } catch (err) {
    console.error('Error fetching store:', err)
    toast.error('Failed to load store data')
  } finally {
    loading.value = false
  }
}

const redirectToLogin = () => {
  router.push('/login')
}

const handleToggleFollow = async () => {
  if (!authStore.isAuthenticated) {
    toast.error('Please login to follow stores')
    router.push('/login')
    return
  }

  const result = await followsStore.toggleFollow(
    authStore.user.uid,
    sellerId.value
  )

  if (result.success) {
    toast.success(
      isFollowing.value ? 'Now following store!' : 'Unfollowed store'
    )
  } else {
    toast.error(result.error || 'Failed to update follow status')
  }
}

const scrollNewArrivals = (direction) => {
  if (!newArrivalsRef.value) return
  const scrollAmount = 300
  newArrivalsRef.value.scrollBy({
    left: direction === 'left' ? -scrollAmount : scrollAmount,
    behavior: 'smooth'
  })
}

const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

// Watch for route changes
watch(() => route.params.id, (newId) => {
  if (newId) {
    fetchStoreData()
  }
}, { immediate: true })

// Reset pagination when filters change
watch([selectedCategory, sortBy], () => {
  currentPage.value = 1
})
</script>

<style scoped>
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
</style>
<template>
  <div>
    <!-- Hero Section -->
    <section ref="heroRef" class="relative min-h-screen flex items-center justify-center overflow-hidden">
      <!-- Video Background -->
      <div class="absolute inset-0">
        <video
          autoplay
          muted
          loop
          playsinline
          class="w-full h-full object-cover"
          poster="https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=1920&q=80"
        >
          <source
            src="https://www.zicabella.com/cdn/shop/videos/c/vp/c7dafd2b14fe444cb66ab177e193c78c/c7dafd2b14fe444cb66ab177e193c78c.HD-1080p-7.2Mbps-56548718.mp4?v=0"
            type="video/mp4"
          />
          <img
            src="https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=1920&q=80"
            class="w-full h-full object-cover"
            alt="Hero Background"
          />
        </video>
        <div class="absolute inset-0 bg-gradient-to-b from-ichigo-black/50 via-transparent to-ichigo-black" />
        <div class="absolute inset-0 bg-ichigo-black/40" />
      </div>
      
      <!-- Content -->
      <div class="relative z-10 container-custom text-center py-32">
        <div class="hero-content">
          <span class="text-ichigo-accent font-display text-sm tracking-widest uppercase mb-6 block hero-subtitle">
            Premium Anime Streetwear
          </span>
          <h1 class="font-display text-5xl md:text-7xl lg:text-9xl font-bold text-white uppercase tracking-wider mb-6 hero-title">
            Sndrkyt<br><span class="text-ichigo-accent">Drop</span>
          </h1>
          <p class="text-white/70 text-lg md:text-xl max-w-2xl mx-auto mb-10 hero-description">
            Limited edition collection inspired by the legendary warriors. 
            Bold designs. Premium quality. Wear your passion.
          </p>
          <div class="flex flex-col sm:flex-row gap-4 justify-center hero-buttons">
            <router-link 
              to="/shop"
              class="btn-primary inline-flex items-center justify-center"
            >
              Shop Now
              <v-icon icon="mdi-arrow-right" class="ml-2" />
            </router-link>
            <router-link 
              to="/about"
              class="btn-secondary inline-flex items-center justify-center"
            >
              Our Story
            </router-link>
          </div>
        </div>
      </div>
      
      <!-- Scroll Indicator -->
      <div class="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
        <v-icon icon="mdi-chevron-down" size="32" class="text-white/50" />
      </div>
    </section>
    
    <!-- Marquee -->
    <Marquee>
      <v-icon icon="mdi-lightning-bolt" class="mr-2" />
      NEW DROP ALERT • Sndrkyt COLLECTION • LIMITED EDITION • FREE SHIPPING OVER $100 •
    </Marquee>
    
    <!-- Featured Products -->
    <section class="section-padding bg-ichigo-black">
      <div class="container-custom">
        <SectionTitle
          subtitle="Latest Arrivals"
          highlight="Featured"
          title="Products"
          description="Discover our most popular pieces from the latest collection"
        />
        
        <div v-if="productsStore.loading" class="py-20">
          <LoadingSpinner text="Loading products..." />
        </div>
        
        <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          <ProductCard
            v-for="product in featuredProducts"
            :key="product.id"
            :product="product"
            class="product-card"
          />
        </div>
        
        <div class="text-center mt-12">
          <router-link 
            to="/shop"
            class="btn-secondary inline-flex items-center"
          >
            View All Products
            <v-icon icon="mdi-arrow-right" class="ml-2" />
          </router-link>
        </div>
      </div>
    </section>
    
    <!-- Collection Banner -->
    <section class="relative py-32 overflow-hidden">
      <div class="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=1920&q=80"
          class="w-full h-full object-cover"
          alt="Collection"
        />
        <div class="absolute inset-0 bg-ichigo-black/70" />
      </div>
      
      <div class="relative z-10 container-custom">
        <div class="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span class="text-ichigo-accent font-display text-sm tracking-widest uppercase mb-4 block">
              New Collection
            </span>
            <h2 class="font-display text-4xl md:text-6xl font-bold text-white uppercase mb-6">
              The Sndrkyt<br>Collection
            </h2>
            <p class="text-white/70 mb-8">
              Inspired by the legendary warriors of anime lore, our Sndrkyt collection 
              features bold designs, premium materials, and meticulous craftsmanship. 
              Each piece tells a story of power, loyalty, and style.
            </p>
            <div class="flex gap-4">
              <router-link 
                to="/shop/Sndrkyt"
                class="btn-primary"
              >
                Shop Collection
              </router-link>
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <img
              src="https://www.zicabella.com/cdn/shop/files/tshirt-premium-cotton-washed-black-back-print-relaxed.jpg?v=1768935029&width=1200"
              class="w-full aspect-[3/4] object-cover"
              alt="Collection 1"
            />
            <img
              src="https://www.zicabella.com/cdn/shop/files/tshirt-cotton-green-acid-wash-streetwear-tee.jpg?v=1767098583&width=1200"
              class="w-full aspect-[3/4] object-cover mt-8"
              alt="Collection 2"
            />
          </div>
        </div>
      </div>
    </section>
    
    <!-- Categories Section - FIXED -->
    <section class="section-padding bg-ichigo-black">
      <div class="container-custom">
        <SectionTitle
          subtitle="Browse By"
          highlight="Category"
          title=""
          show-line
        />
        
        <!-- Loading State -->
        <div v-if="productsStore.loading" class="py-20 text-center">
          <LoadingSpinner text="Loading categories..." />
        </div>
        
        <!-- Empty State -->
        <div v-else-if="displayCategories.length === 0" class="py-20 text-center">
          <v-icon icon="mdi-folder-open-outline" size="64" class="text-white/30 mb-4" />
          <p class="text-white/60">No categories found</p>
          <p class="text-white/40 text-sm mt-2">Add products with categories to see them here</p>
        </div>
        
        <!-- Categories Grid -->
        <div v-else class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <router-link
            v-for="category in displayCategories"
            :key="category.name"
            :to="category.path"
            class="group relative aspect-square overflow-hidden"
          >
            <img
              :src="category.image"
              class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              :alt="category.name"
              @error="handleImageError($event, category.name)"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-ichigo-black via-ichigo-black/50 to-transparent" />
            <div class="absolute bottom-0 left-0 right-0 p-6">
              <h3 class="font-display text-xl text-white uppercase tracking-wider group-hover:text-ichigo-accent transition-colors">
                {{ category.name }}
              </h3>
              <p class="text-white/60 text-sm mt-1">{{ category.count }} Products</p>
            </div>
          </router-link>
        </div>
      </div>
    </section>
    
    <!-- Features -->
    <section class="py-20 bg-ichigo-dark">
      <div class="container-custom">
        <div class="grid md:grid-cols-4 gap-8">
          <div 
            v-for="feature in features" 
            :key="feature.title"
            class="text-center"
          >
            <div class="w-16 h-16 bg-ichigo-accent/10 flex items-center justify-center mx-auto mb-4">
              <v-icon :icon="feature.icon" size="32" class="text-ichigo-accent" />
            </div>
            <h3 class="font-display text-white uppercase tracking-wider mb-2">{{ feature.title }}</h3>
            <p class="text-white/60 text-sm">{{ feature.description }}</p>
          </div>
        </div>
      </div>
    </section>
    
    <!-- Testimonials -->
    <section class="section-padding bg-ichigo-black">
      <div class="container-custom">
        <SectionTitle
          subtitle="What They Say"
          highlight="Customer"
          title="Reviews"
        />
        
        <div class="grid md:grid-cols-3 gap-6">
          <div
            v-for="review in testimonials"
            :key="review.name"
            class="bg-ichigo-dark p-8 border border-white/10"
          >
            <div class="flex text-ichigo-gold mb-4">
              <v-icon 
                v-for="n in 5" 
                :key="n"
                :icon="n <= review.rating ? 'mdi-star' : 'mdi-star-outline'"
                size="18"
              />
            </div>
            <p class="text-white/70 mb-6">"{{ review.text }}"</p>
            <div class="flex items-center">
              <img :src="review.avatar" class="w-12 h-12 object-cover mr-4" :alt="review.name" />
              <div>
                <p class="text-white font-medium">{{ review.name }}</p>
                <p class="text-white/50 text-sm">{{ review.location }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    
    <!-- Official Partners & Sponsors -->
    <section class="section-padding bg-ichigo-dark relative overflow-hidden">
      <div class="absolute inset-0 opacity-5">
        <div class="absolute inset-0" style="background-image: radial-gradient(circle at 2px 2px, white 1px, transparent 0); background-size: 40px 40px;"></div>
      </div>
      
      <div class="container-custom relative z-10">
        <div class="text-center mb-16">
          <span class="text-ichigo-accent font-display text-sm tracking-widest uppercase mb-4 block">
            Trusted By Industry Leaders
          </span>
          <h2 class="font-display text-3xl md:text-5xl font-bold text-white uppercase mb-4">
            Official Partners & Sponsors
          </h2>
          <p class="text-white/60 max-w-2xl mx-auto">
            Proudly collaborating with world-class brands to bring you the finest streetwear experience
          </p>
        </div>
        
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 items-center">
          <div
            v-for="sponsor in sponsors"
            :key="sponsor.name"
            class="group relative"
          >
            <div class="bg-ichigo-black/50 border border-white/10 p-8 hover:border-ichigo-accent/50 transition-all duration-500 hover:bg-ichigo-black/80">
              <div class="aspect-[3/2] flex items-center justify-center relative overflow-hidden">
                <div class="text-center">
                  <v-icon 
                    :icon="sponsor.icon" 
                    size="48" 
                    class="text-white/40 group-hover:text-ichigo-accent transition-colors duration-500 mb-3"
                  />
                  <p class="font-display text-white/60 text-sm uppercase tracking-wider group-hover:text-white transition-colors">
                    {{ sponsor.name }}
                  </p>
                </div>
                <div class="absolute inset-0 bg-ichigo-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </div>
            </div>
            
            <div v-if="sponsor.tier" class="absolute -top-3 left-1/2 -translate-x-1/2">
              <span class="bg-ichigo-accent text-ichigo-black text-xs font-display uppercase tracking-wider px-3 py-1">
                {{ sponsor.tier }}
              </span>
            </div>
          </div>
        </div>
        
        <div class="mt-16 text-center">
          <div class="inline-flex items-center gap-8 p-8 border border-white/10 bg-ichigo-black/30">
            <div class="text-left">
              <h3 class="font-display text-white uppercase text-xl mb-2">Become a Partner</h3>
              <p class="text-white/60 text-sm">Join our growing network of premium brands</p>
            </div>
            <router-link 
              to="/partners"
              class="btn-primary whitespace-nowrap"
            >
              Apply Now
              <v-icon icon="mdi-arrow-right" class="ml-2" />
            </router-link>
          </div>
        </div>
      </div>
    </section>
    
    <!-- Newsletter CTA -->
    <section class="py-20 bg-ichigo-accent">
      <div class="container-custom text-center">
        <h2 class="font-display text-3xl md:text-5xl font-bold text-white uppercase mb-4">
          Join The Sndrkyt
        </h2>
        <p class="text-white/80 mb-8 max-w-xl mx-auto">
          Subscribe for exclusive drops, early access to new collections, and member-only discounts.
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
          <input
            v-model="email"
            type="email"
            placeholder="Enter your email"
            class="flex-1 bg-white text-ichigo-black px-4 py-3 outline-none"
          />
          <button 
            @click="subscribe"
            class="bg-ichigo-black text-white px-8 py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
          >
            Subscribe
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useProductsStore } from '@/stores/products'
import { useToast } from '@/composables/useToast'
import { useScrollAnimation } from '@/composables/useScrollAnimation'
import gsap from 'gsap'

import Marquee from '@/components/Marquee.vue'
import SectionTitle from '@/components/SectionTitle.vue'
import ProductCard from '@/components/ProductCard.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'

const productsStore = useProductsStore()
const toast = useToast()
const { fadeInUp, staggerChildren } = useScrollAnimation()

const heroRef = ref(null)
const email = ref('')

// Fallback categories if store is empty
const fallbackCategories = [
  { name: 'Hoodies', path: '/shop/hoodies', image: 'https://www.zicabella.com/cdn/shop/files/high-quality-jacket-cotton-black-comfortable-fit-casual.jpg?v=1769869419&width=1200', count: 0 },
  { name: 'T-Shirts', path: '/shop/tshirts', image: 'https://www.zicabella.com/cdn/shop/files/tshirt-cotton-green-art-graphic-oversized.jpg?v=1767098583&width=1200', count: 0 },
  { name: 'Accessories', path: '/shop/accessories', image: 'https://images.unsplash.com/photo-1521369909029-2afed882baee?w=600&q=80', count: 0 },
  { name: 'Outerwear', path: '/shop/outerwear', image: 'https://www.zicabella.com/cdn/shop/files/shirt-banana-crepe-black-casual-oversized-street.png?v=1767099697&width=1200', count: 0 }
]

// FIXED: Computed categories with fallback
const displayCategories = computed(() => {
  const storeCategories = productsStore.dynamicCategories
  if (storeCategories && storeCategories.length > 0) {
    return storeCategories
  }
  
  // Return fallback if store is empty
  return fallbackCategories
})

// Features
const features = [
  { icon: 'mdi-truck-fast', title: 'Free Shipping', description: 'On orders over $100' },
  { icon: 'mdi-shield-check', title: 'Secure Payment', description: '100% secure checkout' },
  { icon: 'mdi-refresh', title: 'Easy Returns', description: '30-day return policy' },
  { icon: 'mdi-headset', title: '24/7 Support', description: 'Dedicated support team' }
]

// Testimonials
const testimonials = [
  {
    name: 'John Fritz Izar',
    location: 'Los Angeles, CA',
    avatar: 'https://autoluxinventory.vercel.app/assets/fritzzzz-BqsaNXkL.png',
    rating: 5,
    text: 'The quality is insane! The Sndrkyt hoodie is now my favorite piece. The attention to detail and the fabric quality are top-notch.'
  },
  {
    name: 'Sandra Kate Gudez',
    location: 'Manila, Philippines',
    avatar: 'https://autoluxinventory.vercel.app/assets/sandzzzz-9BMmvsJZ.png',
    rating: 5,
    text: 'Finally, anime streetwear that actually looks good! Fast shipping to the Philippines and the packaging was premium.'
  },
  {
    name: 'Barry Diaz',
    location: 'London, UK',
    avatar: 'https://media.licdn.com/dms/image/v2/D5603AQHNshzpXhdGDg/profile-displayphoto-scale_400_400/B56ZwM6hVVIoAg-/0/1769743194321?e=1775692800&v=beta&t=mgWJpM4Mo_Yfdtk5KzPKl654IvehkHB5pzurlLMlOv4',
    rating: 5,
    text: 'Customer service was amazing when I had sizing questions. The fit is perfect and the design gets compliments everywhere! :);'
  }
]

// Sponsors
const sponsors = [
  { name: 'Nike', icon: 'mdi-alpha-n', tier: 'Platinum' },
  { name: 'Adidas', icon: 'mdi-alpha-a', tier: null },
  { name: 'Supreme', icon: 'mdi-alpha-s', tier: 'Gold' },
  { name: 'Off-White', icon: 'mdi-alpha-o', tier: null },
  { name: 'BAPE', icon: 'mdi-alpha-b', tier: 'Gold' },
  { name: 'Stüssy', icon: 'mdi-alpha-s-circle', tier: null }
]

// Computed
const featuredProducts = computed(() => {
  return productsStore.featuredProducts.slice(0, 8)
})

// Methods
const subscribe = () => {
  if (!email.value) {
    toast.error('Please enter your email')
    return
  }
  toast.success('Thank you for subscribing!')
  email.value = ''
}

const handleImageError = (event, categoryName) => {
  // Fallback image on error
  const fallbacks = {
    'hoodies': 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=600&q=80',
    't-shirts': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80',
    'tshirts': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80',
    'accessories': 'https://images.unsplash.com/photo-1521369909029-2afed882baee?w=600&q=80',
    'outerwear': 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80',
    'shirts': 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80',
    'sneakers': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
    'shoes': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80'
  }
  
  event.target.src = fallbacks[categoryName.toLowerCase()] || 
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80'
}

// Watch for products changes to debug
watch(() => productsStore.products, (newProducts) => {
  console.log('Categories available:', productsStore.dynamicCategories)
}, { immediate: true })

// Lifecycle
onMounted(async () => {
  // Fetch products with force refresh to ensure categories load
  const result = await productsStore.fetchProducts({ 
    isActive: true, 
    limit: 100 // Fetch more to ensure we get all categories
  }, { 
    forceRefresh: true 
  })
  
  // Hero animations
  gsap.from('.hero-subtitle', {
    opacity: 0,
    y: 30,
    duration: 0.8,
    delay: 0.2,
    ease: 'power3.out'
  })
  
  gsap.from('.hero-title', {
    opacity: 0,
    y: 50,
    duration: 1,
    delay: 0.4,
    ease: 'power3.out'
  })
  
  gsap.from('.hero-description', {
    opacity: 0,
    y: 30,
    duration: 0.8,
    delay: 0.6,
    ease: 'power3.out'
  })
  
  gsap.from('.hero-buttons', {
    opacity: 0,
    y: 30,
    duration: 0.8,
    delay: 0.8,
    ease: 'power3.out'
  })
  
  // Product cards animation
  gsap.from('.product-card', {
    scrollTrigger: {
      trigger: '.product-card',
      start: 'top 85%'
    },
    opacity: 0,
    y: 50,
    duration: 0.6,
    stagger: 0.1,
    ease: 'power3.out'
  })
})
</script>
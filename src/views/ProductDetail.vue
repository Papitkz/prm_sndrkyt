<template>
  <div class="min-h-screen bg-ichigo-black">
    <!-- Breadcrumb -->
    <div class="bg-ichigo-dark py-4">
      <div class="container-custom">
        <nav class="flex items-center text-sm text-white/60">
          <router-link to="/" class="hover:text-ichigo-accent transition-colors">Home</router-link>
          <v-icon icon="mdi-chevron-right" size="16" class="mx-2" />
          <router-link to="/shop" class="hover:text-ichigo-accent transition-colors">Shop</router-link>
          <v-icon icon="mdi-chevron-right" size="16" class="mx-2" />
          <span class="text-white">{{ product?.name || 'Product' }}</span>
        </nav>
      </div>
    </div>
    
    <!-- Loading State -->
    <div v-if="productsStore.loading" class="py-32">
      <LoadingSpinner text="Loading product..." />
    </div>
    
    <!-- Product Not Found -->
    <div v-else-if="!product" class="py-32 text-center">
      <v-icon icon="mdi-package-variant" size="64" class="text-white/20 mb-4" />
      <h2 class="font-display text-2xl text-white mb-2">Product Not Found</h2>
      <p class="text-white/60 mb-6">The product you're looking for doesn't exist.</p>
      <router-link 
        to="/shop"
        class="bg-ichigo-accent text-white px-6 py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
      >
        Back to Shop
      </router-link>
    </div>
    
    <!-- Product Content -->
    <div v-else class="container-custom py-12">
      <div class="grid lg:grid-cols-2 gap-12">
        <!-- Image Gallery with Auto-Slideshow -->
        <div>
          <!-- Main Image with Auto-Slideshow -->
          <div class="relative aspect-square bg-ichigo-dark mb-4 overflow-hidden group">
            <!-- Slideshow Images -->
            <div class="relative w-full h-full">
              <transition-group name="fade-slide">
                <img
                  v-for="(image, index) in productImages"
                  :key="image + index"
                  v-show="currentImageIndex === index"
                  :src="image"
                  class="absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-in-out"
                  :class="{ 'scale-105': isHovering }"
                  :alt="product.name"
                  @mouseenter="isHovering = true"
                  @mouseleave="isHovering = false"
                />
              </transition-group>
            </div>
            
            <!-- Navigation Arrows -->
            <button
              v-if="productImages.length > 1"
              @click="prevImage"
              class="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 hover:bg-ichigo-accent text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
            >
              <v-icon icon="mdi-chevron-left" size="24" />
            </button>
            <button
              v-if="productImages.length > 1"
              @click="nextImage"
              class="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 hover:bg-ichigo-accent text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
            >
              <v-icon icon="mdi-chevron-right" size="24" />
            </button>
            
            <!-- Image Indicators -->
            <div 
              v-if="productImages.length > 1"
              class="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2"
            >
              <button
                v-for="(_, index) in productImages"
                :key="index"
                @click="goToImage(index)"
                class="w-2 h-2 rounded-full transition-all duration-300"
                :class="currentImageIndex === index ? 'bg-ichigo-accent w-6' : 'bg-white/50 hover:bg-black'"
              />
            </div>
            
            <!-- Auto-play Status Indicator -->
            <button
              v-if="productImages.length > 1"
              @click="toggleAutoPlay"
              class="absolute top-4 right-4 w-10 h-10 bg-black/50 hover:bg-ichigo-accent text-white flex items-center justify-center transition-all duration-300"
            >
              <v-icon :icon="isAutoPlaying ? 'mdi-pause' : 'mdi-play'" size="18" />
            </button>
            
            <!-- Badges -->
            <div class="absolute top-4 left-4 flex flex-col gap-2">
              <span v-if="product.isNew" class="badge-new">New</span>
              <span v-if="product.salePrice" class="badge-sale">
                -{{ Math.round((1 - product.salePrice / product.price) * 100) }}%
              </span>
              <span v-if="product.stock === 0" class="badge-sold-out">Sold Out</span>
            </div>
          </div>
          
          <!-- Thumbnails with Active State -->
          <div v-if="productImages.length > 1" class="flex gap-2 overflow-x-auto pb-2">
            <button
              v-for="(image, index) in productImages"
              :key="index"
              @click="goToImage(index)"
              class="w-20 h-20 border-2 flex-shrink-0 overflow-hidden transition-all duration-300 relative"
              :class="currentImageIndex === index ? 'border-ichigo-accent ring-2 ring-ichigo-accent/30' : 'border-white/20 hover:border-white/50'"
            >
              <img :src="image" class="w-full h-full object-cover" />
              <div 
                v-if="currentImageIndex === index"
                class="absolute inset-0 bg-ichigo-accent/10"
              />
            </button>
          </div>
        </div>
        
        <!-- Product Info -->
        <div>
          <!-- Store Info -->
          <div v-if="seller" class="flex items-center gap-3 mb-4 p-3 bg-ichigo-dark/50 border border-white/10">
            <img 
              :src="seller.photoURL || 'https://via.placeholder.com/40'" 
              class="w-10 h-10 object-cover border border-white/20"
              :alt="seller.displayName"
            />
            <div class="flex-1">
              <p class="text-white text-sm font-medium">{{ seller.displayName || 'Unknown Store' }}</p>
              <div class="flex items-center gap-2 text-xs text-white/60">
                <v-icon icon="mdi-store" size="14" />
                <span>Official Store</span>
                <span v-if="seller.totalSales" class="text-ichigo-accent">
                  {{ seller.totalSales }} sales
                </span>
              </div>
            </div>
            <router-link 
              v-if="seller.id"
              :to="`/store/${seller.id}`"
              class="text-ichigo-accent text-sm hover:underline"
            >
              View Store
            </router-link>
          </div>
          
          <!-- Category -->
          <p class="text-ichigo-accent text-sm uppercase tracking-wider mb-2">
            {{ product.category }}
          </p>
          
          <!-- Name -->
          <h1 class="font-display text-3xl md:text-4xl text-white mb-4">
            {{ product.name }}
          </h1>
          
          <!-- Rating -->
          <div class="flex items-center gap-3 mb-6">
            <div class="flex text-ichigo-gold">
              <v-icon
                v-for="n in 5"
                :key="n"
                :icon="n <= Math.round(reviewsStore.averageRating) ? 'mdi-star' : 'mdi-star-outline'"
                size="18"
              />
            </div>
            <span class="text-white/60">{{ reviewsStore.averageRating.toFixed(1) }} out of 5</span>
            <button @click="scrollToReviews" class="text-ichigo-accent hover:underline">
              {{ reviewsStore.reviewsCount }} reviews
            </button>
          </div>
          
          <!-- Price -->
          <div class="flex items-center gap-4 mb-6">
            <span class="font-display text-3xl text-ichigo-accent">
              {{ currencyStore.formatPrice(product.salePrice || product.price) }}
            </span>
            <span v-if="product.salePrice" class="text-white/40 line-through text-xl">
              {{ currencyStore.formatPrice(product.price) }}
            </span>
          </div>
          
          <!-- Short Description -->
          <p class="text-white/70 mb-8">
            {{ product.shortDescription || product.description }}
          </p>
          
          <!-- Size Selection -->
          <div v-if="product.sizes?.length > 0" class="mb-6">
            <div class="flex items-center justify-between mb-3">
              <label class="text-white font-medium">Select Size</label>
              <button @click="showSizeGuide = true" class="text-ichigo-accent text-sm hover:underline">
                Size Guide
              </button>
            </div>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="size in product.sizes"
                :key="size"
                @click="selectedSize = size"
                class="w-14 h-14 border font-display transition-all"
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
            <label class="text-white font-medium mb-3 block">Quantity</label>
            <div class="flex items-center border border-white/20 w-fit">
              <button
                @click="quantity = Math.max(1, quantity - 1)"
                class="w-12 h-12 flex items-center justify-center text-white/60 hover:text-white hover:bg-ichigo-accent transition-colors"
              >
                <v-icon icon="mdi-minus" size="18" />
              </button>
              <span class="w-16 text-center text-white text-lg">{{ quantity }}</span>
              <button
                @click="quantity = Math.min(product.stock, quantity + 1)"
                :disabled="quantity >= product.stock"
                class="w-12 h-12 flex items-center justify-center text-white/60 hover:text-white hover:bg-ichigo-accent transition-colors disabled:opacity-30"
              >
                <v-icon icon="mdi-plus" size="18" />
              </button>
            </div>
          </div>
          
          <!-- Stock Status -->
          <div class="flex items-center gap-2 mb-6">
            <v-icon 
              :icon="product.stock > 0 ? 'mdi-check-circle' : 'mdi-close-circle'"
              :class="product.stock > 0 ? 'text-green-500' : 'text-red-500'"
              size="20"
            />
            <span :class="product.stock > 0 ? 'text-green-500' : 'text-red-500'">
              {{ product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock' }}
            </span>
          </div>
          
          <!-- Delivery Estimate -->
          <div class="flex items-center gap-2 text-white/60 mb-8">
            <v-icon icon="mdi-truck-delivery-outline" size="20" />
            <span>Estimated delivery: {{ product.estimatedDelivery || '7-14 business days' }}</span>
          </div>
          
          <!-- Actions -->
          <div class="flex gap-4 mb-8">
            <button
              @click="addToCart"
              :disabled="product.stock === 0 || (product.sizes?.length > 0 && !selectedSize)"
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
          
          <!-- Product Details -->
          <div class="border-t border-white/10 pt-8">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <p class="text-white/50 text-sm mb-1">SKU</p>
                <p class="text-white">{{ product.sku || 'N/A' }}</p>
              </div>
              <div>
                <p class="text-white/50 text-sm mb-1">Category</p>
                <p class="text-white capitalize">{{ product.category }}</p>
              </div>
              <div>
                <p class="text-white/50 text-sm mb-1">Material</p>
                <p class="text-white">{{ product.material || 'Premium Cotton' }}</p>
              </div>
              <div>
                <p class="text-white/50 text-sm mb-1">Weight</p>
                <p class="text-white">{{ product.weight || '0.5 kg' }}</p>
              </div>
            </div>
          </div>
          
          <!-- Share -->
          <div class="flex items-center gap-4 mt-8 pt-8 border-t border-white/10">
            <span class="text-white/60">Share:</span>
            <button
              v-for="social in socials"
              :key="social.name"
              @click="shareProduct(social.name)"
              class="w-10 h-10 bg-ichigo-dark flex items-center justify-center text-white/60 hover:text-white hover:bg-ichigo-accent transition-colors"
            >
              <v-icon :icon="social.icon" size="18" />
            </button>
          </div>
        </div>
      </div>
      
      <!-- Tabs Section -->
      <div class="mt-16">
        <div class="flex border-b border-white/10">
          <button
            v-for="tab in tabsList"
            :key="tab.id"
            @click="activeTab = tab.id"
            class="px-6 py-4 font-display uppercase tracking-wider transition-colors"
            :class="activeTab === tab.id ? 'text-ichigo-accent border-b-2 border-ichigo-accent' : 'text-white/60 hover:text-white'"
          >
            {{ tab.name }}
          </button>
        </div>
        
        <div class="py-8">
          <!-- Description Tab -->
          <div v-if="activeTab === 'description'" class="text-white/70 max-w-4xl">
            <div class="grid md:grid-cols-3 gap-8">
              <!-- Full Description -->
              <div class="md:col-span-2">
                <h4 class="text-white font-display text-xl uppercase mb-4">Product Description</h4>
                <div class="prose prose-invert max-w-none">
                  <p class="mb-4 whitespace-pre-line">{{ product.fullDescription || product.description }}</p>
                </div>
                
                <h4 class="text-white font-medium mb-4 mt-8">Features</h4>
                <ul class="grid grid-cols-2 gap-2">
                  <li 
                    v-for="(feature, index) in product.features || defaultFeatures" 
                    :key="index"
                    class="flex items-center gap-2 text-white/70"
                  >
                    <v-icon icon="mdi-check-circle" size="16" class="text-ichigo-accent" />
                    {{ feature }}
                  </li>
                </ul>
              </div>
              
              <!-- Store Policy -->
              <div class="bg-ichigo-dark p-6 border border-white/10">
                <h4 class="text-white font-display uppercase mb-4">Store Policy</h4>
                <ul class="space-y-3 text-sm">
                  <li class="flex items-start gap-2">
                    <v-icon icon="mdi-refresh" size="16" class="text-ichigo-accent mt-0.5" />
                    <span>30-day return policy</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <v-icon icon="mdi-shield-check" size="16" class="text-ichigo-accent mt-0.5" />
                    <span>Authenticity guaranteed</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <v-icon icon="mdi-truck-fast" size="16" class="text-ichigo-accent mt-0.5" />
                    <span>Fast shipping worldwide</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <v-icon icon="mdi-headset" size="16" class="text-ichigo-accent mt-0.5" />
                    <span>24/7 customer support</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          
          <!-- Reviews Tab -->
          <div v-else-if="activeTab === 'reviews'" id="reviews" ref="reviewsSection">
            <div class="grid md:grid-cols-3 gap-8">
              <!-- Rating Summary -->
              <div class="bg-ichigo-dark p-6 border border-white/10">
                <h3 class="font-display text-white uppercase mb-4">Customer Reviews</h3>
                <div class="text-center mb-6">
                  <p class="font-display text-5xl text-white mb-2">{{ reviewsStore.averageRating.toFixed(1) }}</p>
                  <div class="flex justify-center text-ichigo-gold mb-2">
                    <v-icon
                      v-for="n in 5"
                      :key="n"
                      :icon="n <= Math.round(reviewsStore.averageRating) ? 'mdi-star' : 'mdi-star-outline'"
                      size="20"
                    />
                  </div>
                  <p class="text-white/60">Based on {{ reviewsStore.reviewsCount }} reviews</p>
                </div>
                
                <!-- Rating Breakdown -->
                <div class="space-y-2">
                  <div v-for="star in 5" :key="star" class="flex items-center gap-2">
                    <span class="text-white/60 text-sm w-8">{{ 6 - star }} star</span>
                    <div class="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div 
                        class="h-full bg-ichigo-accent rounded-full"
                        :style="{ width: `${getRatingPercentage(6 - star)}%` }"
                      />
                    </div>
                    <span class="text-white/60 text-sm w-8 text-right">
                      {{ getRatingCount(6 - star) }}
                    </span>
                  </div>
                </div>
                
                <!-- Write Review Button -->
                <button
                  v-if="authStore.isAuthenticated && canReview"
                  @click="showReviewForm = true"
                  class="w-full mt-6 bg-ichigo-accent text-white py-3 font-display uppercase text-sm hover:bg-black hover:text-ichigo-black transition-colors"
                >
                  Write a Review
                </button>
                <router-link
                  v-else-if="!authStore.isAuthenticated"
                  to="/login"
                  class="block w-full mt-6 text-center border border-white/20 text-white py-3 font-display uppercase text-sm hover:border-ichigo-accent hover:text-ichigo-accent transition-colors"
                >
                  Login to Review
                </router-link>
              </div>
              
              <!-- Review List -->
              <div class="md:col-span-2 space-y-6">
                <!-- Review Form -->
                <div v-if="showReviewForm" class="bg-ichigo-dark p-6 border border-white/10 mb-6">
                  <h4 class="text-white font-display uppercase mb-4">Write Your Review</h4>
                  <form @submit.prevent="submitReview" class="space-y-4">
                    <!-- Rating Input -->
                    <div>
                      <label class="text-white/60 text-sm mb-2 block">Your Rating</label>
                      <div class="flex gap-1">
                        <button
                          v-for="n in 5"
                          :key="n"
                          type="button"
                          @click="newReview.rating = n"
                          class="text-ichigo-gold hover:scale-110 transition-transform"
                        >
                          <v-icon
                            :icon="n <= newReview.rating ? 'mdi-star' : 'mdi-star-outline'"
                            size="28"
                          />
                        </button>
                      </div>
                    </div>
                    
                    <!-- Review Text -->
                    <div>
                      <label class="text-white/60 text-sm mb-2 block">Your Review</label>
                      <textarea
                        v-model="newReview.text"
                        rows="4"
                        placeholder="Share your experience with this product..."
                        class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors resize-none"
                        required
                      />
                    </div>
                    
                    <!-- Pros/Cons -->
                    <div class="grid md:grid-cols-2 gap-4">
                      <div>
                        <label class="text-white/60 text-sm mb-2 block">Pros (optional)</label>
                        <input
                          v-model="newReview.pros"
                          type="text"
                          placeholder="What did you like?"
                          class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                        />
                      </div>
                      <div>
                        <label class="text-white/60 text-sm mb-2 block">Cons (optional)</label>
                        <input
                          v-model="newReview.cons"
                          type="text"
                          placeholder="What could be improved?"
                          class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                        />
                      </div>
                    </div>
                    
                    <!-- Actions -->
                    <div class="flex gap-3">
                      <button
                        type="button"
                        @click="showReviewForm = false"
                        class="flex-1 border border-white/20 text-white py-3 font-display uppercase text-sm hover:border-white transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        :disabled="!newReview.rating || !newReview.text.trim() || submittingReview"
                        class="flex-1 bg-ichigo-accent text-white py-3 font-display uppercase text-sm hover:bg-black hover:text-ichigo-black transition-colors disabled:opacity-50"
                      >
                        <v-icon v-if="submittingReview" icon="mdi-loading" class="animate-spin mr-2" />
                        Submit Review
                      </button>
                    </div>
                  </form>
                </div>
                
                <!-- Reviews List -->
                <div
                  v-for="review in sortedReviews"
                  :key="review.id"
                  class="bg-ichigo-dark p-6 border border-white/10"
                >
                  <div class="flex items-start justify-between mb-4">
                    <div class="flex items-center gap-3">
                      <img 
                        :src="review.userPhotoURL || 'https://via.placeholder.com/40'" 
                        class="w-10 h-10 object-cover border border-white/20"
                        :alt="review.userName"
                      />
                      <div>
                        <p class="text-white font-medium">{{ review.userName }}</p>
                        <div class="flex items-center gap-2 text-white/50 text-sm">
                          <v-icon icon="mdi-check-circle" size="14" class="text-green-500" />
                          <span>Verified Purchase</span>
                          <span>•</span>
                          <span>{{ formatDate(review.createdAt) }}</span>
                        </div>
                      </div>
                    </div>
                    <div class="flex text-ichigo-gold">
                      <v-icon
                        v-for="n in 5"
                        :key="n"
                        :icon="n <= review.rating ? 'mdi-star' : 'mdi-star-outline'"
                        size="16"
                      />
                    </div>
                  </div>
                  
                  <p class="text-white/70 mb-4">{{ review.text }}</p>
                  
                  <!-- Pros/Cons -->
                  <div v-if="review.pros || review.cons" class="grid md:grid-cols-2 gap-4 mb-4 text-sm">
                    <div v-if="review.pros" class="flex items-start gap-2">
                      <v-icon icon="mdi-thumb-up" size="16" class="text-green-500 mt-0.5" />
                      <div>
                        <span class="text-white/50">Pros:</span>
                        <span class="text-white ml-1">{{ review.pros }}</span>
                      </div>
                    </div>
                    <div v-if="review.cons" class="flex items-start gap-2">
                      <v-icon icon="mdi-thumb-down" size="16" class="text-red-500 mt-0.5" />
                      <div>
                        <span class="text-white/50">Cons:</span>
                        <span class="text-white ml-1">{{ review.cons }}</span>
                      </div>
                    </div>
                  </div>
                  
                  <!-- Helpful -->
                  <div class="flex items-center gap-4 pt-4 border-t border-white/10">
                    <span class="text-white/50 text-sm">Was this helpful?</span>
                    <button
                      @click="toggleHelpful(review.id)"
                      class="flex items-center gap-1 text-white/60 hover:text-ichigo-accent transition-colors"
                      :class="{ 'text-ichigo-accent': review.isHelpful }"
                    >
                      <v-icon :icon="review.isHelpful ? 'mdi-thumb-up' : 'mdi-thumb-up-outline'" size="16" />
                      <span>{{ review.helpfulCount || 0 }}</span>
                    </button>
                  </div>
                  
                  <!-- Seller Response -->
                  <div v-if="review.sellerResponse" class="mt-4 pl-4 border-l-2 border-ichigo-accent bg-ichigo-black/50 p-4">
                    <div class="flex items-center gap-2 mb-2">
                      <v-icon icon="mdi-store" size="16" class="text-ichigo-accent" />
                      <span class="text-ichigo-accent text-sm font-medium">Seller Response</span>
                      <span class="text-white/40 text-xs">{{ formatDate(review.sellerResponse.createdAt) }}</span>
                    </div>
                    <p class="text-white/60 text-sm">{{ review.sellerResponse.text }}</p>
                  </div>
                </div>
                
                <!-- Load More -->
                <div v-if="reviewsStore.hasMore" class="text-center">
                  <button
                    @click="loadMoreReviews"
                    class="border border-white/20 text-white px-6 py-3 font-display uppercase text-sm hover:border-ichigo-accent hover:text-ichigo-accent transition-colors"
                  >
                    Load More Reviews
                  </button>
                </div>
                
                <!-- No Reviews -->
                <div v-if="sortedReviews.length === 0" class="text-center py-12 bg-ichigo-dark border border-white/10">
                  <v-icon icon="mdi-comment-text-outline" size="48" class="text-white/20 mb-4" />
                  <p class="text-white/60">No reviews yet. Be the first to review!</p>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Shipping Tab -->
          <div v-else-if="activeTab === 'shipping'" class="text-white/70 max-w-3xl">
            <h4 class="text-white font-display text-xl uppercase mb-4">Shipping Information</h4>
            <p class="mb-4">
              We offer worldwide shipping with tracking on all orders. Delivery times vary by location:
            </p>
            <ul class="list-disc list-inside space-y-2 mb-6">
              <li>United States: 5-10 business days</li>
              <li>Canada: 7-14 business days</li>
              <li>Europe: 10-20 business days</li>
              <li>Asia: 14-28 business days</li>
              <li>Rest of World: 14-30 business days</li>
            </ul>
            <p>
              Free shipping on orders over $100. Express shipping available at checkout.
            </p>
          </div>
        </div>
      </div>
      
      <!-- Related Products -->
      <div class="mt-16">
        <h2 class="font-display text-2xl text-white uppercase mb-8">You May Also Like</h2>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <ProductCard
            v-for="relatedProduct in relatedProducts"
            :key="relatedProduct.id"
            :product="relatedProduct"
          />
        </div>
      </div>
    </div>
    
    <!-- Size Guide Modal -->
    <v-dialog v-model="showSizeGuide" max-width="600">
      <v-card class="bg-ichigo-dark">
        <v-card-title class="p-6 border-b border-white/10">
          <div class="flex items-center justify-between">
            <h3 class="font-display text-xl text-white uppercase">Size Guide</h3>
            <button @click="showSizeGuide = false" class="text-white/60 hover:text-white">
              <v-icon icon="mdi-close" size="24" />
            </button>
          </div>
        </v-card-title>
        <v-card-text class="p-6">
          <table class="w-full text-white/70">
            <thead>
              <tr class="border-b border-white/20">
                <th class="text-left py-3">Size</th>
                <th class="text-left py-3">Chest (in)</th>
                <th class="text-left py-3">Length (in)</th>
                <th class="text-left py-3">Sleeve (in)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="size in sizeGuide" :key="size.size" class="border-b border-white/10">
                <td class="py-3 text-white font-medium">{{ size.size }}</td>
                <td class="py-3">{{ size.chest }}</td>
                <td class="py-3">{{ size.length }}</td>
                <td class="py-3">{{ size.sleeve }}</td>
              </tr>
            </tbody>
          </table>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useProductsStore } from '@/stores/products'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useCurrencyStore } from '@/stores/currency'
import { useReviewsStore } from '@/stores/reviews'
import { useToast } from '@/composables/useToast'

import ProductCard from '@/components/ProductCard.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'

const route = useRoute()
const productsStore = useProductsStore()
const authStore = useAuthStore()
const cartStore = useCartStore()
const currencyStore = useCurrencyStore()
const reviewsStore = useReviewsStore()
const toast = useToast()

// State
const currentImageIndex = ref(0)
const isAutoPlaying = ref(true)
const isHovering = ref(false)
const autoPlayInterval = ref(null)
const selectedSize = ref(null)
const quantity = ref(1)
const isInWishlist = ref(false)
const activeTab = ref('description')
const showSizeGuide = ref(false)
const showReviewForm = ref(false)
const submittingReview = ref(false)
const reviewsSection = ref(null)
const seller = ref(null)

const newReview = ref({
  rating: 0,
  text: '',
  pros: '',
  cons: ''
})

// Static data
const defaultFeatures = [
  'Premium quality materials',
  'Anime-inspired design',
  'Comfortable fit',
  'Durable construction',
  'Machine washable'
]

const socials = [
  { name: 'Facebook', icon: 'mdi-facebook' },
  { name: 'Twitter', icon: 'mdi-twitter' },
  { name: 'Pinterest', icon: 'mdi-pinterest' }
]

const sizeGuide = [
  { size: 'XS', chest: '34-36', length: '26', sleeve: '24' },
  { size: 'S', chest: '36-38', length: '27', sleeve: '25' },
  { size: 'M', chest: '38-40', length: '28', sleeve: '26' },
  { size: 'L', chest: '40-42', length: '29', sleeve: '27' },
  { size: 'XL', chest: '42-44', length: '30', sleeve: '28' },
  { size: 'XXL', chest: '44-46', length: '31', sleeve: '29' }
]

// Computed properties
const product = computed(() => productsStore.currentProduct)

// Get all product images (ensures at least one image)
const productImages = computed(() => {
  if (!product.value) return []
  return product.value.images?.length > 0 
    ? product.value.images 
    : [product.value.image || 'https://via.placeholder.com/600']
})

// DEBUG: Log all store state
const sortedReviews = computed(() => {
  const reviews = reviewsStore.productReviews || []
  return [...reviews].sort((a, b) => {
    return new Date(b.createdAt) - new Date(a.createdAt)
  })
})

const canReview = computed(() => {
  if (!authStore.isAuthenticated) return false
  const userReview = reviewsStore.productReviews.find(
    r => r.userId === authStore.user?.uid
  )
  return !userReview
})

const relatedProducts = computed(() => {
  if (!product.value) return []
  return productsStore.products
    .filter(p => p.id !== product.value?.id && p.category === product.value?.category)
    .slice(0, 4)
})

const tabsList = computed(() => [
  { id: 'description', name: 'Description' },
  { id: 'reviews', name: `Reviews (${reviewsStore.reviewsCount})` },
  { id: 'shipping', name: 'Shipping' }
])

// Image Gallery Methods
const nextImage = () => {
  if (productImages.value.length <= 1) return
  currentImageIndex.value = (currentImageIndex.value + 1) % productImages.value.length
}

const prevImage = () => {
  if (productImages.value.length <= 1) return
  currentImageIndex.value = (currentImageIndex.value - 1 + productImages.value.length) % productImages.value.length
}

const goToImage = (index) => {
  currentImageIndex.value = index
  // Pause autoplay briefly when user manually changes image
  if (isAutoPlaying.value) {
    stopAutoPlay()
    setTimeout(() => {
      if (productImages.value.length > 1) {
        startAutoPlay()
      }
    }, 5000)
  }
}

const startAutoPlay = () => {
  if (productImages.value.length <= 1) return
  stopAutoPlay() // Clear any existing interval
  autoPlayInterval.value = setInterval(() => {
    if (!isHovering.value) {
      nextImage()
    }
  }, 3000) // Change every 3 seconds
}

const stopAutoPlay = () => {
  if (autoPlayInterval.value) {
    clearInterval(autoPlayInterval.value)
    autoPlayInterval.value = null
  }
}

const toggleAutoPlay = () => {
  isAutoPlaying.value = !isAutoPlaying.value
  if (isAutoPlaying.value) {
    startAutoPlay()
    toast.success('Auto-play enabled')
  } else {
    stopAutoPlay()
    toast.info('Auto-play paused')
  }
}

// Methods
const addToCart = async () => {
  if (product.value.sizes?.length > 0 && !selectedSize.value) {
    toast.error('Please select a size')
    return
  }
  
  const result = await cartStore.addToCart(
    product.value,
    quantity.value,
    selectedSize.value,
    authStore.user?.uid
  )
  
  if (result.success) {
    toast.success('Added to cart!')
  }
}

const toggleWishlist = () => {
  isInWishlist.value = !isInWishlist.value
  toast.success(isInWishlist.value ? 'Added to wishlist' : 'Removed from wishlist')
}

const scrollToReviews = () => {
  activeTab.value = 'reviews'
  setTimeout(() => {
    reviewsSection.value?.scrollIntoView({ behavior: 'smooth' })
  }, 100)
}

const getRatingCount = (star) => {
  const reviews = reviewsStore.productReviews || []
  return reviews.filter(r => r.rating === star).length
}

const getRatingPercentage = (star) => {
  const reviews = reviewsStore.productReviews || []
  const count = getRatingCount(star)
  const total = reviews.length
  return total === 0 ? 0 : (count / total) * 100
}

const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const submitReview = async () => {
  if (!newReview.value.rating) {
    toast.error('Please select a rating')
    return
  }
  
  submittingReview.value = true
  
  const reviewData = {
    productId: route.params.id,
    userId: authStore.user?.uid,
    userName: authStore.userData?.displayName || authStore.user?.email || 'Anonymous',
    userPhotoURL: authStore.user?.photoURL || null,
    rating: newReview.value.rating,
    text: newReview.value.text,
    pros: newReview.value.pros,
    cons: newReview.value.cons,
    verified: true
  }
  
  const result = await reviewsStore.addReview(reviewData)
  
  if (result.success) {
    toast.success('Review submitted successfully!')
    showReviewForm.value = false
    newReview.value = { rating: 0, text: '', pros: '', cons: '' }
  } else {
    toast.error(result.error || 'Failed to submit review')
  }
  
  submittingReview.value = false
}

const toggleHelpful = async (reviewId) => {
  if (!authStore.isAuthenticated) {
    toast.error('Please login to mark as helpful')
    return
  }
  
  const result = await reviewsStore.toggleHelpful(reviewId, authStore.user.uid)
  if (!result.success) {
    toast.error(result.error || 'Failed to update')
  }
}

const loadMoreReviews = () => {
  reviewsStore.loadMoreReviews(route.params.id)
}

const shareProduct = (platform) => {
  const url = window.location.href
  const text = `Check out ${product.value?.name || 'this product'} on Luxxy!`
  
  let shareUrl = ''
  switch (platform) {
    case 'Facebook':
      shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
      break
    case 'Twitter':
      shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`
      break
    case 'Pinterest':
      shareUrl = `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&description=${encodeURIComponent(text)}`
      break
  }
  
  if (shareUrl) {
    window.open(shareUrl, '_blank', 'width=600,height=400')
  }
}

// Fetch seller info
const fetchSellerInfo = async () => {
  if (product.value?.sellerId) {
    seller.value = {
      id: product.value.sellerId,
      displayName: product.value.sellerName || 'Luxxy Store',
      photoURL: product.value.sellerPhotoURL,
      totalSales: product.value.sellerSales || 0
    }
  }
}

// Watch for product changes to update seller info and reset slideshow
watch(product, async (newProduct) => {
  if (newProduct?.sellerId) {
    await fetchSellerInfo()
  }
  // Reset image index when product changes
  currentImageIndex.value = 0
  // Restart autoplay for new product
  if (isAutoPlaying.value && productImages.value.length > 1) {
    startAutoPlay()
  }
}, { immediate: true })

// Watch for images changes
watch(productImages, (newImages) => {
  if (newImages.length > 1 && isAutoPlaying.value) {
    startAutoPlay()
  } else {
    stopAutoPlay()
  }
})

// Lifecycle
onMounted(async () => {
  const productId = route.params.id
  await Promise.all([
    productsStore.fetchProductById(productId),
    reviewsStore.fetchProductReviews(productId),
    productsStore.fetchProducts()
  ])
  
  // Set default size
  if (product.value?.sizes?.length > 0) {
    selectedSize.value = product.value.sizes[0]
  }
  
  // Start autoplay if multiple images
  if (productImages.value.length > 1) {
    startAutoPlay()
  }
})

onUnmounted(() => {
  // Clean up interval when component unmounts
  stopAutoPlay()
})
</script>

<style scoped>
/* Fade and slide transition for images */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.7s cubic-bezier(0.4, 0, 0.2, 1);
}

.fade-slide-enter-from {
  opacity: 0;
  transform: scale(1.1);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

/* Smooth image hover zoom */
img {
  transition: transform 0.7s ease;
}
</style>
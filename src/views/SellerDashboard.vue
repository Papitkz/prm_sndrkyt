<template>
  <div class="min-h-screen bg-ichigo-black">
    <!-- Page Header -->
    <div class="bg-ichigo-dark py-16">
      <div class="container-custom">
        <h1 class="font-display text-4xl md:text-5xl font-bold text-white uppercase">
          Seller Dashboard
        </h1>
        <p class="text-white/60 mt-2">
          Manage your products and track sales
        </p>
      </div>
    </div>
    
    <!-- Dashboard Content -->
    <div class="container-custom py-12">
      
      <!-- Store Info Section -->
      <div class="mb-12 bg-ichigo-dark border border-white/10 p-8">
        <div class="flex flex-col md:flex-row items-start md:items-center gap-6">
          <!-- Store Image with Upload -->
          <div class="relative group">
            <div class="w-24 h-24 md:w-32 md:h-32 border-2 border-white/20 overflow-hidden bg-ichigo-black relative">
              <img 
                v-if="storeData.photoURL"
                :src="storeData.photoURL" 
                class="w-full h-full object-cover"
                alt="Store Logo"
              />
              <div v-else class="w-full h-full flex items-center justify-center bg-ichigo-black">
                <v-icon icon="mdi-store" size="48" class="text-white/30" />
              </div>
              
              <!-- Hover Overlay for Upload -->
              <div class="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" @click="triggerStoreImageUpload">
                <v-icon icon="mdi-camera" size="32" class="text-white" />
              </div>
            </div>
            
            <!-- Hidden File Input -->
            <input
              ref="storeImageInput"
              type="file"
              accept="image/*"
              class="hidden"
              @change="handleQuickLogoUpload"
            />
            
            <button 
              @click="openStoreEdit"
              class="absolute -bottom-2 -right-2 w-10 h-10 bg-ichigo-accent text-white flex items-center justify-center hover:bg-black hover:text-ichigo-black transition-colors"
            >
              <v-icon icon="mdi-pencil" size="18" />
            </button>
          </div>
          
          <!-- Store Details -->
          <div class="flex-1">
            <div class="flex items-center gap-3 mb-2">
              <h2 class="font-display text-2xl text-white uppercase">
                {{ storeData.name || 'My Store' }}
              </h2>
              <span class="px-3 py-1 bg-ichigo-accent/20 text-ichigo-accent text-xs font-display uppercase tracking-wider">
                Verified Seller
              </span>
            </div>
            <p class="text-white/60 mb-4">{{ storeData.description || 'No store description yet.' }}</p>
            
            <div class="flex flex-wrap gap-6 text-sm">
              <div class="flex items-center gap-2 text-white/60">
                <v-icon icon="mdi-map-marker" size="16" class="text-ichigo-accent" />
                <span>{{ storeData.location || 'Location not set' }}</span>
              </div>
              <div class="flex items-center gap-2 text-white/60">
                <v-icon icon="mdi-email" size="16" class="text-ichigo-accent" />
                <span>{{ storeData.email || 'No email' }}</span>
              </div>
              <div class="flex items-center gap-2 text-white/60">
                <v-icon icon="mdi-phone" size="16" class="text-ichigo-accent" />
                <span>{{ storeData.phone || 'No phone number' }}</span>
              </div>
              <div class="flex items-center gap-2 text-white/60">
                <v-icon icon="mdi-web" size="16" class="text-ichigo-accent" />
                <span>{{ storeData.website || 'No website' }}</span>
              </div>
            </div>
            
            <!-- View Store Link -->
            <div class="mt-4">
              <router-link 
                :to="`/store/${authStore.user?.uid}`"
                class="inline-flex items-center gap-2 text-ichigo-accent hover:text-white transition-colors text-sm font-display uppercase tracking-wider"
              >
                <v-icon icon="mdi-open-in-new" size="16" />
                View Public Store Page
              </router-link>
            </div>
          </div>
          
          <!-- Quick Stats -->
          <div class="flex gap-8 md:border-l md:border-white/10 md:pl-8">
            <div class="text-center">
              <p class="text-ichigo-accent font-display text-2xl">{{ myProducts.length }}</p>
              <p class="text-white/50 text-xs uppercase">Products</p>
            </div>
            <div class="text-center">
              <p class="text-ichigo-accent font-display text-2xl">{{ totalSales > 0 ? currencyStore.formatPrice(totalSales).replace('$', '') : '0' }}</p>
              <p class="text-white/50 text-xs uppercase">Sales</p>
            </div>
            <div class="text-center">
              <p class="text-ichigo-accent font-display text-2xl">{{ storeData.rating || '0.0' }}</p>
              <p class="text-white/50 text-xs uppercase">Rating</p>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Stats -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <div class="bg-ichigo-dark border border-white/10 p-6">
          <p class="text-white/60 text-sm mb-2">Total Sales</p>
          <p class="text-ichigo-accent font-display text-3xl">{{ currencyStore.formatPrice(totalSales) }}</p>
        </div>
        <div class="bg-ichigo-dark border border-white/10 p-6">
          <p class="text-white/60 text-sm mb-2">Products</p>
          <p class="text-white font-display text-3xl">{{ myProducts.length }}</p>
        </div>
        <div class="bg-ichigo-dark border border-white/10 p-6">
          <p class="text-white/60 text-sm mb-2">Orders</p>
          <p class="text-white font-display text-3xl">{{ myOrders.length }}</p>
        </div>
        <div class="bg-ichigo-dark border border-white/10 p-6">
          <p class="text-white/60 text-sm mb-2">Pending</p>
          <p class="text-ichigo-gold font-display text-3xl">{{ pendingOrders.length }}</p>
        </div>
      </div>
      
      <!-- Products Section -->
      <div class="mb-12">
        <div class="flex justify-between items-center mb-6">
          <h2 class="font-display text-xl text-white uppercase">My Products</h2>
          <button
            @click="showAddProduct = true"
            class="bg-ichigo-accent text-white px-6 py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
          >
            <v-icon icon="mdi-plus" class="mr-2" />
            Add Product
          </button>
        </div>
        
        <!-- Loading State -->
        <div v-if="loadingData" class="py-12 text-center">
          <v-icon icon="mdi-loading" size="48" class="text-ichigo-accent animate-spin mb-4" />
          <p class="text-white/60">Loading products...</p>
        </div>
        
        <!-- Empty State -->
        <div v-else-if="myProducts.length === 0" class="py-12 text-center bg-ichigo-dark border border-white/10">
          <v-icon icon="mdi-package-variant" size="64" class="text-white/20 mb-4" />
          <h3 class="text-white font-display text-xl mb-2">No Products Yet</h3>
          <p class="text-white/60 mb-6">Start selling by adding your first product</p>
          <button
            @click="showAddProduct = true"
            class="bg-ichigo-accent text-white px-6 py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
          >
            Add Your First Product
          </button>
        </div>
        
        <!-- Products Table -->
        <div v-else class="bg-ichigo-dark border border-white/10 overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-white/10">
                <th class="text-left text-white/60 p-4">Product</th>
                <th class="text-left text-white/60 p-4">Price</th>
                <th class="text-left text-white/60 p-4">Stock</th>
                <th class="text-left text-white/60 p-4">Sold</th>
                <th class="text-left text-white/60 p-4">Status</th>
                <th class="text-left text-white/60 p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="product in myProducts"
                :key="product.id"
                class="border-b border-white/10 last:border-0"
              >
                <td class="p-4">
                  <div class="flex items-center gap-3">
                    <img :src="product.images?.[0]" class="w-12 h-12 object-cover" />
                    <div>
                      <p class="text-white">{{ product.name }}</p>
                      <p class="text-white/50 text-xs">by {{ product.sellerName || storeData.name || 'Unknown' }}</p>
                    </div>
                  </div>
                </td>
                <td class="p-4 text-ichigo-accent">{{ currencyStore.formatPrice(product.price) }}</td>
                <td class="p-4 text-white">{{ product.stock }}</td>
                <td class="p-4 text-white">{{ product.soldCount || 0 }}</td>
                <td class="p-4">
                  <span 
                    class="px-2 py-1 text-xs font-display uppercase"
                    :class="product.isActive ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'"
                  >
                    {{ product.isActive ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td class="p-4">
                  <div class="flex gap-2">
                    <button
                      @click="editProduct(product)"
                      class="w-8 h-8 bg-ichigo-black flex items-center justify-center text-white/60 hover:text-white hover:bg-ichigo-accent transition-colors"
                    >
                      <v-icon icon="mdi-pencil" size="16" />
                    </button>
                    <button
                      @click="toggleProductStatus(product)"
                      class="w-8 h-8 bg-ichigo-black flex items-center justify-center text-white/60 hover:text-white hover:bg-ichigo-accent transition-colors"
                    >
                      <v-icon :icon="product.isActive ? 'mdi-eye-off' : 'mdi-eye'" size="16" />
                    </button>
                    <button
                      @click="deleteProduct(product)"
                      class="w-8 h-8 bg-ichigo-black flex items-center justify-center text-white/60 hover:text-red-500 hover:bg-red-500/20 transition-colors"
                    >
                      <v-icon icon="mdi-delete" size="16" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <!-- Recent Orders -->
      <div>
        <h2 class="font-display text-xl text-white uppercase mb-6">Recent Orders</h2>
        
        <div class="bg-ichigo-dark border border-white/10 overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-white/10">
                <th class="text-left text-white/60 p-4">Order #</th>
                <th class="text-left text-white/60 p-4">Customer</th>
                <th class="text-left text-white/60 p-4">Product</th>
                <th class="text-left text-white/60 p-4">Total</th>
                <th class="text-left text-white/60 p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="order in myOrders.slice(0, 10)"
                :key="order.id"
                class="border-b border-white/10 last:border-0"
              >
                <td class="p-4 text-white">#{{ order.id.slice(-8).toUpperCase() }}</td>
                <td class="p-4 text-white/60">{{ order.buyerName }}</td>
                <td class="p-4 text-white/60">{{ order.items?.length }} items</td>
                <td class="p-4 text-ichigo-accent">{{ currencyStore.formatPrice(order.total) }}</td>
                <td class="p-4">
                  <select
                    v-model="order.status"
                    @change="updateOrderStatus(order, $event.target.value)"
                    class="bg-ichigo-black border border-white/20 text-white px-2 py-1 text-sm"
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    
    <!-- Add/Edit Product Modal -->
    <v-dialog v-model="showAddProduct" max-width="800">
      <v-card class="bg-ichigo-dark">
        <v-card-title class="p-6 border-b border-white/10">
          <h3 class="font-display text-xl text-white uppercase">
            {{ editingProduct ? 'Edit Product' : 'Add New Product' }}
          </h3>
        </v-card-title>
        <v-card-text class="p-6">
          <div class="grid md:grid-cols-2 gap-6">
            <!-- Product Images Section -->
            <div class="md:col-span-2">
              <label class="text-white/60 text-sm mb-2 block">Product Images</label>
              <div class="flex gap-4 mb-4 flex-wrap">
                <div
                  v-for="(image, index) in productForm.images"
                  :key="index"
                  class="relative w-20 h-20 flex-shrink-0"
                >
                  <img :src="image" class="w-full h-full object-cover border border-white/10" />
                  <button
                    @click="removeImage(index)"
                    class="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                  >
                    <v-icon icon="mdi-close" size="14" />
                  </button>
                </div>
                
                <div class="relative w-20 h-20 flex-shrink-0">
                  <div class="w-full h-full border-2 border-dashed border-white/20 flex items-center justify-center cursor-pointer hover:border-ichigo-accent transition-colors bg-ichigo-black/50">
                    <v-icon icon="mdi-plus" size="24" class="text-white/40 pointer-events-none" />
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    @change="handleImageUpload"
                  />
                </div>
              </div>
            </div>
            
            <!-- Store Logo Display -->
            <div class="md:col-span-2">
              <label class="text-white/60 text-sm mb-2 block">Store Logo</label>
              <div class="flex items-center gap-4 p-4 bg-ichigo-black/50 border border-white/10 rounded">
                <div class="w-16 h-16 border border-white/20 overflow-hidden bg-ichigo-black flex-shrink-0">
                  <img 
                    v-if="storeData.photoURL"
                    :src="storeData.photoURL" 
                    class="w-full h-full object-cover"
                    alt="Store Logo"
                  />
                  <div v-else class="w-full h-full flex items-center justify-center">
                    <v-icon icon="mdi-store" size="32" class="text-white/30" />
                  </div>
                </div>
                <div class="flex-1">
                  <p class="text-white font-medium">{{ storeData.name }}</p>
                  <p class="text-white/50 text-xs">This logo will be displayed on all your products</p>
                </div>
                <div class="flex items-center gap-2 text-green-500 text-sm">
                  <v-icon icon="mdi-check-circle" size="18" />
                  <span>Auto-linked</span>
                </div>
              </div>
            </div>
            
            <!-- Seller Name -->
            <div class="md:col-span-2">
              <label class="text-white/60 text-sm mb-2 block">Seller/Brand Name</label>
              <input
                v-model="productForm.sellerName"
                type="text"
                placeholder="Enter seller or brand name"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
              />
            </div>
            
            <!-- Product Name -->
            <div>
              <label class="text-white/60 text-sm mb-2 block">Product Name</label>
              <input
                v-model="productForm.name"
                type="text"
                placeholder="Enter product name"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
              />
            </div>
            
            <!-- Category -->
            <div>
              <label class="text-white/60 text-sm mb-2 block">Category</label>
              <select
                v-model="productForm.category"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
              >
                <option value="hoodies">Hoodies</option>
                <option value="tshirts">T-Shirts</option>
                <option value="accessories">Accessories</option>
                <option value="outerwear">Outerwear</option>
                <option value="bottoms">Bottoms</option>
              </select>
            </div>
            
            <!-- Price -->
            <div>
              <label class="text-white/60 text-sm mb-2 block">Price (USD)</label>
              <input
                v-model.number="productForm.price"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
              />
            </div>
            
            <!-- Stock -->
            <div>
              <label class="text-white/60 text-sm mb-2 block">Stock Quantity</label>
              <input
                v-model.number="productForm.stock"
                type="number"
                min="0"
                placeholder="0"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
              />
            </div>
            
            <!-- Description -->
            <div class="md:col-span-2">
              <label class="text-white/60 text-sm mb-2 block">Description</label>
              <textarea
                v-model="productForm.description"
                rows="3"
                placeholder="Enter product description..."
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors resize-none"
              />
            </div>
            
            <!-- Sizes -->
            <div class="md:col-span-2">
              <label class="text-white/60 text-sm mb-2 block">Available Sizes</label>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="size in ['XS', 'S', 'M', 'L', 'XL', 'XXL']"
                  :key="size"
                  type="button"
                  @click="toggleSize(size)"
                  class="w-12 h-12 border font-display transition-all"
                  :class="productForm.sizes?.includes(size)
                    ? 'border-ichigo-accent bg-ichigo-accent text-white'
                    : 'border-white/20 text-white/70 hover:border-white hover:text-white bg-ichigo-black'"
                >
                  {{ size }}
                </button>
              </div>
            </div>
            
            <!-- Estimated Delivery -->
            <div class="md:col-span-2">
              <label class="text-white/60 text-sm mb-2 block">Estimated Delivery</label>
              <input
                v-model="productForm.estimatedDelivery"
                type="text"
                placeholder="7-14 business days"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
              />
            </div>
          </div>
        </v-card-text>
        <v-card-actions class="p-6 border-t border-white/10 flex justify-end gap-3">
          <button
            @click="closeModal"
            class="border border-white/20 text-white px-6 py-3 font-display uppercase text-sm hover:border-white transition-colors"
          >
            Cancel
          </button>
          <button
            @click="saveProduct"
            :disabled="!isFormValid || saving"
            class="bg-ichigo-accent text-white px-6 py-3 font-display uppercase text-sm hover:bg-black hover:text-ichigo-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <v-icon v-if="saving" icon="mdi-loading" class="animate-spin mr-2" />
            {{ editingProduct ? 'Update' : 'Create' }}
          </button>
        </v-card-actions>
      </v-card>
    </v-dialog>
    
    <!-- Edit Store Modal -->
    <v-dialog v-model="showStoreEdit" max-width="600">
      <v-card class="bg-ichigo-dark">
        <v-card-title class="p-6 border-b border-white/10">
          <h3 class="font-display text-xl text-white uppercase">Edit Store Information</h3>
        </v-card-title>
        <v-card-text class="p-6">
          <div class="space-y-6">
            <!-- Store Logo Upload -->
            <div>
              <label class="text-white/60 text-sm mb-2 block">Store Logo</label>
              <div class="flex items-center gap-4">
                <div class="w-24 h-24 border-2 border-white/20 overflow-hidden bg-ichigo-black relative group">
                  <img 
                    v-if="storeEditForm.photoURL"
                    :src="storeEditForm.photoURL" 
                    class="w-full h-full object-cover"
                  />
                  <div v-else class="w-full h-full flex items-center justify-center">
                    <v-icon icon="mdi-store" size="40" class="text-white/30" />
                  </div>
                </div>
                <div class="flex flex-col gap-2">
                  <div class="relative">
                    <input
                      ref="storeModalImageInput"
                      type="file"
                      accept="image/*"
                      class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      @change="handleStoreLogoChange"
                    />
                    <button class="border border-white/20 text-white px-4 py-2 font-display uppercase text-sm hover:border-ichigo-accent hover:text-ichigo-accent transition-colors">
                      Change Logo
                    </button>
                  </div>
                  <p class="text-white/40 text-xs">Recommended: 400x400px, Max 5MB</p>
                </div>
              </div>
            </div>
            
            <!-- Store Banner Upload -->
            <div>
              <label class="text-white/60 text-sm mb-2 block">Store Banner (Optional)</label>
              <div class="space-y-2">
                <div v-if="storeEditForm.bannerURL" class="w-full h-32 overflow-hidden bg-ichigo-black border border-white/20">
                  <img :src="storeEditForm.bannerURL" class="w-full h-full object-cover" />
                </div>
                <div class="relative">
                  <input
                    type="file"
                    accept="image/*"
                    class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    @change="handleBannerChange"
                  />
                  <button class="w-full border border-dashed border-white/20 text-white/60 px-4 py-3 font-display uppercase text-sm hover:border-ichigo-accent hover:text-ichigo-accent transition-colors">
                    {{ storeEditForm.bannerURL ? 'Change Banner' : 'Upload Banner' }}
                  </button>
                </div>
                <p class="text-white/40 text-xs">Recommended: 1200x400px, Max 10MB</p>
              </div>
            </div>
            
            <!-- Store Name -->
            <div>
              <label class="text-white/60 text-sm mb-2 block">Store Name</label>
              <input
                v-model="storeEditForm.name"
                type="text"
                placeholder="Enter store name"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
              />
            </div>
            
            <!-- Store Description -->
            <div>
              <label class="text-white/60 text-sm mb-2 block">Store Description</label>
              <textarea
                v-model="storeEditForm.description"
                rows="3"
                placeholder="Tell customers about your store..."
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors resize-none"
              />
            </div>
            
            <!-- Location -->
            <div>
              <label class="text-white/60 text-sm mb-2 block">Location</label>
              <input
                v-model="storeEditForm.location"
                type="text"
                placeholder="City, Country"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
              />
            </div>
            
            <!-- Contact Info -->
            <div class="grid md:grid-cols-2 gap-4">
              <div>
                <label class="text-white/60 text-sm mb-2 block">Email</label>
                <input
                  v-model="storeEditForm.email"
                  type="email"
                  placeholder="store@example.com"
                  class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                />
              </div>
              <div>
                <label class="text-white/60 text-sm mb-2 block">Phone</label>
                <input
                  v-model="storeEditForm.phone"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                />
              </div>
            </div>
            
            <!-- Website -->
            <div>
              <label class="text-white/60 text-sm mb-2 block">Website (Optional)</label>
              <input
                v-model="storeEditForm.website"
                type="url"
                placeholder="https://yourstore.com"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
              />
            </div>
          </div>
        </v-card-text>
        <v-card-actions class="p-6 border-t border-white/10 flex justify-end gap-3">
          <button
            @click="showStoreEdit = false"
            class="border border-white/20 text-white px-6 py-3 font-display uppercase text-sm hover:border-white transition-colors"
          >
            Cancel
          </button>
          <button
            @click="saveStoreInfo"
            :disabled="savingStore"
            class="bg-ichigo-accent text-white px-6 py-3 font-display uppercase text-sm hover:bg-black hover:text-ichigo-black transition-colors disabled:opacity-50"
          >
            <v-icon v-if="savingStore" icon="mdi-loading" class="animate-spin mr-2" />
            Save Changes
          </button>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useProductsStore } from '@/stores/products'
import { useOrdersStore } from '@/stores/orders'
import { useCurrencyStore } from '@/stores/currency'
import { useToast } from '@/composables/useToast'

// Import the specific helper functions from your existing config
import { 
  saveProfilePicture, 
  saveBanner 
} from '@/firebase/config'

const authStore = useAuthStore()
const productsStore = useProductsStore()
const ordersStore = useOrdersStore()
const currencyStore = useCurrencyStore()
const toast = useToast()

// Refs for file inputs
const storeImageInput = ref(null)
const storeModalImageInput = ref(null)

// Store Data (Local State)
const storeData = ref({
  name: '',
  description: '',
  photoURL: '',
  location: '',
  email: '',
  phone: '',
  website: '',
  rating: 0,
  bannerURL: ''
})

const showStoreEdit = ref(false)
const savingStore = ref(false)

const storeEditForm = ref({
  name: '',
  description: '',
  photoURL: '',
  bannerURL: '',
  location: '',
  email: '',
  phone: '',
  website: '',
  // Temporary holders for new files (File objects, not Base64)
  newPhotoFile: null,
  newBannerFile: null
})

// Product Modal
const showAddProduct = ref(false)
const editingProduct = ref(null)
const saving = ref(false)
const loadingData = ref(false)

const productForm = ref({
  name: '',
  category: 'hoodies',
  price: 0,
  stock: 0,
  description: '',
  sizes: [],
  images: [],
  estimatedDelivery: '7-14 business days',
  isActive: true,
  sellerId: '',
  sellerName: '',
  sellerPhotoURL: '' 
})

// Form validation
const isFormValid = computed(() => {
  return productForm.value.name.trim() !== '' &&
         productForm.value.price > 0 &&
         productForm.value.stock >= 0 &&
         productForm.value.images.length > 0
})

// Use computed to get seller's products from store
const myProducts = computed(() => {
  if (!authStore.user?.uid) return []
  return productsStore.products.filter(p => p.sellerId === authStore.user.uid)
})

const myOrders = computed(() => {
  return ordersStore.orders.filter(o => 
    o.items?.some(item => 
      myProducts.value.some(p => p.id === item.productId)
    )
  )
})

const pendingOrders = computed(() => {
  return myOrders.value.filter(o => o.status === 'pending')
})

const totalSales = computed(() => {
  return myOrders.value
    .filter(o => o.status !== 'cancelled' && o.status !== 'refunded')
    .reduce((total, order) => total + (order.total || 0), 0)
})

// ==========================================
// STORE DATA MANAGEMENT (FIRESTORE)
// ==========================================

const loadStoreData = async () => {
  if (!authStore.user?.uid) return
  
  // Load from Auth Store (which pulls from Firestore 'users' collection)
  const userData = authStore.userData
  
  if (userData) {
    storeData.value = {
      name: userData.storeName || userData.displayName || 'My Store',
      description: userData.storeDescription || '',
      photoURL: userData.profilePictureUrl || authStore.user?.photoURL || '',
      bannerURL: userData.bannerUrl || '',
      location: userData.storeLocation || '',
      email: userData.storeEmail || authStore.user?.email || '',
      phone: userData.storePhone || '',
      website: userData.storeWebsite || '',
      rating: userData.storeRating || 0
    }
  }
}

const openStoreEdit = () => {
  // Reset form with current data
  storeEditForm.value = {
    name: storeData.value.name,
    description: storeData.value.description,
    photoURL: storeData.value.photoURL,
    bannerURL: storeData.value.bannerURL,
    location: storeData.value.location,
    email: storeData.value.email,
    phone: storeData.value.phone,
    website: storeData.value.website,
    newPhotoFile: null,
    newBannerFile: null
  }
  showStoreEdit.value = true
}

// ==========================================
// FIXED: saveStoreInfo - The main fix is here
// ==========================================
const saveStoreInfo = async () => {
  savingStore.value = true
  
  try {
    const userId = authStore.user.uid
    let newPhotoURL = storeEditForm.value.photoURL
    let newBannerURL = storeEditForm.value.bannerURL

    // 1. Handle Logo Upload - Pass the File object, not Base64
    if (storeEditForm.value.newPhotoFile) {
      toast.info('Uploading logo...')
      // FIXED: Pass the actual File object instead of Base64 string
      const result = await saveProfilePicture(storeEditForm.value.newPhotoFile, userId)
      if (result.success) {
        newPhotoURL = result.url
      } else {
        toast.error(result.error || 'Failed to save logo')
        savingStore.value = false
        return
      }
    }
    
    // 2. Handle Banner Upload - Pass the File object, not Base64
    if (storeEditForm.value.newBannerFile) {
      toast.info('Uploading banner...')
      // FIXED: Pass the actual File object instead of Base64 string
      const result = await saveBanner(storeEditForm.value.newBannerFile, userId)
      if (result.success) {
        newBannerURL = result.url
      } else {
        toast.error(result.error || 'Failed to save banner')
        savingStore.value = false
        return
      }
    }
    
    // 3. Prepare text data - Only include fields that should be updated
    const updateData = {
      storeName: storeEditForm.value.name,
      storeDescription: storeEditForm.value.description,
      storeLocation: storeEditForm.value.location,
      storeEmail: storeEditForm.value.email,
      storePhone: storeEditForm.value.phone,
      storeWebsite: storeEditForm.value.website,
      displayName: storeEditForm.value.name, // Keep displayName in sync
      
      // Only update photo URL if it changed
      ...(newPhotoURL !== storeData.value.photoURL && { profilePictureUrl: newPhotoURL }),
      // Only update banner URL if it changed  
      ...(newBannerURL !== storeData.value.bannerURL && { bannerUrl: newBannerURL })
    }
    
    // 4. Save text data to Firestore
    const result = await authStore.updateProfile(updateData)
    
    if (result.success) {
      // Update local reactive state
      storeData.value = {
        name: storeEditForm.value.name,
        description: storeEditForm.value.description,
        photoURL: newPhotoURL,
        bannerURL: newBannerURL,
        location: storeEditForm.value.location,
        email: storeEditForm.value.email,
        phone: storeEditForm.value.phone,
        website: storeEditForm.value.website,
        rating: storeData.value.rating
      }
      
      toast.success('Store information updated!')
      showStoreEdit.value = false
    } else {
      toast.error(result.error || 'Failed to save store information')
    }
    
  } catch (err) {
    toast.error('Failed to save store information')
    console.error(err)
  } finally {
    savingStore.value = false
  }
}

// Quick Logo Upload from Dashboard Header
const triggerStoreImageUpload = () => {
  storeImageInput.value?.click()
}

const handleQuickLogoUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  // Use the helper from config.js
  try {
    toast.info('Uploading logo...')
    const result = await saveProfilePicture(file, authStore.user.uid)
    
    if (result.success) {
      storeData.value.photoURL = result.url
      // Also update authStore to reflect changes immediately
      await authStore.updateProfile({ photoURL: result.url, profilePictureUrl: result.url })
      toast.success('Store logo updated!')
    } else {
      toast.error(result.error || 'Failed to upload logo')
    }
  } catch (err) {
    toast.error('Failed to upload logo')
  }
}

// ==========================================
// FIXED: Handlers for Modal File Inputs
// ==========================================
const handleStoreLogoChange = (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  if (file.size > 5 * 1024 * 1024) {
    toast.error('Image is too large (max 5MB)')
    return
  }
  
  // FIXED: Store the File object for later upload, not Base64
  storeEditForm.value.newPhotoFile = file
  
  // Create preview using FileReader
  const reader = new FileReader()
  reader.onload = (e) => {
    storeEditForm.value.photoURL = e.target.result // Preview only
  }
  reader.readAsDataURL(file)
}

const handleBannerChange = (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  if (file.size > 10 * 1024 * 1024) {
    toast.error('Banner image is too large (max 10MB)')
    return
  }
  
  // FIXED: Store the File object for later upload, not Base64
  storeEditForm.value.newBannerFile = file
  
  // Create preview using FileReader
  const reader = new FileReader()
  reader.onload = (e) => {
    storeEditForm.value.bannerURL = e.target.result // Preview only
  }
  reader.readAsDataURL(file)
}

// ==========================================
// PRODUCT METHODS
// ==========================================

const toggleSize = (size) => {
  const index = productForm.value.sizes.indexOf(size)
  if (index > -1) {
    productForm.value.sizes.splice(index, 1)
  } else {
    productForm.value.sizes.push(size)
  }
}

const handleImageUpload = (event) => {
  const files = Array.from(event.target.files)
  
  const remainingSlots = 5 - productForm.value.images.length
  const filesToProcess = files.slice(0, remainingSlots)
  
  if (files.length > remainingSlots) {
    toast.warning(`Only ${remainingSlots} more images allowed. Extra files ignored.`)
  }
  
  filesToProcess.forEach(file => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error(`${file.name} is too large (max 5MB)`)
      return
    }
    
    const reader = new FileReader()
    reader.onload = (e) => {
      productForm.value.images.push(e.target.result)
    }
    reader.readAsDataURL(file)
  })
  
  event.target.value = ''
}

const removeImage = (index) => {
  productForm.value.images.splice(index, 1)
}

const editProduct = (product) => {
  editingProduct.value = product
  productForm.value = { 
    name: product.name || '',
    sellerName: product.sellerName || storeData.value.name || '',
    sellerPhotoURL: product.sellerPhotoURL || storeData.value.photoURL || '',
    category: product.category || 'hoodies',
    price: product.price || 0,
    stock: product.stock || 0,
    description: product.description || '',
    sizes: [...(product.sizes || [])],
    images: [...(product.images || [])],
    estimatedDelivery: product.estimatedDelivery || '7-14 business days',
    isActive: product.isActive !== false,
    sellerId: product.sellerId || authStore.user?.uid
  }
  showAddProduct.value = true
}

const closeModal = () => {
  showAddProduct.value = false
  setTimeout(() => {
    resetForm()
  }, 300)
}

const toggleProductStatus = async (product) => {
  const result = await productsStore.updateProduct(product.id, {
    isActive: !product.isActive
  })
  if (result.success) {
    toast.success(product.isActive ? 'Product deactivated' : 'Product activated')
  } else {
    toast.error(result.error || 'Failed to update status')
  }
}

const deleteProduct = async (product) => {
  if (!confirm('Are you sure you want to delete this product?')) return
  
  const result = await productsStore.removeProduct(product.id)
  if (result.success) {
    toast.success('Product deleted')
  } else {
    toast.error(result.error || 'Failed to delete product')
  }
}

const saveProduct = async () => {
  if (!isFormValid.value) {
    toast.error('Please fill in all required fields and add at least one image')
    return
  }
  
  saving.value = true
  
  try {
    if (!authStore.user?.uid) {
      toast.error('Authentication error. Please log in again.')
      saving.value = false
      return
    }
    
    const productData = {
      ...productForm.value,
      sellerId: authStore.user.uid,
      sellerName: productForm.value.sellerName || storeData.value.name || 'Unknown Seller',
      sellerPhotoURL: storeData.value.photoURL || ''
    }
    
    if (editingProduct.value) {
      const existingImages = productData.images.filter(img => !img.startsWith('data:'))
      const newImages = productData.images.filter(img => img.startsWith('data:'))
      
      const result = await productsStore.editProduct(
        editingProduct.value.id, 
        { ...productData, images: existingImages },
        newImages
      )
      
      if (result.success) {
        toast.success('Product updated successfully')
        closeModal()
      } else {
        toast.error(result.error || 'Failed to update product')
      }
    } else {
      const imageFiles = productData.images.filter(img => img.startsWith('data:'))
      
      const result = await productsStore.addProduct(productData, imageFiles)
      if (result.success) {
        toast.success('Product created successfully')
        closeModal()
        await loadSellerProducts()
      } else {
        toast.error(result.error || 'Failed to create product')
      }
    }
  } catch (error) {
    toast.error('An unexpected error occurred')
    console.error(error)
  } finally {
    saving.value = false
  }
}

const resetForm = () => {
  productForm.value = {
    name: '',
    category: 'hoodies',
    price: 0,
    stock: 0,
    description: '',
    sizes: [],
    images: [],
    estimatedDelivery: '7-14 business days',
    isActive: true,
    sellerId: '',
    sellerName: storeData.value.name || '',
    sellerPhotoURL: storeData.value.photoURL || ''
  }
  editingProduct.value = null
}

const loadSellerProducts = async () => {
  if (!authStore.user?.uid) return
  
  loadingData.value = true
  
  const result = await productsStore.fetchProducts({ 
    sellerId: authStore.user.uid 
  })
  
  if (!result.success) {
    toast.error(result.error || 'Failed to load products')
  }
  
  loadingData.value = false
}

const updateOrderStatus = async (order, status) => {
  const result = await ordersStore.updateStatus(order.id, status)
  if (result.success) {
    toast.success('Order status updated')
  } else {
    toast.error(result.error || 'Failed to update order')
  }
}

// Watch for auth state changes
watch(() => authStore.user, (newUser) => {
  if (newUser?.uid) {
    loadStoreData()
    loadSellerProducts()
  }
}, { immediate: true })

onMounted(async () => {
  if (!authStore.user?.uid) return
  
  await Promise.all([
    loadStoreData(),
    loadSellerProducts(),
    ordersStore.fetchOrders()
  ])
  
  productForm.value.sellerName = storeData.value.name || ''
  productForm.value.sellerPhotoURL = storeData.value.photoURL || ''
})
</script>
<template>
  <div class="min-h-screen bg-ichigo-black">
    <!-- Page Header -->
    <div class="bg-ichigo-dark py-16">
      <div class="container-custom">
        <h1 class="font-display text-4xl md:text-5xl font-bold text-white uppercase">
          Admin Dashboard
        </h1>
        <p class="text-white/60 mt-2">
          Manage your store and monitor performance
        </p>
      </div>
    </div>
    
    <!-- Dashboard Content -->
    <div class="container-custom py-12">
      <!-- Stats Grid -->
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12">
        <div class="bg-ichigo-dark border border-white/10 p-6">
          <p class="text-white/60 text-sm mb-2">Total Revenue</p>
          <p class="text-ichigo-accent font-display text-3xl">{{ currencyStore.formatPrice(totalRevenue) }}</p>
        </div>
        <div class="bg-ichigo-dark border border-white/10 p-6">
          <p class="text-white/60 text-sm mb-2">Total Orders</p>
          <p class="text-white font-display text-3xl">{{ ordersStore.orders.length }}</p>
        </div>
        <div class="bg-ichigo-dark border border-white/10 p-6">
          <p class="text-white/60 text-sm mb-2">Total Products</p>
          <p class="text-white font-display text-3xl">{{ productsStore.products.length }}</p>
        </div>
        <div class="bg-ichigo-dark border border-white/10 p-6">
          <p class="text-white/60 text-sm mb-2">Total Users</p>
          <p class="text-ichigo-gold font-display text-3xl">{{ users.length }}</p>
        </div>
        <div class="bg-ichigo-dark border border-white/10 p-6">
          <p class="text-white/60 text-sm mb-2">Banned Users</p>
          <p class="text-red-500 font-display text-3xl">{{ bannedUsersCount }}</p>
        </div>
      </div>
      
      <!-- Tabs -->
      <div class="flex border-b border-white/10 mb-8 overflow-x-auto">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          class="px-6 py-4 font-display uppercase tracking-wider transition-colors whitespace-nowrap"
          :class="activeTab === tab.id
            ? 'text-ichigo-accent border-b-2 border-ichigo-accent'
            : 'text-white/60 hover:text-white'"
        >
          {{ tab.name }}
        </button>
      </div>
      
      <!-- Products Tab -->
      <div v-if="activeTab === 'products'" class="space-y-6">
        <div class="flex justify-between items-center">
          <h2 class="font-display text-xl text-white uppercase">All Products</h2>
          <button
            @click="showAddProduct = true"
            class="bg-ichigo-accent text-white px-6 py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
          >
            <v-icon icon="mdi-plus" class="mr-2" />
            Add Product
          </button>
        </div>
        
        <div class="bg-ichigo-dark border border-white/10 overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-white/10">
                <th class="text-left text-white/60 p-4">Product</th>
                <th class="text-left text-white/60 p-4">Category</th>
                <th class="text-left text-white/60 p-4">Price</th>
                <th class="text-left text-white/60 p-4">Stock</th>
                <th class="text-left text-white/60 p-4">Status</th>
                <th class="text-left text-white/60 p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="product in productsStore.products"
                :key="product.id"
                class="border-b border-white/10 last:border-0"
              >
                <td class="p-4">
                  <div class="flex items-center gap-3">
                    <img :src="product.images?.[0]" class="w-12 h-12 object-cover" />
                    <span class="text-white">{{ product.name }}</span>
                  </div>
                </td>
                <td class="p-4 text-white/60 capitalize">{{ product.category }}</td>
                <td class="p-4 text-ichigo-accent">{{ currencyStore.formatPrice(product.price) }}</td>
                <td class="p-4 text-white">{{ product.stock }}</td>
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
                      @click="deleteProduct(product)"
                      class="w-8 h-8 bg-ichigo-black flex items-center justify-center text-white/60 hover:text-red-500 transition-colors"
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
      
      <!-- Orders Tab -->
      <div v-else-if="activeTab === 'orders'" class="space-y-6">
        <h2 class="font-display text-xl text-white uppercase">All Orders</h2>
        
        <div class="bg-ichigo-dark border border-white/10 overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-white/10">
                <th class="text-left text-white/60 p-4">Order #</th>
                <th class="text-left text-white/60 p-4">Customer</th>
                <th class="text-left text-white/60 p-4">Date</th>
                <th class="text-left text-white/60 p-4">Total</th>
                <th class="text-left text-white/60 p-4">Status</th>
                <th class="text-left text-white/60 p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="order in ordersStore.orders"
                :key="order.id"
                class="border-b border-white/10 last:border-0"
              >
                <td class="p-4 text-white">#{{ order.id.slice(-8).toUpperCase() }}</td>
                <td class="p-4 text-white/60">{{ order.buyerName }}</td>
                <td class="p-4 text-white/60">{{ formatDate(order.createdAt) }}</td>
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
                <td class="p-4">
                  <router-link
                    :to="`/orders/${order.id}`"
                    class="text-ichigo-accent hover:underline text-sm"
                  >
                    View
                  </router-link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <!-- Refunds Tab -->
      <div v-else-if="activeTab === 'refunds'" class="space-y-6">
        <h2 class="font-display text-xl text-white uppercase">Refund Requests</h2>
        
        <div class="space-y-4">
          <div
            v-for="order in ordersStore.refundRequests"
            :key="order.id"
            class="bg-ichigo-dark border border-white/10 p-6"
          >
            <div class="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <p class="text-white/60 text-sm">Order #{{ order.id.slice(-8).toUpperCase() }}</p>
                <p class="text-white">{{ order.buyerName }}</p>
              </div>
              <div class="text-right">
                <p class="text-ichigo-accent font-display">{{ currencyStore.formatPrice(order.total) }}</p>
              </div>
            </div>
            <div class="bg-ichigo-black p-4 mb-4">
              <p class="text-white/60 text-sm mb-1">Refund Reason:</p>
              <p class="text-white">{{ order.refundReason }}</p>
            </div>
            <div class="flex gap-3">
              <button
                @click="approveRefund(order)"
                class="bg-green-500 text-white px-4 py-2 font-display uppercase text-sm hover:bg-green-600 transition-colors"
              >
                Approve
              </button>
              <button
                @click="rejectRefund(order)"
                class="bg-red-500 text-white px-4 py-2 font-display uppercase text-sm hover:bg-red-600 transition-colors"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Users Management Tab -->
      <div v-else-if="activeTab === 'users'" class="space-y-6">
        <div class="flex flex-wrap justify-between items-center gap-4">
          <h2 class="font-display text-xl text-white uppercase">User Management</h2>
          
          <div class="flex gap-3">
            <input
              v-model="userSearchQuery"
              type="text"
              placeholder="Search users..."
              class="bg-ichigo-black border border-white/20 text-white px-4 py-2"
            />
            <select
              v-model="userRoleFilter"
              class="bg-ichigo-black border border-white/20 text-white px-4 py-2"
            >
              <option value="">All Roles</option>
              <option value="buyer">Buyer</option>
              <option value="seller">Seller</option>
              <option value="admin">Admin</option>
              <option value="customer_service">Customer Service</option>
            </select>
          </div>
        </div>

        <!-- Users Table -->
        <div class="bg-ichigo-dark border border-white/10 overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-white/10">
                <th class="text-left text-white/60 p-4">User</th>
                <th class="text-left text-white/60 p-4">Role</th>
                <th class="text-left text-white/60 p-4">Status</th>
                <th class="text-left text-white/60 p-4">Joined</th>
                <th class="text-left text-white/60 p-4">Orders</th>
                <th class="text-left text-white/60 p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="user in filteredUsers"
                :key="user.uid"
                class="border-b border-white/10 last:border-0"
                :class="{ 'opacity-50': user.isBanned }"
              >
                <td class="p-4">
                  <div class="flex items-center gap-3">
                    <div class="relative">
                      <img 
                        :src="user.profilePictureUrl || user.photoURL || 'https://via.placeholder.com/40/333333/666666?text=User'" 
                        class="w-10 h-10 rounded-full object-cover border-2 border-white/20"
                        @error="$event.target.src = 'https://via.placeholder.com/40/333333/666666?text=User'"
                      />
                      <span 
                        v-if="user.isBanned"
                        class="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center"
                        title="Banned"
                      >
                        <v-icon icon="mdi-block-helper" size="10" color="white" />
                      </span>
                    </div>
                    <div>
                      <p class="text-white font-medium">{{ user.displayName || 'No Name' }}</p>
                      <p class="text-white/40 text-sm">{{ user.email }}</p>
                    </div>
                  </div>
                </td>
                <td class="p-4">
                  <span 
                    class="px-2 py-1 text-xs font-display uppercase"
                    :class="getRoleBadgeClass(user.role)"
                  >
                    {{ user.role || 'buyer' }}
                  </span>
                </td>
                <td class="p-4">
                  <span 
                    class="px-2 py-1 text-xs font-display uppercase"
                    :class="user.isActive ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'"
                  >
                    {{ user.isBanned ? 'BANNED' : (user.isActive ? 'Active' : 'Inactive') }}
                  </span>
                </td>
                <td class="p-4 text-white/60">{{ formatDate(user.createdAt) }}</td>
                <td class="p-4 text-white">{{ getUserOrderCount(user.uid) }}</td>
                <td class="p-4">
                  <div class="flex gap-2">
                    <button
                      @click="viewUserDetails(user)"
                      class="w-8 h-8 bg-ichigo-black flex items-center justify-center text-white/60 hover:text-white hover:bg-ichigo-accent transition-colors"
                      title="View Details"
                    >
                      <v-icon icon="mdi-eye" size="16" />
                    </button>
                    <button
                      @click="toggleUserStatus(user)"
                      class="w-8 h-8 bg-ichigo-black flex items-center justify-center transition-colors"
                      :class="user.isActive ? 'text-yellow-500 hover:text-yellow-400' : 'text-green-500 hover:text-green-400'"
                      :title="user.isActive ? 'Deactivate' : 'Activate'"
                    >
                      <v-icon :icon="user.isActive ? 'mdi-pause' : 'mdi-play'" size="16" />
                    </button>
                    <button
                      @click="toggleBanUser(user)"
                      class="w-8 h-8 bg-ichigo-black flex items-center justify-center transition-colors"
                      :class="user.isBanned ? 'text-green-500 hover:text-green-400' : 'text-red-500 hover:text-red-400'"
                      :title="user.isBanned ? 'Unban User' : 'Ban User'"
                    >
                      <v-icon :icon="user.isBanned ? 'mdi-account-check' : 'mdi-block-helper'" size="16" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="filteredUsers.length === 0" class="text-center py-12 text-white/40">
          No users found matching your criteria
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
            <div>
              <label class="text-white/60 text-sm mb-2 block">Product Name</label>
              <input
                v-model="productForm.name"
                type="text"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3"
              />
            </div>
            <div>
              <label class="text-white/60 text-sm mb-2 block">Category</label>
              <select
                v-model="productForm.category"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3"
              >
                <option value="hoodies">Hoodies</option>
                <option value="tshirts">T-Shirts</option>
                <option value="accessories">Accessories</option>
                <option value="outerwear">Outerwear</option>
                <option value="bottoms">Bottoms</option>
              </select>
            </div>
            <div>
              <label class="text-white/60 text-sm mb-2 block">Price</label>
              <input
                v-model.number="productForm.price"
                type="number"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3"
              />
            </div>
            <div>
              <label class="text-white/60 text-sm mb-2 block">Sale Price (optional)</label>
              <input
                v-model.number="productForm.salePrice"
                type="number"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3"
              />
            </div>
            <div>
              <label class="text-white/60 text-sm mb-2 block">Stock</label>
              <input
                v-model.number="productForm.stock"
                type="number"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3"
              />
            </div>
            <div>
              <label class="text-white/60 text-sm mb-2 block">SKU</label>
              <input
                v-model="productForm.sku"
                type="text"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3"
              />
            </div>
            <div class="md:col-span-2">
              <label class="text-white/60 text-sm mb-2 block">Description</label>
              <textarea
                v-model="productForm.description"
                rows="3"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3"
              />
            </div>
            <div class="md:col-span-2">
              <label class="text-white/60 text-sm mb-2 block">Sizes (comma separated)</label>
              <input
                v-model="sizesInput"
                type="text"
                placeholder="XS, S, M, L, XL"
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3"
              />
            </div>
          </div>
        </v-card-text>
        <v-card-actions class="p-6 border-t border-white/10">
          <button
            @click="showAddProduct = false"
            class="border border-white/20 text-white px-6 py-3 font-display uppercase text-sm hover:border-white transition-colors mr-3"
          >
            Cancel
          </button>
          <button
            @click="saveProduct"
            class="bg-ichigo-accent text-white px-6 py-3 font-display uppercase text-sm hover:bg-black hover:text-ichigo-black transition-colors"
          >
            {{ editingProduct ? 'Update' : 'Create' }}
          </button>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- User Details Modal -->
    <v-dialog v-model="showUserModal" max-width="600">
      <v-card class="bg-ichigo-dark" v-if="selectedUser">
        <v-card-title class="p-6 border-b border-white/10">
          <div class="flex items-center gap-4">
            <img 
              :src="selectedUser.profilePictureUrl || selectedUser.photoURL || 'https://via.placeholder.com/60/333333/666666?text=User'" 
              class="w-16 h-16 rounded-full object-cover border-2 border-ichigo-accent"
            />
            <div>
              <h3 class="font-display text-xl text-white uppercase">{{ selectedUser.displayName || 'Unknown User' }}</h3>
              <p class="text-white/60 text-sm">{{ selectedUser.email }}</p>
            </div>
          </div>
        </v-card-title>
        <v-card-text class="p-6">
          <div class="grid md:grid-cols-2 gap-6">
            <div class="space-y-4">
              <div>
                <p class="text-white/40 text-sm mb-1">User ID</p>
                <p class="text-white font-mono text-sm">{{ selectedUser.uid }}</p>
              </div>
              <div>
                <p class="text-white/40 text-sm mb-1">Role</p>
                <select
                  v-model="selectedUser.role"
                  @change="updateUserRole(selectedUser, $event.target.value)"
                  class="w-full bg-ichigo-black border border-white/20 text-white px-3 py-2"
                >
                  <option value="buyer">Buyer</option>
                  <option value="seller">Seller</option>
                  <option value="admin">Admin</option>
                  <option value="customer_service">Customer Service</option>
                </select>
              </div>
              <div>
                <p class="text-white/40 text-sm mb-1">Phone</p>
                <p class="text-white">{{ selectedUser.phoneNumber || 'Not provided' }}</p>
              </div>
            </div>
            <div class="space-y-4">
              <div>
                <p class="text-white/40 text-sm mb-1">Account Status</p>
                <p :class="selectedUser.isBanned ? 'text-red-500' : (selectedUser.isActive ? 'text-green-500' : 'text-yellow-500')">
                  {{ selectedUser.isBanned ? 'BANNED' : (selectedUser.isActive ? 'Active' : 'Inactive') }}
                </p>
              </div>
              <div>
                <p class="text-white/40 text-sm mb-1">Joined Date</p>
                <p class="text-white">{{ formatDate(selectedUser.createdAt) }}</p>
              </div>
              <div>
                <p class="text-white/40 text-sm mb-1">Total Orders</p>
                <p class="text-ichigo-accent font-display text-xl">{{ getUserOrderCount(selectedUser.uid) }}</p>
              </div>
            </div>
          </div>

          <!-- Address Info -->
          <div class="mt-6 pt-6 border-t border-white/10">
            <p class="text-white/40 text-sm mb-2">Shipping Address</p>
            <div v-if="selectedUser.address && (selectedUser.address.street || selectedUser.address.city)" class="text-white">
              <p>{{ selectedUser.address.street }}</p>
              <p>{{ selectedUser.address.city }}, {{ selectedUser.address.state }} {{ selectedUser.address.zipCode }}</p>
              <p>{{ selectedUser.address.country }}</p>
            </div>
            <p v-else class="text-white/40">No address provided</p>
          </div>

          <!-- Banner Preview -->
          <div v-if="selectedUser.bannerUrl" class="mt-6">
            <p class="text-white/40 text-sm mb-2">Profile Banner</p>
            <img :src="selectedUser.bannerUrl" class="w-full h-32 object-cover rounded" />
          </div>
        </v-card-text>
        <v-card-actions class="p-6 border-t border-white/10">
          <button
            @click="showUserModal = false"
            class="border border-white/20 text-white px-6 py-3 font-display uppercase text-sm hover:border-white transition-colors mr-3"
          >
            Close
          </button>
          <button
            v-if="!selectedUser.isBanned"
            @click="toggleBanUser(selectedUser); showUserModal = false"
            class="bg-red-500 text-white px-6 py-3 font-display uppercase text-sm hover:bg-red-600 transition-colors"
          >
            Ban User
          </button>
          <button
            v-else
            @click="toggleBanUser(selectedUser); showUserModal = false"
            class="bg-green-500 text-white px-6 py-3 font-display uppercase text-sm hover:bg-green-600 transition-colors"
          >
            Unban User
          </button>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useProductsStore } from '@/stores/products'
import { useOrdersStore, ORDER_STATUS } from '@/stores/orders'
import { useCurrencyStore } from '@/stores/currency'
import { useToast } from '@/composables/useToast'
import { 
  collection, 
  getDocs, 
  updateDoc, 
  doc, 
  query, 
  where,
  serverTimestamp 
} from 'firebase/firestore'
import { db } from '@/firebase/config'
import moment from 'moment'

const productsStore = useProductsStore()
const ordersStore = useOrdersStore()
const currencyStore = useCurrencyStore()
const toast = useToast()

const activeTab = ref('products')
const showAddProduct = ref(false)
const editingProduct = ref(null)
const sizesInput = ref('')

// User management refs
const users = ref([])
const userSearchQuery = ref('')
const userRoleFilter = ref('')
const showUserModal = ref(false)
const selectedUser = ref(null)

const tabs = [
  { id: 'products', name: 'Products' },
  { id: 'orders', name: 'Orders' },
  { id: 'refunds', name: 'Refunds' },
  { id: 'users', name: 'Users' }
]

const productForm = ref({
  name: '',
  category: 'hoodies',
  price: 0,
  salePrice: null,
  stock: 0,
  sku: '',
  description: '',
  sizes: [],
  isActive: true
})

const totalRevenue = computed(() => ordersStore.totalRevenue)

const bannedUsersCount = computed(() => users.value.filter(u => u.isBanned).length)

const filteredUsers = computed(() => {
  let result = users.value
  
  // Search filter
  if (userSearchQuery.value) {
    const query = userSearchQuery.value.toLowerCase()
    result = result.filter(user => 
      user.displayName?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user.uid?.toLowerCase().includes(query)
    )
  }
  
  // Role filter
  if (userRoleFilter.value) {
    result = result.filter(user => user.role === userRoleFilter.value)
  }
  
  return result
})

const formatDate = (timestamp) => {
  if (!timestamp) return 'N/A'
  return moment(timestamp.toDate ? timestamp.toDate() : timestamp).format('MMM D, YYYY')
}

const getRoleBadgeClass = (role) => {
  switch (role) {
    case 'admin': return 'bg-purple-500/20 text-purple-500'
    case 'seller': return 'bg-blue-500/20 text-blue-500'
    case 'customer_service': return 'bg-orange-500/20 text-orange-500'
    default: return 'bg-gray-500/20 text-gray-400'
  }
}

const getUserOrderCount = (userId) => {
  return ordersStore.orders.filter(order => order.buyerId === userId).length
}

// User Management Functions
const fetchUsers = async () => {
  try {
    const usersSnapshot = await getDocs(collection(db, 'users'))
    users.value = usersSnapshot.docs.map(doc => ({
      uid: doc.id,
      ...doc.data()
    }))
  } catch (error) {
    console.error('Error fetching users:', error)
    toast.error('Failed to load users')
  }
}

const viewUserDetails = (user) => {
  selectedUser.value = user
  showUserModal.value = true
}

const toggleUserStatus = async (user) => {
  try {
    const newStatus = !user.isActive
    await updateDoc(doc(db, 'users', user.uid), {
      isActive: newStatus,
      updatedAt: serverTimestamp()
    })
    user.isActive = newStatus
    toast.success(`User ${newStatus ? 'activated' : 'deactivated'} successfully`)
  } catch (error) {
    console.error('Error updating user status:', error)
    toast.error('Failed to update user status')
  }
}

const toggleBanUser = async (user) => {
  const action = user.isBanned ? 'unban' : 'ban'
  if (!confirm(`Are you sure you want to ${action} this user?`)) return
  
  try {
    const newBanStatus = !user.isBanned
    await updateDoc(doc(db, 'users', user.uid), {
      isBanned: newBanStatus,
      isActive: newBanStatus ? false : user.isActive,
      bannedAt: newBanStatus ? serverTimestamp() : null,
      updatedAt: serverTimestamp()
    })
    user.isBanned = newBanStatus
    if (newBanStatus) user.isActive = false
    toast.success(`User ${action}ned successfully`)
  } catch (error) {
    console.error('Error banning user:', error)
    toast.error(`Failed to ${action} user`)
  }
}

const updateUserRole = async (user, newRole) => {
  try {
    await updateDoc(doc(db, 'users', user.uid), {
      role: newRole,
      updatedAt: serverTimestamp()
    })
    toast.success('User role updated')
  } catch (error) {
    console.error('Error updating role:', error)
    toast.error('Failed to update role')
  }
}

const editProduct = (product) => {
  editingProduct.value = product
  productForm.value = { ...product }
  sizesInput.value = product.sizes?.join(', ') || ''
  showAddProduct.value = true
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
  productForm.value.sizes = sizesInput.value.split(',').map(s => s.trim()).filter(Boolean)
  
  if (editingProduct.value) {
    const result = await productsStore.editProduct(editingProduct.value.id, productForm.value)
    if (result.success) {
      toast.success('Product updated')
      showAddProduct.value = false
    } else {
      toast.error(result.error || 'Failed to update product')
    }
  } else {
    const result = await productsStore.addProduct(productForm.value)
    if (result.success) {
      toast.success('Product created')
      showAddProduct.value = false
      resetProductForm()
    } else {
      toast.error(result.error || 'Failed to create product')
    }
  }
}

const resetProductForm = () => {
  productForm.value = {
    name: '',
    category: 'hoodies',
    price: 0,
    salePrice: null,
    stock: 0,
    sku: '',
    description: '',
    sizes: [],
    isActive: true
  }
  sizesInput.value = ''
  editingProduct.value = null
}

const updateOrderStatus = async (order, status) => {
  const result = await ordersStore.updateStatus(order.id, status)
  if (result.success) {
    toast.success('Order status updated')
  } else {
    toast.error(result.error || 'Failed to update order')
  }
}

const approveRefund = async (order) => {
  const result = await ordersStore.approveRefund(order.id)
  if (result.success) {
    toast.success('Refund approved')
  } else {
    toast.error(result.error || 'Failed to approve refund')
  }
}

const rejectRefund = async (order) => {
  const result = await ordersStore.updateStatus(order.id, ORDER_STATUS.DELIVERED)
  if (result.success) {
    toast.success('Refund rejected')
  } else {
    toast.error(result.error || 'Failed to reject refund')
  }
}

onMounted(async () => {
  await Promise.all([
    productsStore.fetchProducts(),
    ordersStore.fetchOrders(),
    fetchUsers()
  ])
})
</script>
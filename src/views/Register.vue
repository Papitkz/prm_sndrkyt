<template>
  <div class="min-h-screen bg-neutral-950 flex items-center justify-center p-6">
    
    <!-- The "Box" Container -->
    <div class="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 bg-neutral-900 border border-white/5 overflow-hidden shadow-2xl">
      
      <!-- Left Side: Branding & Logo -->
      <div class="bg-ichigo-black p-12 flex flex-col justify-center items-center relative overflow-hidden">
        <div class="absolute inset-0 bg-gradient-to-br from-ichigo-accent/10 via-transparent to-transparent opacity-50"></div>
        
        <div class="relative z-10 text-center">
          <router-link to="/" class="inline-block mb-6">
            <span class="font-display text-6xl font-bold text-white tracking-widest">
              SNDRKYT<span class="text-ichigo-accent">.</span>
            </span>
          </router-link>
          
          <p class="text-white/50 max-w-xs mx-auto leading-relaxed">
            Join our community. Create an account to start selling or discovering unique fashion pieces.
          </p>
          
          <div class="mt-12 hidden lg:block">
            <div class="w-24 h-px bg-white/10 mx-auto mb-8"></div>
            <p class="text-white/30 text-xs uppercase tracking-widest">Create Account</p>
          </div>
        </div>
      </div>
      
      <!-- Right Side: Form -->
      <div class="p-8 lg:p-12 flex flex-col justify-center bg-neutral-900 overflow-y-auto max-h-screen">
        <div class="w-full max-w-md mx-auto">
          <h2 class="font-display text-3xl text-white mb-2">Create Account</h2>
          <p class="text-white/40 mb-6 text-sm">Start your journey with Ichigo today.</p>
          
          <button
            @click="googleSignUp"
            :disabled="authStore.loading"
            class="w-full bg-white text-ichigo-black py-3 font-semibold flex items-center justify-center gap-3 hover:bg-neutral-200 transition-colors mb-6 border border-white/10"
          >
            <v-icon icon="mdi-google" size="20" />
            Sign up with Google
          </button>
          
          <div class="relative mb-6">
            <div class="absolute inset-0 flex items-center">
              <div class="w-full border-t border-white/10"></div>
            </div>
            <div class="relative flex justify-center">
              <span class="bg-neutral-900 px-4 text-white/30 text-xs uppercase tracking-wider">or</span>
            </div>
          </div>
          
          <form @submit.prevent="emailRegister" class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
                <div>
                <label class="block text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wide">Name</label>
                <input v-model="form.displayName" type="text" required class="w-full bg-transparent border border-white/10 text-white px-4 py-2.5 outline-none focus:border-ichigo-accent transition-colors placeholder-neutral-600" placeholder="John Doe" />
                </div>
                <div>
                <label class="block text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wide">Role</label>
                <select v-model="form.role" class="w-full bg-transparent border border-white/10 text-white px-4 py-2.5 outline-none focus:border-ichigo-accent transition-colors appearance-none cursor-pointer">
                    <option value="buyer" class="bg-neutral-900">Buyer</option>
                    <option value="seller" class="bg-neutral-900">Seller</option>
                </select>
                </div>
            </div>
            
            <div>
              <label class="block text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wide">Email</label>
              <input v-model="form.email" type="email" required class="w-full bg-transparent border border-white/10 text-white px-4 py-2.5 outline-none focus:border-ichigo-accent transition-colors placeholder-neutral-600" placeholder="your@email.com" />
            </div>
            
            <div class="grid grid-cols-2 gap-4">
                <div>
                <label class="block text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wide">Password</label>
                <input v-model="form.password" :type="showPassword ? 'text' : 'password'" required class="w-full bg-transparent border border-white/10 text-white px-4 py-2.5 outline-none focus:border-ichigo-accent transition-colors placeholder-neutral-600" placeholder="Min 6 chars" />
                </div>
                <div>
                <label class="block text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wide">Confirm</label>
                <input v-model="form.confirmPassword" type="password" required class="w-full bg-transparent border border-white/10 text-white px-4 py-2.5 outline-none focus:border-ichigo-accent transition-colors placeholder-neutral-600" placeholder="Repeat" />
                </div>
            </div>
            
            <div class="pt-2">
              <label class="flex items-start cursor-pointer group">
                <input v-model="form.agreeTerms" type="checkbox" required class="sr-only peer" />
                <div class="w-4 h-4 mt-0.5 border border-white/20 bg-transparent rounded-sm peer-checked:bg-ichigo-accent peer-checked:border-ichigo-accent flex items-center justify-center transition-all">
                   <v-icon v-if="form.agreeTerms" icon="mdi-check" size="12" class="text-white" />
                </div>
                <span class="ml-2 text-white/40 text-xs leading-relaxed group-hover:text-white/60 transition-colors select-none">
                  I agree to the <router-link to="/terms" class="text-ichigo-accent hover:underline">Terms</router-link> and <router-link to="/privacy" class="text-ichigo-accent hover:underline">Privacy Policy</router-link>
                </span>
              </label>
            </div>
            
            <button
              type="submit"
              :disabled="authStore.loading"
              class="w-full bg-ichigo-accent text-white py-3 font-display uppercase tracking-wider text-sm hover:bg-black hover:text-ichigo-black transition-all duration-300 disabled:opacity-50 shadow-lg shadow-ichigo-accent/10 mt-4"
            >
              <v-icon v-if="authStore.loading" icon="mdi-loading" class="animate-spin mr-2" />
              Create Account
            </button>
          </form>
          
          <p class="text-center text-white/40 mt-6 text-sm">
            Already have an account? 
            <router-link to="/login" class="text-white font-medium hover:text-ichigo-accent transition-colors ml-1">Sign in</router-link>
          </p>
        </div>
      </div>
      
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore, USER_ROLES } from '../stores/auth'
import { useToast } from '@/composables/useToast'

const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()

const showPassword = ref(false)
const form = ref({
  displayName: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: 'buyer',
  agreeTerms: false
})

const googleSignUp = async () => {
  const result = await authStore.googleSignIn()
  if (result.success) {
    toast.success('Welcome to Sndrkyt Closet!')
    router.push('/')
  } else {
    toast.error(result.error || 'Registration failed')
  }
}

const emailRegister = async () => {
  if (form.value.password !== form.value.confirmPassword) {
    toast.error('Passwords do not match')
    return
  }
  if (form.value.password.length < 6) {
    toast.error('Password must be at least 6 characters')
    return
  }
  
  const role = form.value.role === 'seller' ? USER_ROLES.SELLER : USER_ROLES.BUYER
  
  const result = await authStore.emailRegister(
    form.value.email,
    form.value.password,
    form.value.displayName,
    role
  )
  
  if (result.success) {
    toast.success('Account created successfully!')
    router.push('/')
  } else {
    toast.error(result.error || 'Registration failed')
  }
}

onMounted(() => {
  if (authStore.isAuthenticated) router.push('/')
})
</script>
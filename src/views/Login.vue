<template>
  <div class="min-h-screen bg-neutral-950 flex items-center justify-center p-6">
    
    <!-- The "Box" Container -->
    <div class="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 bg-neutral-900 border border-white/5 overflow-hidden shadow-2xl">
      
      <!-- Left Side: Branding & Logo -->
      <div class="bg-ichigo-black p-12 flex flex-col justify-center items-center relative overflow-hidden">
        <!-- Decorative subtle gradient -->
        <div class="absolute inset-0 bg-gradient-to-br from-ichigo-accent/10 via-transparent to-transparent opacity-50"></div>
        
        <div class="relative z-10 text-center">
          <router-link to="/" class="inline-block mb-6">
            <span class="font-display text-6xl font-bold text-white tracking-widest">
              SNDRKYT<span class="text-ichigo-accent">.</span>
            </span>
          </router-link>
          
          <p class="text-white/50 max-w-xs mx-auto leading-relaxed">
            Enter your credentials to access your personalized dashboard and exclusive offers.
          </p>
          
          <div class="mt-12 hidden lg:block">
            <div class="w-24 h-px bg-white/10 mx-auto mb-8"></div>
            <p class="text-white/30 text-xs uppercase tracking-widest">Secure Login</p>
          </div>
        </div>
      </div>
      
      <!-- Right Side: Form -->
      <div class="p-8 lg:p-12 flex flex-col justify-center bg-neutral-900">
        <div class="w-full max-w-md mx-auto">
          <h2 class="font-display text-3xl text-white mb-2">Sign In</h2>
          <p class="text-white/40 mb-8 text-sm">Welcome back. Please enter your details.</p>
          
          <!-- Google Sign In -->
          <button
            @click="googleSignIn"
            :disabled="authStore.loading"
            class="w-full bg-white text-ichigo-black py-3 font-semibold flex items-center justify-center gap-3 hover:bg-neutral-200 transition-colors mb-6 border border-white/10"
          >
            <v-icon icon="mdi-google" size="20" />
            Continue with Google
          </button>
          
          <div class="relative mb-6">
            <div class="absolute inset-0 flex items-center">
              <div class="w-full border-t border-white/10"></div>
            </div>
            <div class="relative flex justify-center">
              <span class="bg-neutral-900 px-4 text-white/30 text-xs uppercase tracking-wider">or</span>
            </div>
          </div>
          
          <!-- Form -->
          <form @submit.prevent="emailLogin" class="space-y-5">
            <div>
              <label class="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wide">Email</label>
              <input
                v-model="form.email"
                type="email"
                required
                class="w-full bg-transparent border border-white/10 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors placeholder-neutral-600"
                placeholder="Enter your email"
              />
            </div>
            
            <div>
              <label class="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wide">Password</label>
              <div class="relative">
                <input
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  class="w-full bg-transparent border border-white/10 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors placeholder-neutral-600 pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                >
                  <v-icon :icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'" size="20" />
                </button>
              </div>
            </div>
            
            <div class="flex items-center justify-between text-sm">
              <label class="flex items-center cursor-pointer group">
                <input v-model="form.remember" type="checkbox" class="sr-only peer" />
                <div class="w-4 h-4 border border-white/20 bg-transparent rounded-sm peer-checked:bg-ichigo-accent peer-checked:border-ichigo-accent flex items-center justify-center transition-all">
                   <v-icon v-if="form.remember" icon="mdi-check" size="12" class="text-white" />
                </div>
                <span class="ml-2 text-white/50 group-hover:text-white/70 transition-colors select-none">Remember me</span>
              </label>
              <router-link to="/forgot-password" class="text-ichigo-accent hover:text-white transition-colors">
                Forgot password?
              </router-link>
            </div>
            
            <button
              type="submit"
              :disabled="authStore.loading"
              class="w-full bg-ichigo-accent text-white py-3 font-display uppercase tracking-wider text-sm hover:bg-black hover:text-ichigo-black transition-all duration-300 disabled:opacity-50 shadow-lg shadow-ichigo-accent/10"
            >
              <v-icon v-if="authStore.loading" icon="mdi-loading" class="animate-spin mr-2" />
              Sign In
            </button>
          </form>
          
          <p class="text-center text-white/40 mt-8 text-sm">
            Don't have an account? 
            <router-link to="/register" class="text-white font-medium hover:text-ichigo-accent transition-colors ml-1">Sign up</router-link>
          </p>
        </div>
      </div>
      
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()

const showPassword = ref(false)
const form = ref({
  email: '',
  password: '',
  remember: false
})

const googleSignIn = async () => {
  const result = await authStore.googleSignIn()
  if (result.success) {
    toast.success('Welcome back!')
    router.push(route.query.redirect || '/')
  } else {
    toast.error(result.error || 'Login failed')
  }
}

const emailLogin = async () => {
  const result = await authStore.emailLogin(form.value.email, form.value.password)
  if (result.success) {
    toast.success('Welcome back!')
    router.push(route.query.redirect || '/')
  } else {
    toast.error(result.error || 'Invalid credentials')
  }
}

onMounted(() => {
  if (authStore.isAuthenticated) router.push('/')
})
</script>
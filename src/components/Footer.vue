<template>
  <footer class="bg-ichigo-black border-t border-white/10">
    <!-- Newsletter Section -->
    <div class="container-custom py-16 border-b border-white/10">
      <div class="grid md:grid-cols-2 gap-8 items-center">
        <div>
          <h3 class="font-display text-2xl md:text-3xl font-bold text-white mb-2">
            JOIN THE <span class="text-ichigo-accent">Sndrkyt</span>
          </h3>
          <p class="text-white/60">
            Subscribe for exclusive drops, early access, and member-only discounts.
          </p>
        </div>
        <div class="flex gap-4">
          <input
            v-model="email"
            type="email"
            placeholder="Enter your email"
            class="flex-1 bg-ichigo-dark border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
          />
          <button 
            @click="subscribe"
            class="bg-ichigo-accent text-white px-6 py-3 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
          >
            Subscribe
          </button>
        </div>
      </div>
    </div>
    
    <!-- Main Footer -->
    <div class="container-custom py-16">
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
        <!-- Brand -->
        <div class="col-span-2 md:col-span-4 lg:col-span-1">
          <router-link to="/" class="inline-block mb-6">
            <span class="font-display text-3xl font-bold text-white tracking-wider">
              SNDRKYT<span class="text-ichigo-accent">.</span>
            </span>
          </router-link>
          <p class="text-white/60 text-sm mb-6">
            Premium anime-inspired streetwear. Limited drops. Bold designs. Wear your passion.
          </p>
          <div class="flex space-x-4">
            <a 
              v-for="social in socials" 
              :key="social.name"
              :href="social.url"
              target="_blank"
              class="w-10 h-10 bg-ichigo-dark flex items-center justify-center text-white/60 hover:text-white hover:bg-ichigo-accent transition-all"
            >
              <v-icon :icon="social.icon" size="20" />
            </a>
          </div>
        </div>
        
        <!-- Shop -->
        <div>
          <h4 class="font-display text-white uppercase tracking-wider mb-6">Shop</h4>
          <ul class="space-y-3">
            <li v-for="link in shopLinks" :key="link.name">
              <router-link 
                :to="link.path"
                class="text-white/60 hover:text-ichigo-accent text-sm transition-colors"
              >
                {{ link.name }}
              </router-link>
            </li>
          </ul>
        </div>
        
        <!-- Support -->
        <div>
          <h4 class="font-display text-white uppercase tracking-wider mb-6">Support</h4>
          <ul class="space-y-3">
            <li v-for="link in supportLinks" :key="link.name">
              <router-link 
                :to="link.path"
                class="text-white/60 hover:text-ichigo-accent text-sm transition-colors"
              >
                {{ link.name }}
              </router-link>
            </li>
          </ul>
        </div>
        
        <!-- Company -->
        <div>
          <h4 class="font-display text-white uppercase tracking-wider mb-6">Company</h4>
          <ul class="space-y-3">
            <li v-for="link in companyLinks" :key="link.name">
              <router-link 
                :to="link.path"
                class="text-white/60 hover:text-ichigo-accent text-sm transition-colors"
              >
                {{ link.name }}
              </router-link>
            </li>
          </ul>
        </div>
        
        <!-- Contact -->
        <div>
          <h4 class="font-display text-white uppercase tracking-wider mb-6">Contact</h4>
          <ul class="space-y-3 text-white/60 text-sm">
            <li class="flex items-start">
              <v-icon icon="mdi-email-outline" size="18" class="mr-2 mt-0.5" />
              support@ichigocloset.com
            </li>
            <li class="flex items-start">
              <v-icon icon="mdi-phone-outline" size="18" class="mr-2 mt-0.5" />
              +1 (555) 123-4567
            </li>
            <li class="flex items-start">
              <v-icon icon="mdi-map-marker-outline" size="18" class="mr-2 mt-0.5" />
              General Trias, Cavite 4107
            </li>
          </ul>
        </div>
      </div>
    </div>
    
    <!-- Payment Methods -->
    <div class="border-t border-white/10">
      <div class="container-custom py-6">
        <div class="flex flex-col md:flex-row items-center justify-between gap-4">
          <p class="text-white/40 text-sm">
            © {{ currentYear }} Sndrkyt Closet. All rights reserved.
          </p>
          <div class="flex items-center space-x-4">
            <v-icon icon="mdi-credit-card" size="28" class="text-white/40" />
            <v-icon icon="mdi-credit-card-outline" size="28" class="text-white/40" />
            <v-icon icon="mdi-paypal" size="28" class="text-white/40" />
            <v-icon icon="mdi-apple" size="28" class="text-white/40" />
            <v-icon icon="mdi-google" size="28" class="text-white/40" />
          </div>
        </div>
      </div>
    </div>
    
    <!-- Bottom Marquee -->
    <div class="bg-ichigo-accent py-3 overflow-hidden">
      <div class="flex whitespace-nowrap animate-marquee">
        <span 
          v-for="n in 10" 
          :key="n"
          class="text-white font-display text-sm tracking-widest uppercase mx-8"
        >
          FREE SHIPPING ON ORDERS OVER $100 • LIMITED DROPS • EXCLUSIVE DESIGNS • WEAR YOUR PASSION •
        </span>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from '@/composables/useToast'

const toast = useToast()
const email = ref('')

const currentYear = computed(() => new Date().getFullYear())

const socials = [
  { name: 'Instagram', icon: 'mdi-instagram', url: '#' },
  { name: 'Twitter', icon: 'mdi-twitter', url: '#' },
  { name: 'TikTok', icon: 'mdi-music-note', url: '#' },
  { name: 'Discord', icon: 'mdi-discord', url: '#' }
]

const shopLinks = [
  { name: 'New Arrivals', path: '/shop/new' },
  { name: 'Best Sellers', path: '/shop/bestsellers' },
  { name: 'Hoodies', path: '/shop/hoodies' },
  { name: 'T-Shirts', path: '/shop/tshirts' },
  { name: 'Accessories', path: '/shop/accessories' },
  { name: 'Sale', path: '/shop/sale' }
]

const supportLinks = [
  { name: 'FAQ', path: '/faq' },
  { name: 'Shipping Info', path: '/shipping' },
  { name: 'Returns & Refunds', path: '/returns' },
  { name: 'Size Guide', path: '/size-guide' },
  { name: 'Track Order', path: '/track-order' },
  { name: 'Contact Us', path: '/contact' }
]

const companyLinks = [
  { name: 'About Us', path: '/about' },
  { name: 'Our Story', path: '/about' },
  { name: 'Careers', path: '/careers' },
  { name: 'Press', path: '/press' },
  { name: 'Terms of Service', path: '/terms' },
  { name: 'Privacy Policy', path: '/privacy' }
]

const subscribe = () => {
  if (!email.value) {
    toast.error('Please enter your email')
    return
  }
  
  // TODO: Implement newsletter subscription
  toast.success('Thank you for subscribing!')
  email.value = ''
}
</script>

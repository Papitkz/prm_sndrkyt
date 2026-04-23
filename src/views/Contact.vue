<template>
  <div class="min-h-screen bg-ichigo-black">
    <!-- Page Header -->
    <div class="bg-ichigo-dark py-16">
      <div class="container-custom">
        <h1 class="font-display text-4xl md:text-5xl font-bold text-white uppercase">
          Contact Us
        </h1>
        <p class="text-white/60 mt-2">
          We'd love to hear from you
        </p>
      </div>
    </div>
    
    <!-- Contact Content -->
    <div class="container-custom py-12">
      <div class="grid lg:grid-cols-2 gap-12">
        <!-- Contact Form -->
        <div class="bg-ichigo-dark border border-white/10 p-8">
          <h2 class="font-display text-xl text-white uppercase mb-6">Send a Message</h2>
          
          <form @submit.prevent="submitForm" class="space-y-6">
            <div class="grid md:grid-cols-2 gap-6">
              <div>
                <label class="text-white/60 text-sm mb-2 block">First Name</label>
                <input
                  v-model="form.firstName"
                  type="text"
                  required
                  class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                />
              </div>
              <div>
                <label class="text-white/60 text-sm mb-2 block">Last Name</label>
                <input
                  v-model="form.lastName"
                  type="text"
                  required
                  class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                />
              </div>
            </div>
            
            <div>
              <label class="text-white/60 text-sm mb-2 block">Email Address</label>
              <input
                v-model="form.email"
                type="email"
                required
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
              />
            </div>
            
            <div>
              <label class="text-white/60 text-sm mb-2 block">Subject</label>
              <select
                v-model="form.subject"
                required
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
              >
                <option value="">Select a subject</option>
                <option value="general">General Inquiry</option>
                <option value="order">Order Status</option>
                <option value="return">Returns & Refunds</option>
                <option value="collab">Collaboration</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div>
              <label class="text-white/60 text-sm mb-2 block">Message</label>
              <textarea
                v-model="form.message"
                rows="5"
                required
                class="w-full bg-ichigo-black border border-white/20 text-white px-4 py-3 outline-none focus:border-ichigo-accent transition-colors"
                placeholder="How can we help you?"
              />
            </div>
            
            <button
              type="submit"
              :disabled="submitting"
              class="w-full bg-ichigo-accent text-white py-4 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors disabled:opacity-50"
            >
              <v-icon v-if="submitting" icon="mdi-loading" class="animate-spin mr-2" />
              Send Message
            </button>
          </form>
        </div>
        
        <!-- Contact Info -->
        <div class="space-y-8">
          <div>
            <h2 class="font-display text-xl text-white uppercase mb-6">Get in Touch</h2>
            <p class="text-white/70 mb-8">
              Have a question about your order, our products, or just want to say hi? 
              We're here to help! Reach out through any of the channels below.
            </p>
          </div>
          
          <div class="space-y-6">
            <div class="flex items-start gap-4">
              <div class="w-12 h-12 bg-ichigo-accent/10 flex items-center justify-center flex-shrink-0">
                <v-icon icon="mdi-email" size="24" class="text-ichigo-accent" />
              </div>
              <div>
                <h3 class="text-white font-display uppercase mb-1">Email</h3>
                <p class="text-white/60">support@ichigocloset.com</p>
                <p class="text-white/60">business@ichigocloset.com</p>
              </div>
            </div>
            
            <div class="flex items-start gap-4">
              <div class="w-12 h-12 bg-ichigo-accent/10 flex items-center justify-center flex-shrink-0">
                <v-icon icon="mdi-phone" size="24" class="text-ichigo-accent" />
              </div>
              <div>
                <h3 class="text-white font-display uppercase mb-1">Phone</h3>
                <p class="text-white/60">+1 (555) 123-4567</p>
                <p class="text-white/40 text-sm">Mon-Fri, 9am-6pm PST</p>
              </div>
            </div>
            
            <div class="flex items-start gap-4">
              <div class="w-12 h-12 bg-ichigo-accent/10 flex items-center justify-center flex-shrink-0">
                <v-icon icon="mdi-map-marker" size="24" class="text-ichigo-accent" />
              </div>
              <div>
                <h3 class="text-white font-display uppercase mb-1">Address</h3>
                <p class="text-white/60">
                  123 Anime Street<br>
                  General Trias, Cavite 4107<br>
                  United States
                </p>
              </div>
            </div>
          </div>
          
          <!-- Social -->
          <div>
            <h3 class="text-white font-display uppercase mb-4">Follow Us</h3>
            <div class="flex gap-3">
              <a
                v-for="social in socials"
                :key="social.name"
                :href="social.url"
                target="_blank"
                class="w-12 h-12 bg-ichigo-dark border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:border-ichigo-accent hover:bg-ichigo-accent transition-all"
              >
                <v-icon :icon="social.icon" size="20" />
              </a>
            </div>
          </div>
          
          <!-- FAQ Link -->
          <div class="bg-ichigo-dark border border-white/10 p-6">
            <h3 class="text-white font-display uppercase mb-2">Quick Answers</h3>
            <p class="text-white/60 mb-4">
              Check our FAQ section for instant answers to common questions.
            </p>
            <router-link
              to="/faq"
              class="text-ichigo-accent hover:underline"
            >
              Visit FAQ →
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useToast } from '@/composables/useToast'

const toast = useToast()

const form = ref({
  firstName: '',
  lastName: '',
  email: '',
  subject: '',
  message: ''
})

const submitting = ref(false)

const socials = [
  { name: 'Instagram', icon: 'mdi-instagram', url: '#' },
  { name: 'Twitter', icon: 'mdi-twitter', url: '#' },
  { name: 'TikTok', icon: 'mdi-music-note', url: '#' },
  { name: 'Discord', icon: 'mdi-discord', url: '#' }
]

const submitForm = async () => {
  submitting.value = true
  
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1500))
  
  toast.success('Message sent! We\'ll get back to you soon.')
  form.value = {
    firstName: '',
    lastName: '',
    email: '',
    subject: '',
    message: ''
  }
  
  submitting.value = false
}
</script>

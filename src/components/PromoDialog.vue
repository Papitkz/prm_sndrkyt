<template>
  <Teleport to="body">
    <Transition name="promo-fade">
      <div
        v-if="isVisible"
        class="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        @click.self="closeDialog"
      >
        <Transition name="promo-scale">
          <div
            v-if="isVisible"
            class="relative max-w-md w-full bg-gradient-to-br from-ichigo-dark via-ichigo-black to-ichigo-dark border border-ichigo-accent/30 overflow-hidden shadow-2xl"
          >
            <!-- Close Button -->
            <button
              @click="closeDialog"
              class="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center text-white/60 hover:text-white hover:bg-black/10 transition-colors rounded-full"
              aria-label="Close promotion"
            >
              <v-icon icon="mdi-close" size="20" />
            </button>

            <!-- Decorative Elements -->
            <div class="absolute top-0 left-0 w-24 h-24 bg-ichigo-accent/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
            <div class="absolute bottom-0 right-0 w-28 h-28 bg-ichigo-accent/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>

            <!-- Header Image (smaller height) -->
            <div class="relative h-32 overflow-hidden">
              <img
                :src="promo.image"
                class="w-full h-full object-cover"
                alt="Promotion"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-ichigo-dark via-transparent to-transparent"></div>

              <!-- Sale Badge -->
              <div class="absolute top-3 left-3">
                <span class="bg-ichigo-accent text-white px-3 py-1.5 text-xs uppercase tracking-wider animate-pulse">
                  Limited Time
                </span>
              </div>
            </div>

            <!-- Content (tighter padding) -->
            <div class="relative p-4 text-center">
              <!-- Title -->
              <h2 class="font-display text-xl md:text-2xl font-bold text-white uppercase mb-1">
                {{ promo.title }}
              </h2>

              <!-- Discount -->
              <div class="my-3">
                <span class="text-4xl md:text-5xl font-display font-bold text-ichigo-accent">
                  {{ promo.discount }}%
                </span>
                <span class="text-white/60 text-sm uppercase tracking-wider block mt-1">
                  OFF
                </span>
              </div>

              <!-- Message -->
              <p class="text-white/70 text-sm md:text-base mb-3 max-w-[280px] mx-auto">
                {{ promo.message }}
              </p>

              <!-- Promo Code -->
              <div class="mb-3">
                <p class="text-white/50 text-xs uppercase tracking-wider mb-1">Use Code</p>
                <div
                  class="inline-flex items-center gap-2 bg-white/5 border border-ichigo-accent/50 px-4 py-2 cursor-pointer hover:bg-black/10 transition-colors group"
                  @click="copyCode"
                >
                  <span class="font-mono text-base md:text-lg text-ichigo-accent font-bold tracking-wider">
                    {{ promo.code }}
                  </span>
                  <v-icon
                    :icon="codeCopied ? 'mdi-check' : 'mdi-content-copy'"
                    size="16"
                    class="text-white/60 group-hover:text-white transition-colors"
                  />
                </div>
                <p v-if="codeCopied" class="text-green-400 text-xs mt-1 animate-fade-in">
                  Code copied!
                </p>
              </div>

              <!-- Countdown -->
              <div class="mb-3">
                <p class="text-white/50 text-xs uppercase tracking-wider mb-1">Ends In</p>
                <div class="flex justify-center gap-2">
                  <div class="text-center">
                    <div class="w-10 h-10 bg-ichigo-accent/20 border border-ichigo-accent/30 flex items-center justify-center">
                      <span class="font-mono text-sm text-white font-bold">{{ countdown.hours }}</span>
                    </div>
                    <span class="text-white/40 text-xs mt-0.5 block">HRS</span>
                  </div>
                  <div class="text-center">
                    <div class="w-10 h-10 bg-ichigo-accent/20 border border-ichigo-accent/30 flex items-center justify-center">
                      <span class="font-mono text-sm text-white font-bold">{{ countdown.minutes }}</span>
                    </div>
                    <span class="text-white/40 text-xs mt-0.5 block">MIN</span>
                  </div>
                  <div class="text-center">
                    <div class="w-10 h-10 bg-ichigo-accent/20 border border-ichigo-accent/30 flex items-center justify-center">
                      <span class="font-mono text-sm text-white font-bold">{{ countdown.seconds }}</span>
                    </div>
                    <span class="text-white/40 text-xs mt-0.5 block">SEC</span>
                  </div>
                </div>
              </div>

              <!-- CTA Button -->
              <router-link
                :to="promo.link"
                class="block w-full bg-ichigo-accent text-white py-2.5 font-display uppercase tracking-wider text-sm md:text-base hover:bg-black hover:text-ichigo-black transition-colors"
                @click="handleShopNow"
              >
                Shop Now
                <v-icon icon="mdi-arrow-right" size="16" class="ml-2" />
              </router-link>

              <!-- Skip today -->
              <button
                @click="closeAndSkip"
                class="mt-2 text-white/40 text-xs hover:text-white/70 transition-colors underline underline-offset-2"
              >
                Don't show today
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// Promo configuration
const promo = ref({
  title: 'Flash Sale',
  discount: 30,
  message: 'Get exclusive discount on all Sndrkyt Collection items. Limited time only!',
  code: 'SNDR30',
  link: '/shop',
  image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&q=80',
  duration: 5 * 60 * 60 * 1000 // 5 hours in ms
})

// State
const isVisible = ref(false)
const codeCopied = ref(false)
const countdown = ref({
  hours: '05',
  minutes: '00',
  seconds: '00'
})

let timerInterval = null
let countdownInterval = null

// Storage keys
const STORAGE_KEY = 'promo_dialog_closed'
const SESSION_KEY = 'promo_dialog_session'

// Generate session ID
const getSessionId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// Check if should show dialog
const shouldShowDialog = () => {
  try {
    const closedData = localStorage.getItem(STORAGE_KEY)
    const sessionId = sessionStorage.getItem(SESSION_KEY)

    if (!sessionId) {
      sessionStorage.setItem(SESSION_KEY, getSessionId())
    }

    if (!closedData) {
      return true
    }

    const { timestamp, skipToday } = JSON.parse(closedData)
    const now = Date.now()
    const timePassed = now - timestamp

    if (timePassed >= promo.value.duration) {
      localStorage.removeItem(STORAGE_KEY)
      return true
    }

    if (skipToday) {
      const closedDate = new Date(timestamp).toDateString()
      const today = new Date().toDateString()
      if (closedDate === today) {
        return false
      }
    }

    return false
  } catch (e) {
    console.error('Promo dialog check error:', e)
    return true
  }
}

// Copy promo code
const copyCode = async () => {
  try {
    await navigator.clipboard.writeText(promo.value.code)
    codeCopied.value = true
    setTimeout(() => {
      codeCopied.value = false
    }, 2000)
  } catch (e) {
    const textArea = document.createElement('textarea')
    textArea.value = promo.value.code
    document.body.appendChild(textArea)
    textArea.select()
    document.execCommand('copy')
    document.body.removeChild(textArea)
    codeCopied.value = true
    setTimeout(() => {
      codeCopied.value = false
    }, 2000)
  }
}

// Close dialog
const closeDialog = () => {
  isVisible.value = false
  saveCloseState(false)
  clearIntervals()
}

// Close and skip for today
const closeAndSkip = () => {
  isVisible.value = false
  saveCloseState(true)
  clearIntervals()
}

// Save close state
const saveCloseState = (skipToday = false) => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        timestamp: Date.now(),
        skipToday: skipToday
      })
    )
  } catch (e) {
    console.error('Failed to save promo dialog state:', e)
  }
}

// Handle shop now click
const handleShopNow = () => {
  closeDialog()
}

// Clear intervals
const clearIntervals = () => {
  if (timerInterval) {
    clearInterval(timerInterval)
    timerInterval = null
  }
  if (countdownInterval) {
    clearInterval(countdownInterval)
    countdownInterval = null
  }
}

// Update countdown display
const updateCountdown = () => {
  const endTime = Date.now() + promo.value.duration
  countdownInterval = setInterval(() => {
    const now = Date.now()
    const diff = endTime - now

    if (diff <= 0) {
      countdown.value = { hours: '00', minutes: '00', seconds: '00' }
      return
    }

    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)

    countdown.value = {
      hours: hours.toString().padStart(2, '0'),
      minutes: minutes.toString().padStart(2, '0'),
      seconds: seconds.toString().padStart(2, '0')
    }
  }, 1000)
}

// Show dialog
const showDialog = () => {
  if (shouldShowDialog()) {
    setTimeout(() => {
      isVisible.value = true
      updateCountdown()
    }, 1000)
  }
}

onMounted(() => {
  showDialog()
})

onUnmounted(() => {
  clearIntervals()
})

defineExpose({
  show: showDialog,
  hide: closeDialog,
  reset: () => {
    localStorage.removeItem(STORAGE_KEY)
    showDialog()
  }
})
</script>

<style scoped>
.promo-fade-enter-active,
.promo-fade-leave-active {
  transition: opacity 0.3s ease;
}

.promo-fade-enter-from,
.promo-fade-leave-to {
  opacity: 0;
}

.promo-scale-enter-active {
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.promo-scale-leave-active {
  transition: all 0.3s ease;
}

.promo-scale-enter-from {
  transform: scale(0.9) translateY(20px);
  opacity: 0;
}

.promo-scale-leave-to {
  transform: scale(0.95);
  opacity: 0;
}

.animate-fade-in {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Prevent body scroll when dialog is open */
:global(body.dialog-open) {
  overflow: hidden;
}
</style>
// src/composables/useLenis.js
import { ref, onMounted, onUnmounted } from 'vue'
import Lenis from '@studio-freight/lenis'

export function useLenis() {
  const lenis = ref(null)
  const isReady = ref(false)
  let rafId = null

  const initLenis = (options = {}) => {
    if (typeof window === 'undefined') return
    if (lenis.value) return lenis.value // Prevent duplicate initialization

    lenis.value = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
      infinite: false,
      ...options
    })

    const raf = (time) => {
      lenis.value?.raf(time)
      rafId = requestAnimationFrame(raf)
    }

    rafId = requestAnimationFrame(raf)
    isReady.value = true

    // Add lenis class to html
    document.documentElement.classList.add('lenis')
  }

  const destroyLenis = () => {
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    
    if (lenis.value) {
      lenis.value.destroy()
      lenis.value = null
      isReady.value = false
      document.documentElement.classList.remove('lenis')
    }
  }

  const scrollTo = (target, options = {}) => {
    if (lenis.value) {
      lenis.value.scrollTo(target, {
        offset: 0,
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        ...options
      })
    } else {
      // Fallback to native scroll
      if (typeof target === 'string') {
        const element = document.querySelector(target)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' })
        }
      } else if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'smooth' })
      }
    }
  }

  // Scroll to top with Lenis or native fallback
  const scrollToTop = (immediate = false) => {
    if (lenis.value) {
      lenis.value.scrollTo(0, {
        immediate: immediate,
        duration: immediate ? 0 : 1.2
      })
    } else {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: immediate ? 'auto' : 'smooth'
      })
    }
    
    // Ensure all scroll positions are reset
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }

  // Force immediate scroll to top (no animation)
  const forceScrollToTop = () => {
    // Stop Lenis if running
    lenis.value?.stop()
    
    // Immediate scroll
    if (lenis.value) {
      lenis.value.scrollTo(0, { immediate: true, duration: 0 })
    }
    
    // Native fallback
    window.scrollTo(0, 0)
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
    
    // Restart Lenis
    lenis.value?.start()
  }

  const stop = () => {
    lenis.value?.stop()
    document.documentElement.classList.add('lenis-stopped')
  }

  const start = () => {
    lenis.value?.start()
    document.documentElement.classList.remove('lenis-stopped')
  }

  onMounted(() => {
    initLenis()
  })

  onUnmounted(() => {
    destroyLenis()
  })

  return {
    lenis,
    isReady,
    scrollTo,
    scrollToTop,
    forceScrollToTop,
    stop,
    start,
    initLenis,
    destroyLenis
  }
}
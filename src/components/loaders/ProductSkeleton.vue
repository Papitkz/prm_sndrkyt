<!-- src/components/loaders/InlineLoader.vue -->
<template>
  <div class="inline-loader" :class="[`size-${size}`, { centered }]">
    <!-- Spinner -->
    <div class="spinner">
      <div class="spinner-ring"></div>
      <div class="spinner-ring"></div>
      <div class="spinner-ring"></div>
    </div>
    
    <!-- Text -->
    <span v-if="text" class="loader-text">{{ text }}</span>
    
    <!-- Dots -->
    <div v-if="showDots" class="loading-dots">
      <span></span>
      <span></span>
      <span></span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  size: {
    type: String,
    default: 'md', // sm, md, lg, xl
    validator: (v) => ['sm', 'md', 'lg', 'xl'].includes(v)
  },
  text: {
    type: String,
    default: ''
  },
  showDots: {
    type: Boolean,
    default: false
  },
  centered: {
    type: Boolean,
    default: true
  }
})
</script>

<style scoped>
.inline-loader {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2rem;
}

.inline-loader.centered {
  justify-content: center;
  min-height: 200px;
}

/* Spinner */
.spinner {
  position: relative;
  width: var(--spinner-size);
  height: var(--spinner-size);
}

.spinner-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid transparent;
  border-top-color: #ff0040;
  animation: spin 1s linear infinite;
}

.spinner-ring:nth-child(1) {
  animation-duration: 1s;
}

.spinner-ring:nth-child(2) {
  animation-duration: 1.5s;
  animation-direction: reverse;
  border-top-color: rgba(255, 0, 64, 0.5);
  scale: 0.8;
}

.spinner-ring:nth-child(3) {
  animation-duration: 2s;
  border-top-color: rgba(255, 0, 64, 0.3);
  scale: 0.6;
}

/* Sizes */
.size-sm { --spinner-size: 24px; }
.size-md { --spinner-size: 48px; }
.size-lg { --spinner-size: 64px; }
.size-xl { --spinner-size: 96px; }

/* Text */
.loader-text {
  font-family: 'Inter', sans-serif;
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.6);
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

/* Loading Dots */
.loading-dots {
  display: flex;
  gap: 0.5rem;
}

.loading-dots span {
  width: 8px;
  height: 8px;
  background: #ff0040;
  border-radius: 50%;
  animation: bounce 0.6s ease-in-out infinite;
}

.loading-dots span:nth-child(2) { animation-delay: 0.1s; }
.loading-dots span:nth-child(3) { animation-delay: 0.2s; }

/* Animations */
@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); opacity: 0.5; }
  50% { transform: translateY(-10px); opacity: 1; }
}
</style>s
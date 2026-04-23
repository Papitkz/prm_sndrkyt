<template>
  <div 
    class="overflow-hidden bg-ichigo-accent py-2 md:py-3 lg:py-4" 
    :class="reverse ? 'transform rotate-180' : ''"
  >
    <div 
      class="flex whitespace-nowrap"
      :class="reverse ? 'animate-marquee-reverse' : 'animate-marquee'"
    >
      <span 
        v-for="n in repeatCount" 
        :key="n"
        class="text-white font-display text-xs sm:text-sm md:text-base tracking-widest uppercase mx-4 sm:mx-6 md:mx-8 flex items-center"
        :class="reverse ? 'transform rotate-180' : ''"
      >
        <slot />
      </span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  reverse: {
    type: Boolean,
    default: false
  },
  repeatCount: {
    type: Number,
    default: 10
  }
})
</script>

<style scoped>
/* Ensure marquee works on all screen sizes */
@media (max-width: 640px) {
  .animate-marquee,
  .animate-marquee-reverse {
    animation-duration: 20s !important;
  }
}

@media (min-width: 641px) and (max-width: 1024px) {
  .animate-marquee,
  .animate-marquee-reverse {
    animation-duration: 25s !important;
  }
}

@media (min-width: 1025px) {
  .animate-marquee,
  .animate-marquee-reverse {
    animation-duration: 30s !important;
  }
}
</style>
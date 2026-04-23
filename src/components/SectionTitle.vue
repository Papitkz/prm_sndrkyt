<template>
  <div 
    class="text-center px-4 sm:px-6 lg:px-8"
    :class="{
      'mb-8 md:mb-12 lg:mb-16': !compact,
      'mb-4 md:mb-6': compact
    }"
  >
    <!-- Subtitle -->
    <span 
      v-if="subtitle"
      class="text-ichigo-accent font-display text-xs sm:text-sm tracking-widest uppercase mb-2 md:mb-4 block"
    >
      {{ subtitle }}
    </span>
    
    <!-- Title -->
    <h2 
      class="font-display font-bold text-white uppercase tracking-wider leading-tight"
      :class="{
        'text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl': !compact,
        'text-xl sm:text-2xl md:text-3xl': compact,
        'text-glow-red': glow
      }"
    >
      <span v-if="highlight" class="text-ichigo-accent">{{ highlight }}</span>
      {{ title }}
    </h2>
    
    <!-- Line -->
    <div 
      v-if="showLine"
      class="h-1 bg-ichigo-accent mx-auto mt-4 md:mt-6"
      :class="{
        'w-16 md:w-20 lg:w-24': !compact,
        'w-12 md:w-16': compact
      }"
    />
    
    <!-- Description -->
    <p 
      v-if="description"
      class="text-white/60 mt-4 md:mt-6 max-w-xl md:max-w-2xl mx-auto text-sm sm:text-base leading-relaxed"
    >
      {{ description }}
    </p>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String,
    default: ''
  },
  highlight: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  showLine: {
    type: Boolean,
    default: true
  },
  glow: {
    type: Boolean,
    default: false
  },
  compact: {
    type: Boolean,
    default: false
  }
})
</script>
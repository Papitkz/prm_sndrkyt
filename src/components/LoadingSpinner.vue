<template>
  <div 
    class="flex items-center justify-center" 
    :class="fullScreen ? 'min-h-screen w-full' : 'py-8 md:py-12'"
  >
    <div class="relative flex flex-col items-center">
      <!-- Spinner Container -->
      <div 
        class="relative"
        :class="{
          'w-12 h-12 md:w-16 md:h-16 lg:w-20 lg:h-20': size === 'default',
          'w-8 h-8 md:w-12 md:h-12': size === 'small',
          'w-16 h-16 md:w-24 md:h-24 lg:w-32 lg:h-32': size === 'large'
        }"
      >
        <!-- Outer ring -->
        <div 
          class="absolute inset-0 border-2 border-ichigo-accent/20"
          :class="{ 'animate-spin': animate }"
          style="animation-duration: 3s;"
        />
        
        <!-- Middle ring -->
        <div 
          class="absolute inset-1 md:inset-2 border-2 border-ichigo-accent/40"
          :class="{ 'animate-spin': animate }"
          style="animation-duration: 2s; animation-direction: reverse;"
        />
        
        <!-- Inner ring -->
        <div 
          class="absolute inset-2 md:inset-4 border-2 border-ichigo-accent"
          :class="{ 'animate-spin': animate }"
          style="animation-duration: 1.5s;"
        />
        
        <!-- Center dot -->
        <div class="absolute inset-0 flex items-center justify-center">
          <div 
            class="bg-ichigo-accent animate-pulse"
            :class="{
              'w-1.5 h-1.5 md:w-2 md:h-2': size === 'default',
              'w-1 h-1 md:w-1.5 md:h-1.5': size === 'small',
              'w-2 h-2 md:w-3 md:h-3': size === 'large'
            }"
          />
        </div>
      </div>
      
      <!-- Text -->
      <p 
        v-if="text" 
        class="mt-3 md:mt-4 text-white/60 font-display tracking-wider text-center text-xs sm:text-sm md:text-base max-w-xs px-4"
      >
        {{ text }}
      </p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  fullScreen: {
    type: Boolean,
    default: false
  },
  text: {
    type: String,
    default: ''
  },
  animate: {
    type: Boolean,
    default: true
  },
  size: {
    type: String,
    default: 'default',
    validator: (value) => ['small', 'default', 'large'].includes(value)
  }
})
</script>
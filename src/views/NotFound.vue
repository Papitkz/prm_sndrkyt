<template>
  <div class="min-h-screen bg-ichigo-black flex items-center justify-center">
    <div class="container-custom text-center">
      <div class="mb-8">
        <span class="font-display text-[150px] md:text-[200px] font-bold text-ichigo-accent leading-none">
          404
        </span>
      </div>
      
      <h1 class="font-display text-3xl md:text-5xl text-white uppercase mb-4">
        Page Not Found
      </h1>
      
      <p class="text-white/60 text-lg max-w-md mx-auto mb-8">
        The page you're looking for doesn't exist or has been moved.
      </p>
      
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <router-link 
          to="/"
          class="bg-ichigo-accent text-white px-8 py-4 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
        >
          <v-icon icon="mdi-home" class="mr-2" />
          Back to Home
        </router-link>
        
        <router-link 
          to="/shop"
          class="border border-white text-white px-8 py-4 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
        >
          <v-icon icon="mdi-shopping" class="mr-2" />
          Browse Shop
        </router-link>
      </div>
      
      <!-- Decorative Elements -->
      <div class="mt-16 flex justify-center gap-4 opacity-20">
        <v-icon icon="mdi-ghost" size="48" class="text-white" />
        <v-icon icon="mdi-emoticon-sad" size="48" class="text-white" />
        <v-icon icon="mdi-help-circle" size="48" class="text-white" />
      </div>
    </div>
  </div>
</template>

<script setup>
// No script needed
</script>

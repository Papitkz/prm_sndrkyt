<!-- src/components/loaders/ButtonLoader.vue -->
<template>
  <span class="button-loader">
    <span class="loader-dot"></span>
    <span class="loader-dot"></span>
    <span class="loader-dot"></span>
  </span>
</template>

<style scoped>
.button-loader {
  display: inline-flex;
  gap: 4px;
  align-items: center;
}

.loader-dot {
  width: 6px;
  height: 6px;
  background: currentColor;
  border-radius: 50%;
  animation: button-bounce 0.6s ease-in-out infinite;
}

.loader-dot:nth-child(2) { animation-delay: 0.1s; }
.loader-dot:nth-child(3) { animation-delay: 0.2s; }

@keyframes button-bounce {
  0%, 100% { transform: translateY(0); opacity: 0.4; }
  50% { transform: translateY(-4px); opacity: 1; }
}
</style>
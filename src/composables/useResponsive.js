// src/composables/useResponsive.js
import { computed, inject } from 'vue'
import { useDisplay } from 'vuetify'

export function useResponsive() {
  const display = useDisplay()
  
  // Breakpoint checks
  const isMobile = computed(() => display.xs.value)
  const isTablet = computed(() => display.sm.value)
  const isDesktop = computed(() => display.md.value || display.lg.value)
  const isLargeDesktop = computed(() => display.xl.value || display.xxl.value)
  
  // More specific checks
  const isTouch = computed(() => display.xs.value || display.sm.value)
  const isPortrait = computed(() => display.height.value > display.width.value)
  
  // Responsive values helper
  const responsiveValue = (values) => {
    if (display.xxl.value) return values.xxl || values.xl || values.lg || values.md || values.sm || values.xs
    if (display.xl.value) return values.xl || values.lg || values.md || values.sm || values.xs
    if (display.lg.value) return values.lg || values.md || values.sm || values.xs
    if (display.md.value) return values.md || values.sm || values.xs
    if (display.sm.value) return values.sm || values.xs
    return values.xs
  }
  
  // Grid columns helper
  const gridCols = computed(() => {
    if (display.xs.value) return 12
    if (display.sm.value) return 6
    if (display.md.value) return 4
    if (display.lg.value) return 3
    return 2 // xl and xxl
  })
  
  // Font size helper
  const fontSize = (baseSize) => {
    const scale = responsiveValue({
      xs: 0.875,
      sm: 0.9,
      md: 1,
      lg: 1.1,
      xl: 1.2,
      xxl: 1.3
    })
    return `${baseSize * scale}rem`
  }
  
  // Container padding
  const containerPadding = computed(() => {
    if (display.xs.value) return 16
    if (display.sm.value) return 24
    if (display.md.value) return 32
    if (display.lg.value) return 48
    return 64
  })
  
  return {
    // Display object
    display,
    
    // Boolean checks
    isMobile,
    isTablet,
    isDesktop,
    isLargeDesktop,
    isTouch,
    isPortrait,
    
    // Helpers
    responsiveValue,
    gridCols,
    fontSize,
    containerPadding,
    
    // Raw breakpoints
    xs: display.xs,
    sm: display.sm,
    md: display.md,
    lg: display.lg,
    xl: display.xl,
    xxl: display.xxl,
    
    // Dimensions
    width: display.width,
    height: display.height
  }
}
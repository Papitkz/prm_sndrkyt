import { ref, onMounted } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function useScrollAnimation() {
  const triggers = ref([])

  const fadeInUp = (element, options = {}) => {
    const {
      y = 50,
      duration = 0.8,
      delay = 0,
      start = 'top 85%',
      toggleActions = 'play none none none'
    } = options

    const tween = gsap.fromTo(element,
      { opacity: 0, y },
      {
        opacity: 1,
        y: 0,
        duration,
        delay,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: element,
          start,
          toggleActions
        }
      }
    )

    triggers.value.push(tween.scrollTrigger)
    return tween
  }

  const fadeIn = (element, options = {}) => {
    const {
      duration = 0.8,
      delay = 0,
      start = 'top 85%'
    } = options

    const tween = gsap.fromTo(element,
      { opacity: 0 },
      {
        opacity: 1,
        duration,
        delay,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: element,
          start,
          toggleActions: 'play none none none'
        }
      }
    )

    triggers.value.push(tween.scrollTrigger)
    return tween
  }

  const slideInLeft = (element, options = {}) => {
    const {
      x = -100,
      duration = 0.8,
      delay = 0,
      start = 'top 80%'
    } = options

    const tween = gsap.fromTo(element,
      { opacity: 0, x },
      {
        opacity: 1,
        x: 0,
        duration,
        delay,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: element,
          start,
          toggleActions: 'play none none none'
        }
      }
    )

    triggers.value.push(tween.scrollTrigger)
    return tween
  }

  const slideInRight = (element, options = {}) => {
    const {
      x = 100,
      duration = 0.8,
      delay = 0,
      start = 'top 80%'
    } = options

    const tween = gsap.fromTo(element,
      { opacity: 0, x },
      {
        opacity: 1,
        x: 0,
        duration,
        delay,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: element,
          start,
          toggleActions: 'play none none none'
        }
      }
    )

    triggers.value.push(tween.scrollTrigger)
    return tween
  }

  const scaleIn = (element, options = {}) => {
    const {
      scale = 0.8,
      duration = 0.8,
      delay = 0,
      start = 'top 80%'
    } = options

    const tween = gsap.fromTo(element,
      { opacity: 0, scale },
      {
        opacity: 1,
        scale: 1,
        duration,
        delay,
        ease: 'back.out(1.7)',
        scrollTrigger: {
          trigger: element,
          start,
          toggleActions: 'play none none none'
        }
      }
    )

    triggers.value.push(tween.scrollTrigger)
    return tween
  }

  const staggerChildren = (container, childSelector, options = {}) => {
    const {
      y = 30,
      duration = 0.6,
      stagger = 0.1,
      start = 'top 80%'
    } = options

    const children = container.querySelectorAll(childSelector)
    
    const tween = gsap.fromTo(children,
      { opacity: 0, y },
      {
        opacity: 1,
        y: 0,
        duration,
        stagger,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: container,
          start,
          toggleActions: 'play none none none'
        }
      }
    )

    triggers.value.push(tween.scrollTrigger)
    return tween
  }

  const parallax = (element, options = {}) => {
    const {
      speed = 0.5,
      start = 'top bottom',
      end = 'bottom top'
    } = options

    const tween = gsap.to(element, {
      yPercent: speed * 100,
      ease: 'none',
      scrollTrigger: {
        trigger: element,
        start,
        end,
        scrub: true
      }
    })

    triggers.value.push(tween.scrollTrigger)
    return tween
  }

  const revealText = (element, options = {}) => {
    const {
      duration = 1,
      delay = 0,
      start = 'top 80%'
    } = options

    // Split text into characters
    const text = element.textContent
    element.innerHTML = text.split('').map(char => 
      char === ' ' ? ' ' : `<span class="char" style="display: inline-block; opacity: 0; transform: translateY(100%)">${char}</span>`
    ).join('')

    const chars = element.querySelectorAll('.char')
    
    const tween = gsap.to(chars, {
      opacity: 1,
      y: 0,
      duration,
      delay,
      stagger: 0.03,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: element,
        start,
        toggleActions: 'play none none none'
      }
    })

    triggers.value.push(tween.scrollTrigger)
    return tween
  }

  const killAll = () => {
    triggers.value.forEach(trigger => trigger.kill())
    triggers.value = []
  }

  return {
    fadeInUp,
    fadeIn,
    slideInLeft,
    slideInRight,
    scaleIn,
    staggerChildren,
    parallax,
    revealText,
    killAll,
    gsap,
    ScrollTrigger
  }
}

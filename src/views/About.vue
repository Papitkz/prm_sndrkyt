<template>
  <div class="min-h-screen bg-ichigo-black">
    <!-- Hero -->
    <div class="relative py-32 overflow-hidden">
      <div class="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=1920&q=80"
          class="w-full h-full object-cover opacity-30"
          alt="About Background"
        />
        <div class="absolute inset-0 bg-gradient-to-b from-ichigo-black via-transparent to-ichigo-black" />
      </div>
      
      <div class="relative z-10 container-custom text-center">
        <span class="text-ichigo-accent font-display text-sm tracking-widest uppercase mb-4 block">
          Our Story
        </span>
        <h1 class="font-display text-5xl md:text-7xl font-bold text-white uppercase mb-6">
          Born From<br><span class="text-ichigo-accent">Passion</span>
        </h1>
        <p class="text-white/70 text-lg max-w-2xl mx-auto">
          We're not just a clothing brand. We're a movement of anime enthusiasts 
          who believe in wearing our passion proudly.
        </p>
      </div>
    </div>
    
    <!-- Story Section -->
    <section class="section-padding">
      <div class="container-custom">
        <div class="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <img
              src="https://www.zicabella.com/cdn/shop/collections/zica-bella-graphic-tshirt-premium-cotton-green-oversized-fit.jpg?v=1770573030&width=800"
              class="w-full aspect-[4/3] object-cover"
              alt="Our Story"
            />
          </div>
          <div>
            <h2 class="font-display text-3xl md:text-4xl text-white uppercase mb-6">
              The Beginning
            </h2>
            <p class="text-white/70 mb-4">
              Sndrkyt Closet was founded in 2026 by a group of anime enthusiasts who were tired of 
              settling for generic, low-quality anime merchandise. We believed that fans deserved 
              better – premium streetwear that captures the essence of their favorite series while 
              maintaining the quality and style of high-end fashion.
            </p>
            <p class="text-white/70 mb-4">
              What started as a small passion project has grown into a global community of 
              like-minded individuals who share our love for anime and street fashion. Every piece 
              we create is designed with meticulous attention to detail, from the artwork to the 
              fabric quality.
            </p>
            <p class="text-white/70">
              Our name, "Sndrkyt" (一期), comes from the Japanese concept of "ichi-go ichi-e" 
              (一期一会) – meaning "one time, one meeting." It reminds us to cherish every moment 
              and create products that are worth remembering.
            </p>
          </div>
        </div>
      </div>
    </section>
    
    <!-- Mission -->
    <section class="section-padding bg-ichigo-dark">
      <div class="container-custom text-center">
        <SectionTitle
          subtitle="Our Purpose"
          highlight="Mission"
          title="& Vision"
        />
        
        <div class="grid md:grid-cols-3 gap-8 mt-12">
          <div class="bg-ichigo-black p-8 border border-white/10">
            <div class="w-16 h-16 bg-ichigo-accent/10 flex items-center justify-center mx-auto mb-6">
              <v-icon icon="mdi-heart" size="32" class="text-ichigo-accent" />
            </div>
            <h3 class="font-display text-xl text-white uppercase mb-4">Passion First</h3>
            <p class="text-white/60">
              Every design starts with genuine love for the source material. We create what we'd wear ourselves.
            </p>
          </div>
          
          <div class="bg-ichigo-black p-8 border border-white/10">
            <div class="w-16 h-16 bg-ichigo-accent/10 flex items-center justify-center mx-auto mb-6">
              <v-icon icon="mdi-diamond-stone" size="32" class="text-ichigo-accent" />
            </div>
            <h3 class="font-display text-xl text-white uppercase mb-4">Quality Always</h3>
            <p class="text-white/60">
              Premium materials, ethical manufacturing, and rigorous quality control on every piece.
            </p>
          </div>
          
          <div class="bg-ichigo-black p-8 border border-white/10">
            <div class="w-16 h-16 bg-ichigo-accent/10 flex items-center justify-center mx-auto mb-6">
              <v-icon icon="mdi-earth" size="32" class="text-ichigo-accent" />
            </div>
            <h3 class="font-display text-xl text-white uppercase mb-4">Community Driven</h3>
            <p class="text-white/60">
              We listen to our community and create drops based on what you want to see.
            </p>
          </div>
        </div>
      </div>
    </section>
    
    <!-- Team -->
    <section class="section-padding">
      <div class="container-custom">
        <SectionTitle
          subtitle="Meet The"
          highlight="Team"
          title=""
        />
        
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div
            v-for="member in team"
            :key="member.name"
            class="text-center"
          >
            <img
              :src="member.image"
              class="w-full aspect-square object-cover mb-4"
              :alt="member.name"
            />
            <h3 class="text-white font-display uppercase">{{ member.name }}</h3>
            <p class="text-ichigo-accent text-sm">{{ member.role }}</p>
          </div>
        </div>
      </div>
    </section>
    
    <!-- Values -->
    <section class="section-padding bg-ichigo-dark">
      <div class="container-custom">
        <div class="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 class="font-display text-3xl md:text-4xl text-white uppercase mb-6">
              Our Values
            </h2>
            <div class="space-y-6">
              <div
                v-for="(value, index) in values"
                :key="value.title"
                class="flex gap-4"
              >
                <span class="text-ichigo-accent font-display text-2xl">0{{ index + 1 }}</span>
                <div>
                  <h3 class="text-white font-display uppercase mb-1">{{ value.title }}</h3>
                  <p class="text-white/60">{{ value.description }}</p>
                </div>
              </div>
            </div>
          </div>
          <div>
            <img
              src="https://www.zicabella.com/cdn/shop/files/mens-streetwear-black-oversized-joggers-wide-leg.jpg?v=1768997099&width=1200"
              class="w-full aspect-[4/3] object-cover"
              alt="Our Values"
            />
          </div>
        </div>
      </div>
    </section>
    
    <!-- CTA -->
    <section class="py-20 bg-ichigo-accent">
      <div class="container-custom text-center">
        <h2 class="font-display text-3xl md:text-5xl font-bold text-white uppercase mb-4">
          Join The Movement
        </h2>
        <p class="text-white/80 mb-8 max-w-xl mx-auto">
          Be part of a community that celebrates anime culture through fashion.
        </p>
        <router-link 
          to="/shop"
          class="inline-block bg-ichigo-black text-white px-8 py-4 font-display uppercase tracking-wider hover:bg-black hover:text-ichigo-black transition-colors"
        >
          Shop Now
        </router-link>
      </div>
    </section>
  </div>
</template>

<script setup>
import SectionTitle from '@/components/SectionTitle.vue'

const team = [
  { name: 'John Fritz Izar', role: 'Founder & CEO', image: 'https://autoluxinventory.vercel.app/assets/fritzzzz-BqsaNXkL.png' },
  { name: 'Sandra Kate Gudez', role: 'Creative Director', image: 'https://autoluxinventory.vercel.app/assets/sandzzzz-9BMmvsJZ.png' },
  // { name: 'Barry Diaz', role: 'Head of Design', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80' },
  // { name: 'Yuki Tanaka', role: 'Production Lead', image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80' }
]

const values = [
  { title: 'Authenticity', description: 'We stay true to the source material and respect the art we celebrate.' },
  { title: 'Quality', description: 'Every piece must meet our high standards before it reaches you.' },
  { title: 'Community', description: 'We listen, engage, and grow together with our fans.' },
  { title: 'Sustainability', description: 'We\'re committed to ethical practices and reducing our footprint.' }
]
</script>

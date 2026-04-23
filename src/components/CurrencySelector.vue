<template>
  <v-dialog v-model="showDialog" max-width="500" class="currency-dialog">
    <v-card class="bg-ichigo-dark">
      <v-card-title class="p-6 border-b border-white/10">
        <div class="flex items-center justify-between">
          <h2 class="font-display text-xl text-white uppercase tracking-wider">
            Select Currency
          </h2>
          <button @click="showDialog = false" class="text-white/60 hover:text-white">
            <v-icon icon="mdi-close" size="24" />
          </button>
        </div>
      </v-card-title>
      
      <v-card-text class="p-6">
        <!-- Detected Location -->
        <div v-if="currencyStore.detectedCountry" class="mb-6 p-4 bg-ichigo-black border border-ichigo-gold/30">
          <div class="flex items-center gap-3">
            <v-icon icon="mdi-map-marker" class="text-ichigo-gold" size="24" />
            <div>
              <p class="text-white/60 text-sm">Detected Location</p>
              <p class="text-white font-medium">
                {{ getCountryName(currencyStore.detectedCountry) }} 
                <span class="text-ichigo-gold">({{ currencyStore.currentCurrency }})</span>
              </p>
            </div>
          </div>
        </div>
        
        <!-- Currency Grid -->
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <button
            v-for="currency in availableCurrencies"
            :key="currency.code"
            @click="selectCurrency(currency.code)"
            class="p-4 border text-left transition-all"
            :class="currencyStore.currentCurrency === currency.code
              ? 'border-ichigo-accent bg-ichigo-accent/10'
              : 'border-white/10 hover:border-white/30 bg-ichigo-black'"
          >
            <span class="text-2xl mb-2 block">{{ currency.flag }}</span>
            <p class="text-white font-medium">{{ currency.code }}</p>
            <p class="text-white/60 text-sm">{{ currency.name }}</p>
            <p class="text-ichigo-accent text-sm mt-1">{{ currency.symbol }}1</p>
          </button>
        </div>
        
        <!-- Exchange Rate Info -->
        <div class="mt-6 p-4 bg-ichigo-black border border-white/10">
          <p class="text-white/60 text-sm">
            <v-icon icon="mdi-information-outline" size="16" class="mr-1" />
            Exchange rates are updated daily. Prices shown are estimates and may vary slightly at checkout.
          </p>
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useCurrencyStore, CURRENCIES } from '@/stores/currency'
import { useToast } from '@/composables/useToast'

const currencyStore = useCurrencyStore()
const toast = useToast()

const showDialog = ref(false)

const availableCurrencies = computed(() => {
  return Object.values(CURRENCIES)
})

const countryNames = {
  US: 'United States',
  PH: 'Philippines',
  GB: 'United Kingdom',
  EU: 'European Union',
  JP: 'Japan',
  KR: 'South Korea',
  AU: 'Australia',
  CA: 'Canada',
  SG: 'Singapore',
  MY: 'Malaysia',
  TH: 'Thailand',
  ID: 'Indonesia'
}

const getCountryName = (code) => {
  return countryNames[code] || code
}

const selectCurrency = (code) => {
  currencyStore.setCurrency(code)
  toast.success(`Currency changed to ${code}`)
  showDialog.value = false
}

// Expose to parent
defineExpose({
  open: () => { showDialog.value = true }
})
</script>

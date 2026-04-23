import { createPinia } from 'pinia'
import { useAuthStore } from './auth'
import { useCartStore } from './cart'
import { useProductsStore } from './products'
import { useOrdersStore } from './orders'
import { useCurrencyStore } from './currency'

const pinia = createPinia()

export { pinia, useAuthStore, useCartStore, useProductsStore, useOrdersStore, useCurrencyStore }

import { create } from 'zustand'
import { cartService } from '../services/cartService'

export const useCartStore = create((set, get) => ({
  items: [],
  loading: false,

  fetchCart: async (userId) => {
    set({ loading: true })
    try {
      const data = await cartService.getCart(userId)
      set({ items: data || [] })
    } finally {
      set({ loading: false })
    }
  },

  addItem: async (userId, productId, quantity = 1) => {
    await cartService.addToCart(userId, productId, quantity)
    await get().fetchCart(userId)
  },

  updateQty: async (userId, cartItemId, quantity) => {
    await cartService.updateQuantity(cartItemId, quantity)
    await get().fetchCart(userId)
  },

  removeItem: async (userId, cartItemId) => {
    await cartService.removeFromCart(cartItemId)
    await get().fetchCart(userId)
  },

  clearCart: () => set({ items: [] }),

  get total() {
    return get().items.reduce((sum, item) => sum + (item.products?.price || 0) * item.quantity, 0)
  },

  get count() {
    return get().items.reduce((sum, item) => sum + item.quantity, 0)
  },
}))

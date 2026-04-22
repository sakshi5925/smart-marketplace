import { supabase } from './supabaseClient'

export const cartService = {
  async getCart(userId) {
    const { data, error } = await supabase
      .from('cart')
      .select('*, products(id, title, price, image_url, seller_id)')
      .eq('user_id', userId)
    if (error) throw error
    return data
  },

  async addToCart(userId, productId, quantity = 1) {
    const { data: existing } = await supabase
      .from('cart')
      .select('*')
      .eq('user_id', userId)
      .eq('product_id', productId)
      .single()

    if (existing) {
      const { data, error } = await supabase
        .from('cart')
        .update({ quantity: existing.quantity + quantity })
        .eq('id', existing.id)
        .select()
        .single()
      if (error) throw error
      return data
    }

    const { data, error } = await supabase
      .from('cart')
      .insert({ user_id: userId, product_id: productId, quantity })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateQuantity(cartItemId, quantity) {
    if (quantity <= 0) return cartService.removeFromCart(cartItemId)
    const { data, error } = await supabase
      .from('cart')
      .update({ quantity })
      .eq('id', cartItemId)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async removeFromCart(cartItemId) {
    const { error } = await supabase.from('cart').delete().eq('id', cartItemId)
    if (error) throw error
  },

  async clearCart(userId) {
    const { error } = await supabase.from('cart').delete().eq('user_id', userId)
    if (error) throw error
  },
}

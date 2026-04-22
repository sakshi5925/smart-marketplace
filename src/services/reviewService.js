import { supabase } from './supabaseClient'

export const reviewService = {
  async addReview({ productId, userId, rating, comment }) {
    const { data, error } = await supabase
      .from('reviews')
      .insert({ product_id: productId, user_id: userId, rating, comment })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async getProductReviews(productId) {
    const { data, error } = await supabase
      .from('reviews')
      .select('*, profiles(name)')
      .eq('product_id', productId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },
}

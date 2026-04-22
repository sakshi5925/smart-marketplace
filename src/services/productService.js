import { supabase } from './supabaseClient'

export const productService = {
  async getAll({ search = '', category = '', minPrice, maxPrice, page = 1, limit = 12 } = {}) {
    let query = supabase
      .from('products')
      .select('*, profiles(name)', { count: 'exact' })
      .range((page - 1) * limit, page * limit - 1)
      .order('created_at', { ascending: false })

    if (search) query = query.ilike('title', `%${search}%`)
    if (category) query = query.eq('category', category)
    if (minPrice !== undefined) query = query.gte('price', minPrice)
    if (maxPrice !== undefined) query = query.lte('price', maxPrice)

    const { data, error, count } = await query
    if (error) throw error
    return { data, count }
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('products')
      .select('*, profiles(name, id), reviews(rating, comment, user_id, created_at, profiles(name))')
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  },

  async getBySeller(sellerId) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('seller_id', sellerId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async create(product) {
    console.log('Creating product with:', product);
    const { data, error } = await supabase.from('products').insert(product).select().single()
    if (error) throw error
    return data
  },

  async update(id, updates) {
    const { data, error } = await supabase.from('products').update(updates).eq('id', id).select().single()
    if (error) throw error
    return data
  },

  async delete(id) {
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) throw error
  },
}

import { supabase } from './supabaseClient'

export const orderService = {
  async createOrder({ userId, items, totalAmount }) {
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({ user_id: userId, total_amount: totalAmount, status: 'pending' })
      .select()
      .single()
    if (orderError) throw orderError

    const orderItems = items.map(item => ({
      order_id: order.id,
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.price,
    }))

    const { error: itemsError } = await supabase.from('order_items').insert(orderItems)
    if (itemsError) throw itemsError

    // Clear cart
    await supabase.from('cart').delete().eq('user_id', userId)

    return order
  },

  async getByUser(userId) {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*, products(title, image_url))')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async getAll() {
    const { data, error } = await supabase
      .from('orders')
      .select('*, profiles(name), order_items(*, products(title))')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async updateStatus(orderId, status) {
    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async getSellerOrders(sellerId) {
    const { data, error } = await supabase
      .from('order_items')
      .select('*, orders(id, status, created_at, profiles(name)), products(title, image_url, price, seller_id)')
      .eq('products.seller_id', sellerId)
    if (error) throw error
    return data
  },
}

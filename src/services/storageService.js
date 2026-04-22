import { supabase } from './supabaseClient'

export const storageService = {
  async uploadProductImage(file, sellerId) {
    if (!file || !(file instanceof File)) {
      throw new Error("Invalid file")
    }

    console.log("Uploading:", file) 

    const ext = file.name.split('.').pop()
    const fileName = `${sellerId}/${Date.now()}.${ext}`

    const { error } = await supabase.storage
      .from('product-images')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type, 
      })

    if (error) {
      console.error("Upload error:", error)
      throw error
    }

    const { data } = supabase.storage
      .from('product-images')
      .getPublicUrl(fileName)

    return data.publicUrl
  },

  async deleteProductImage(imageUrl) {
    const path = imageUrl.split('/product-images/')[1]
    if (!path) return
    const { error } = await supabase.storage.from('product-images').remove([path])
    if (error) throw error
  },
}
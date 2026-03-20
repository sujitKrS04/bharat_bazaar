import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import toast from 'react-hot-toast'

export const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('bb_cart')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('bb_cart', JSON.stringify(items))
  }, [items])

  const addToCart = useCallback((product, qty) => {
    const moq = product.moq || 1
    if (qty < moq) {
      toast.error(`Minimum order quantity is ${moq} unit${moq > 1 ? 's' : ''}`)
      return false
    }
    setItems(prev => {
      const existing = prev.find(i => i.productId === product.id)
      if (existing) {
        const newQty = existing.quantity + qty
        return prev.map(i =>
          i.productId === product.id ? { ...i, quantity: newQty } : i
        )
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          moq: product.moq || 1,
          quantity: qty,
          unit: product.unit || 'piece',
          image: product.images?.[0] || null,
          sellerName: product.stores?.name || product.store?.name || '',
          storeId: product.store_id,
          sellerId: product.seller_id,
        },
      ]
    })
    toast.success('Added to cart!')
    return true
  }, [])

  const removeFromCart = useCallback((productId) => {
    setItems(prev => prev.filter(i => i.productId !== productId))
  }, [])

  const updateQty = useCallback((productId, qty) => {
    setItems(prev => {
      const item = prev.find(i => i.productId === productId)
      if (!item) return prev
      if (qty < item.moq) {
        toast.error(`Minimum order quantity is ${item.moq} unit${item.moq > 1 ? 's' : ''}`)
        return prev
      }
      return prev.map(i =>
        i.productId === productId ? { ...i, quantity: qty } : i
      )
    })
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const getTotal = useCallback(() => {
    return items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  }, [items])

  const getItemCount = useCallback(() => {
    return items.reduce((sum, i) => sum + i.quantity, 0)
  }, [items])

  return (
    <CartContext.Provider
      value={{ items, addToCart, removeFromCart, updateQty, clearCart, getTotal, getItemCount }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}

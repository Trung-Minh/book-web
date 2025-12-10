import { createContext, useContext, useState, useEffect } from 'react'
import { toast } from 'react-toastify'

const CartContext = createContext()

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([])

  // 1. Load giỏ hàng từ LocalStorage khi khởi động
  useEffect(() => {
    const storedCart = localStorage.getItem('lms_cart')
    if (storedCart) {
      setCartItems(JSON.parse(storedCart))
    }
  }, [])

  // 2. Lưu giỏ hàng mỗi khi thay đổi
  useEffect(() => {
    localStorage.setItem('lms_cart', JSON.stringify(cartItems))
  }, [cartItems])

  // Hàm thêm vào giỏ
  const addToCart = (book, copy) => {
    // Check xem cuốn này (copy id) đã có trong giỏ chưa
    const exists = cartItems.find((item) => item.copyId === copy._id)

    if (exists) {
      toast.warning('Cuốn sách này đã có trong giỏ của bạn!')
      return
    }

    // Logic kiểm tra số lượng tối đa (ví dụ mỗi lần chỉ mượn tối đa 5 cuốn)
    if (cartItems.length >= 5) {
      toast.error('Bạn chỉ được mượn tối đa 5 cuốn cùng lúc!')
      return
    }

    const newItem = {
      copyId: copy._id,
      bookId: book._id,
      title: book.title,
      barcode: copy.barcode,
      image: book.image, // Lưu để hiển thị trong giỏ
      addedAt: new Date()
    }

    setCartItems([...cartItems, newItem])
    toast.success(`Đã thêm "${book.title}" vào giỏ!`)
  }

  // Hàm xóa khỏi giỏ
  const removeFromCart = (copyId) => {
    setCartItems(cartItems.filter((item) => item.copyId !== copyId))
    toast.info('Đã xóa sách khỏi giỏ')
  }

  // Hàm xóa sạch giỏ (sau khi mượn xong)
  const clearCart = () => {
    setCartItems([])
    localStorage.removeItem('lms_cart')
  }

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  )
}

// Hook custom để dùng nhanh
export const useCart = () => useContext(CartContext)

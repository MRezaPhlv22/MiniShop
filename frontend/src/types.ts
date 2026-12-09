export interface Product {
  id: number
  name: string
  price: number
  description: string
  image_url: string
  category: string
  stock: number
  created_at: string
  updated_at: string
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface OrderItem {
  id: number
  order_id: number
  product_id: number
  quantity: number
  price: number
  product: Product
}

export interface Order {
  id: number
  order_number: string
  customer_name: string
  customer_email: string | null
  total_amount: number
  status: string
  items: OrderItem[]
  created_at: string
  updated_at: string
}

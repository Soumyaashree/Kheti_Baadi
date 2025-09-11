"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, Minus, Trash2 } from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"

interface CartItem {
  id: string
  quantity: number
  products: {
    id: string
    name: string
    price: number
    image_url: string | null
    category: string
    stock_quantity: number
  } | null
}

interface CartItemManagerProps {
  item: CartItem
}

export default function CartItemManager({ item }: CartItemManagerProps) {
  const [quantity, setQuantity] = useState(item.quantity)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isRemoving, setIsRemoving] = useState(false)
  const router = useRouter()

  if (!item.products) return null

  const updateQuantity = async (newQuantity: number) => {
    if (newQuantity < 1 || newQuantity > item.products!.stock_quantity) return

    setIsUpdating(true)
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("cart_items")
        .update({
          quantity: newQuantity,
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.id)

      if (error) throw error

      setQuantity(newQuantity)
      router.refresh()
    } catch (error) {
      console.error("Error updating quantity:", error)
    } finally {
      setIsUpdating(false)
    }
  }

  const removeItem = async () => {
    setIsRemoving(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.from("cart_items").delete().eq("id", item.id)

      if (error) throw error

      router.refresh()
    } catch (error) {
      console.error("Error removing item:", error)
      setIsRemoving(false)
    }
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Product Image */}
          <div className="relative w-20 h-20 bg-muted rounded-md overflow-hidden flex-shrink-0">
            <Image
              src={item.products.image_url || "/placeholder.svg?height=80&width=80"}
              alt={item.products.name}
              fill
              className="object-cover"
              sizes="80px"
            />
          </div>

          {/* Product Details */}
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="font-medium text-foreground truncate">{item.products.name}</h3>
                <p className="text-sm text-muted-foreground capitalize">{item.products.category}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={removeItem}
                disabled={isRemoving}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center justify-between">
              {/* Quantity Controls */}
              <div className="flex items-center border rounded-md">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => updateQuantity(quantity - 1)}
                  disabled={quantity <= 1 || isUpdating}
                  className="h-8 w-8 p-0"
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <span className="px-3 py-1 text-sm font-medium min-w-[2rem] text-center">{quantity}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => updateQuantity(quantity + 1)}
                  disabled={quantity >= item.products.stock_quantity || isUpdating}
                  className="h-8 w-8 p-0"
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>

              {/* Price */}
              <div className="text-right">
                <div className="font-bold text-primary">${(item.products.price * quantity).toFixed(2)}</div>
                <div className="text-xs text-muted-foreground">${item.products.price.toFixed(2)} each</div>
              </div>
            </div>

            {/* Stock Warning */}
            {item.products.stock_quantity <= 10 && (
              <p className="text-xs text-amber-600 mt-1">Only {item.products.stock_quantity} left in stock</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

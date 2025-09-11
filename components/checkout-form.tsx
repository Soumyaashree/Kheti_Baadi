"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, CreditCard, Check, Shield, IndianRupee } from "lucide-react"
import { useRouter } from "next/navigation"

// Declare Razorpay on window object
declare global {
  interface Window {
    Razorpay: any
  }
}

interface Profile {
  full_name: string | null
  phone: string | null
  address: string | null
  city: string | null
  state: string | null
  zip_code: string | null
}

interface CartItem {
  id: string
  quantity: number
  products: {
    id: string
    name: string
    price: number
  } | null
}

interface CheckoutFormProps {
  user: any
  profile: Profile | null
  cartItems: CartItem[]
  orderTotal: number
}

export default function CheckoutForm({ user, profile, cartItems, orderTotal }: CheckoutFormProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [orderComplete, setOrderComplete] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState("razorpay")
  const router = useRouter()

  // Form state
  const [shippingInfo, setShippingInfo] = useState({
    fullName: profile?.full_name || "",
    phone: profile?.phone || "",
    address: profile?.address || "",
    city: profile?.city || "",
    state: profile?.state || "",
    zipCode: profile?.zip_code || "",
    notes: "",
  })

  // Load Razorpay script
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script")
      script.src = "https://checkout.razorpay.com/v1/checkout.js"
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const handleRazorpayPayment = async () => {
    const scriptLoaded = await loadRazorpayScript()

    if (!scriptLoaded) {
      alert("Razorpay SDK failed to load. Please check your internet connection.")
      return
    }

    try {
      // Create Razorpay order
      const orderResponse = await fetch("/api/create-razorpay-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: orderTotal,
          currency: "INR",
          receipt: `order_${Date.now()}`,
        }),
      })

      const orderData = await orderResponse.json()

      if (!orderData.success) {
        throw new Error(orderData.error || "Failed to create payment order")
      }

      // Razorpay options
      const options = {
        key: orderData.key_id,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: "Kheti Baadi",
        description: "Agricultural Products Purchase",
        order_id: orderData.order.id,
        prefill: {
          name: shippingInfo.fullName,
          email: user.email,
          contact: shippingInfo.phone,
        },
        theme: {
          color: "#059669",
        },
        handler: async (response: any) => {
          // Verify payment on server
          const verifyResponse = await fetch("/api/verify-razorpay-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              order_details: {
                total_amount: orderTotal,
                shipping_address: `${shippingInfo.address}, ${shippingInfo.city}, ${shippingInfo.state} ${shippingInfo.zipCode}`,
                items: cartItems.map((item) => ({
                  product_id: item.products!.id,
                  quantity: item.quantity,
                  price: item.products!.price,
                })),
              },
            }),
          })

          const verifyData = await verifyResponse.json()

          if (verifyData.success) {
            setOrderComplete(true)
            setTimeout(() => {
              router.push(`/orders/${verifyData.order_id}`)
            }, 2000)
          } else {
            throw new Error(verifyData.error || "Payment verification failed")
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false)
          },
        },
      }

      const razorpay = new window.Razorpay(options)
      razorpay.open()
    } catch (error) {
      console.error("Payment error:", error)
      alert(error instanceof Error ? error.message : "Payment failed. Please try again.")
      setIsProcessing(false)
    }
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsProcessing(true)

    try {
      const supabase = createClient()

      // Update profile with shipping info first
      const { error: profileError } = await supabase.from("profiles").upsert({
        id: user.id,
        full_name: shippingInfo.fullName,
        phone: shippingInfo.phone,
        address: shippingInfo.address,
        city: shippingInfo.city,
        state: shippingInfo.state,
        zip_code: shippingInfo.zipCode,
        updated_at: new Date().toISOString(),
      })

      if (profileError) throw profileError

      if (paymentMethod === "razorpay") {
        await handleRazorpayPayment()
      } else {
        // Handle other payment methods (demo/COD)
        const { data: order, error: orderError } = await supabase
          .from("orders")
          .insert({
            user_id: user.id,
            total_amount: orderTotal,
            status: paymentMethod === "cod" ? "confirmed" : "pending",
            shipping_address: `${shippingInfo.address}, ${shippingInfo.city}, ${shippingInfo.state} ${shippingInfo.zipCode}`,
            payment_method: paymentMethod,
          })
          .select()
          .single()

        if (orderError) throw orderError

        // Create order items
        const orderItems = cartItems.map((item) => ({
          order_id: order.id,
          product_id: item.products!.id,
          quantity: item.quantity,
          price: item.products!.price,
        }))

        const { error: itemsError } = await supabase.from("order_items").insert(orderItems)
        if (itemsError) throw itemsError

        // Clear cart
        const { error: clearCartError } = await supabase.from("cart_items").delete().eq("user_id", user.id)
        if (clearCartError) throw clearCartError

        setOrderComplete(true)
        setTimeout(() => {
          router.push(`/orders/${order.id}`)
        }, 2000)
      }
    } catch (error) {
      console.error("Error placing order:", error)
      alert("There was an error processing your order. Please try again.")
      setIsProcessing(false)
    }
  }

  if (orderComplete) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Order Placed Successfully!</h2>
          <p className="text-muted-foreground mb-4">
            Thank you for your order. You will receive a confirmation email shortly.
          </p>
          <p className="text-sm text-muted-foreground">Redirecting to order details...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <form onSubmit={handlePlaceOrder} className="space-y-6">
      {/* Shipping Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Shipping Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                value={shippingInfo.fullName}
                onChange={(e) => setShippingInfo((prev) => ({ ...prev, fullName: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                value={shippingInfo.phone}
                onChange={(e) => setShippingInfo((prev) => ({ ...prev, phone: e.target.value }))}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="address">Street Address *</Label>
            <Input
              id="address"
              value={shippingInfo.address}
              onChange={(e) => setShippingInfo((prev) => ({ ...prev, address: e.target.value }))}
              required
            />
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                value={shippingInfo.city}
                onChange={(e) => setShippingInfo((prev) => ({ ...prev, city: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="state">State *</Label>
              <Select
                value={shippingInfo.state}
                onValueChange={(value) => setShippingInfo((prev) => ({ ...prev, state: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UP">Uttar Pradesh</SelectItem>
                  <SelectItem value="MH">Maharashtra</SelectItem>
                  <SelectItem value="PB">Punjab</SelectItem>
                  <SelectItem value="HR">Haryana</SelectItem>
                  <SelectItem value="RJ">Rajasthan</SelectItem>
                  <SelectItem value="GJ">Gujarat</SelectItem>
                  <SelectItem value="MP">Madhya Pradesh</SelectItem>
                  <SelectItem value="KA">Karnataka</SelectItem>
                  <SelectItem value="TN">Tamil Nadu</SelectItem>
                  <SelectItem value="AP">Andhra Pradesh</SelectItem>
                  <SelectItem value="WB">West Bengal</SelectItem>
                  <SelectItem value="OR">Odisha</SelectItem>
                  <SelectItem value="BH">Bihar</SelectItem>
                  <SelectItem value="JH">Jharkhand</SelectItem>
                  <SelectItem value="AS">Assam</SelectItem>
                  <SelectItem value="KL">Kerala</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="zipCode">PIN Code *</Label>
              <Input
                id="zipCode"
                value={shippingInfo.zipCode}
                onChange={(e) => setShippingInfo((prev) => ({ ...prev, zipCode: e.target.value }))}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Delivery Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Any special delivery instructions..."
              value={shippingInfo.notes}
              onChange={(e) => setShippingInfo((prev) => ({ ...prev, notes: e.target.value }))}
            />
          </div>
        </CardContent>
      </Card>

      {/* Payment Method */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Payment Method
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <input
                type="radio"
                id="razorpay"
                name="payment"
                value="razorpay"
                checked={paymentMethod === "razorpay"}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-4 h-4 text-primary"
              />
              <label htmlFor="razorpay" className="flex items-center gap-2 cursor-pointer">
                <IndianRupee className="h-4 w-4 text-primary" />
                <span className="font-medium">Razorpay (UPI, Cards, Net Banking)</span>
                <Shield className="h-4 w-4 text-green-600" />
              </label>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="radio"
                id="cod"
                name="payment"
                value="cod"
                checked={paymentMethod === "cod"}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-4 h-4 text-primary"
              />
              <label htmlFor="cod" className="cursor-pointer">
                <span className="font-medium">Cash on Delivery</span>
              </label>
            </div>
          </div>

          {paymentMethod === "razorpay" && (
            <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="h-5 w-5 text-primary" />
                <span className="font-medium text-primary">Secure Payment with Razorpay</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Pay securely using UPI, Credit/Debit Cards, Net Banking, or Wallets. Your payment information is
                encrypted and secure.
              </p>
            </div>
          )}

          {paymentMethod === "cod" && (
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">
                Pay with cash when your order is delivered. Additional charges may apply.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Place Order Button */}
      <Button type="submit" size="lg" className="w-full" disabled={isProcessing}>
        {isProcessing
          ? "Processing Order..."
          : paymentMethod === "razorpay"
            ? `Pay ₹${orderTotal.toFixed(2)} with Razorpay`
            : `Place Order - ₹${orderTotal.toFixed(2)}`}
      </Button>
    </form>
  )
}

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
import { Badge } from "@/components/ui/badge"
import { MapPin, CreditCard, Check, Shield, Smartphone, Banknote, Loader2, Sparkles, Lock } from "lucide-react"
import { useRouter } from "next/navigation"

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

interface DemoCheckoutFormProps {
  user: any
  profile: Profile | null
  cartItems: CartItem[]
  orderTotal: number
}

export default function DemoCheckoutForm({ user, profile, cartItems, orderTotal }: DemoCheckoutFormProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [orderComplete, setOrderComplete] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState("demo_card")
  const [showCardModal, setShowCardModal] = useState(false)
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

  // Mock card details for demo
  const [cardDetails, setCardDetails] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: "",
  })

  const handleDemoPayment = async (method: string) => {
    setIsProcessing(true)

    try {
      // Simulate payment processing delay
      await new Promise((resolve) => setTimeout(resolve, 2000))

      const response = await fetch("/api/demo-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          items: cartItems.map((item) => ({
            product_id: item.products!.id,
            quantity: item.quantity,
            price: item.products!.price,
          })),
          total_amount: orderTotal,
          payment_method: method,
          demo_mode: true,
          shipping_address: `${shippingInfo.address}, ${shippingInfo.city}, ${shippingInfo.state} ${shippingInfo.zipCode}`,
          notes: shippingInfo.notes,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setOrderComplete(true)
        setTimeout(() => {
          router.push(`/orders/${data.order_id}`)
        }, 3000)
      } else {
        throw new Error(data.error || "Payment failed")
      }
    } catch (error) {
      console.error("Demo payment error:", error)
      alert(error instanceof Error ? error.message : "Payment failed. Please try again.")
    } finally {
      setIsProcessing(false)
      setShowCardModal(false)
    }
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault()

    // Update profile first
    try {
      const supabase = createClient()
      await supabase.from("profiles").upsert({
        id: user.id,
        full_name: shippingInfo.fullName,
        phone: shippingInfo.phone,
        address: shippingInfo.address,
        city: shippingInfo.city,
        state: shippingInfo.state,
        zip_code: shippingInfo.zipCode,
        updated_at: new Date().toISOString(),
      })
    } catch (error) {
      console.error("Profile update error:", error)
    }

    if (paymentMethod === "demo_card") {
      setShowCardModal(true)
    } else {
      await handleDemoPayment(paymentMethod)
    }
  }

  if (orderComplete) {
    return (
      <div className="glass-strong rounded-2xl p-8 text-center animate-scale-in">
        <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
          <Check className="h-10 w-10 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-foreground mb-3 text-balance">Order Placed Successfully!</h2>
        <p className="text-muted-foreground mb-6 text-pretty">
          Thank you for your demo order. You will be redirected to order details shortly.
        </p>
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Redirecting to order details...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Demo Mode Banner */}
      <div className="glass-strong rounded-xl p-4 border-l-4 border-l-primary">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-primary">Demo Mode Active</h3>
            <p className="text-sm text-muted-foreground">
              No real money will be transacted. This is for demonstration purposes only.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="space-y-6">
        {/* Shipping Information */}
        <Card className="glass-card border-0 animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                <MapPin className="h-4 w-4 text-primary" />
              </div>
              Shipping Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-sm font-medium">
                  Full Name *
                </Label>
                <Input
                  id="fullName"
                  value={shippingInfo.fullName}
                  onChange={(e) => setShippingInfo((prev) => ({ ...prev, fullName: e.target.value }))}
                  className="input-glass border-0"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium">
                  Phone Number *
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={shippingInfo.phone}
                  onChange={(e) => setShippingInfo((prev) => ({ ...prev, phone: e.target.value }))}
                  className="input-glass border-0"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="text-sm font-medium">
                Street Address *
              </Label>
              <Input
                id="address"
                value={shippingInfo.address}
                onChange={(e) => setShippingInfo((prev) => ({ ...prev, address: e.target.value }))}
                className="input-glass border-0"
                required
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city" className="text-sm font-medium">
                  City *
                </Label>
                <Input
                  id="city"
                  value={shippingInfo.city}
                  onChange={(e) => setShippingInfo((prev) => ({ ...prev, city: e.target.value }))}
                  className="input-glass border-0"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state" className="text-sm font-medium">
                  State *
                </Label>
                <Select
                  value={shippingInfo.state}
                  onValueChange={(value) => setShippingInfo((prev) => ({ ...prev, state: value }))}
                >
                  <SelectTrigger className="input-glass border-0">
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent className="glass-card border-0">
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
              <div className="space-y-2">
                <Label htmlFor="zipCode" className="text-sm font-medium">
                  PIN Code *
                </Label>
                <Input
                  id="zipCode"
                  value={shippingInfo.zipCode}
                  onChange={(e) => setShippingInfo((prev) => ({ ...prev, zipCode: e.target.value }))}
                  className="input-glass border-0"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes" className="text-sm font-medium">
                Delivery Notes (Optional)
              </Label>
              <Textarea
                id="notes"
                placeholder="Any special delivery instructions..."
                value={shippingInfo.notes}
                onChange={(e) => setShippingInfo((prev) => ({ ...prev, notes: e.target.value }))}
                className="input-glass border-0 resize-none"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Payment Method */}
        <Card className="glass-card border-0 animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                <CreditCard className="h-4 w-4 text-primary" />
              </div>
              Demo Payment Method
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3">
              {/* Demo Card */}
              <div
                className={`glass-card p-4 cursor-pointer transition-all duration-200 hover:scale-[1.02] ${
                  paymentMethod === "demo_card" ? "ring-2 ring-primary bg-primary/5" : ""
                }`}
                onClick={() => setPaymentMethod("demo_card")}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    id="demo_card"
                    name="payment"
                    value="demo_card"
                    checked={paymentMethod === "demo_card"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-4 h-4 text-primary"
                  />
                  <div className="flex items-center gap-2 flex-1">
                    <CreditCard className="h-5 w-5 text-primary" />
                    <span className="font-medium">Demo Card Payment</span>
                    <Badge variant="secondary" className="ml-auto">
                      Recommended
                    </Badge>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-2 ml-7">Simulate card payment with realistic UI flow</p>
              </div>

              {/* Demo UPI */}
              <div
                className={`glass-card p-4 cursor-pointer transition-all duration-200 hover:scale-[1.02] ${
                  paymentMethod === "demo_upi" ? "ring-2 ring-primary bg-primary/5" : ""
                }`}
                onClick={() => setPaymentMethod("demo_upi")}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    id="demo_upi"
                    name="payment"
                    value="demo_upi"
                    checked={paymentMethod === "demo_upi"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-4 h-4 text-primary"
                  />
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-5 w-5 text-primary" />
                    <span className="font-medium">Demo UPI Payment</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-2 ml-7">Instant demo payment simulation</p>
              </div>

              {/* Cash on Delivery */}
              <div
                className={`glass-card p-4 cursor-pointer transition-all duration-200 hover:scale-[1.02] ${
                  paymentMethod === "demo_cod" ? "ring-2 ring-primary bg-primary/5" : ""
                }`}
                onClick={() => setPaymentMethod("demo_cod")}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    id="demo_cod"
                    name="payment"
                    value="demo_cod"
                    checked={paymentMethod === "demo_cod"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-4 h-4 text-primary"
                  />
                  <div className="flex items-center gap-2">
                    <Banknote className="h-5 w-5 text-primary" />
                    <span className="font-medium">Cash on Delivery (Demo)</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-2 ml-7">Pay when order is delivered (Demo mode)</p>
              </div>
            </div>

            {/* Security Notice */}
            <div className="glass-card p-4 border-l-4 border-l-emerald-500">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="h-5 w-5 text-emerald-600" />
                <span className="font-medium text-emerald-700">Demo Security Notice</span>
              </div>
              <p className="text-sm text-muted-foreground">
                This is a demonstration environment. No real payment processing or money transfer occurs.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Place Order Button */}
        <Button
          type="submit"
          size="lg"
          className="w-full btn-glass bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white border-0 h-14 text-lg font-semibold"
          disabled={isProcessing}
        >
          {isProcessing ? (
            <div className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Processing Demo Order...</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              <span>Place Demo Order - ₹{orderTotal.toFixed(2)}</span>
            </div>
          )}
        </Button>
      </form>

      {/* Demo Card Modal */}
      {showCardModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <Card className="glass-strong border-0 w-full max-w-md animate-scale-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Demo Card Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="cardNumber">Card Number</Label>
                <Input
                  id="cardNumber"
                  placeholder="1234 5678 9012 3456"
                  value={cardDetails.number}
                  onChange={(e) => setCardDetails((prev) => ({ ...prev, number: e.target.value }))}
                  className="input-glass border-0"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expiry">Expiry</Label>
                  <Input
                    id="expiry"
                    placeholder="MM/YY"
                    value={cardDetails.expiry}
                    onChange={(e) => setCardDetails((prev) => ({ ...prev, expiry: e.target.value }))}
                    className="input-glass border-0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cvv">CVV</Label>
                  <Input
                    id="cvv"
                    placeholder="123"
                    value={cardDetails.cvv}
                    onChange={(e) => setCardDetails((prev) => ({ ...prev, cvv: e.target.value }))}
                    className="input-glass border-0"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="cardName">Cardholder Name</Label>
                <Input
                  id="cardName"
                  placeholder="John Doe"
                  value={cardDetails.name}
                  onChange={(e) => setCardDetails((prev) => ({ ...prev, name: e.target.value }))}
                  className="input-glass border-0"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCardModal(false)}
                  className="flex-1 glass-card border-0"
                  disabled={isProcessing}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={() => handleDemoPayment("demo_card")}
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white border-0"
                  disabled={isProcessing}
                >
                  {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : "Pay Now"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

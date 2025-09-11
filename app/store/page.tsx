"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Leaf, ArrowLeft, Search, ShoppingCart, Plus, Minus, Star } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

// Mock products data
const mockProducts = [
  {
    id: 1,
    name: "Premium Tomato Seeds",
    description: "High-yield hybrid tomato seeds perfect for all seasons. Disease resistant variety.",
    price: 299,
    category: "seeds",
    image: "/tomato-seeds-packet.jpg",
    rating: 4.8,
    reviews: 124,
    inStock: true,
  },
  {
    id: 2,
    name: "Organic NPK Fertilizer",
    description: "Complete nutrition for all crops. 100% organic and eco-friendly formula.",
    price: 899,
    category: "fertilizer",
    image: "/organic-fertilizer-bag.png",
    rating: 4.6,
    reviews: 89,
    inStock: true,
  },
  {
    id: 3,
    name: "Professional Garden Hoe",
    description: "Durable steel hoe with ergonomic wooden handle. Perfect for soil cultivation.",
    price: 1299,
    category: "tools",
    image: "/placeholder-o0wdv.png",
    rating: 4.9,
    reviews: 67,
    inStock: true,
  },
  {
    id: 4,
    name: "Bio Pesticide Spray",
    description: "Natural pest control solution. Safe for plants, humans, and environment.",
    price: 599,
    category: "pesticides",
    image: "/placeholder-n8gc9.png",
    rating: 4.5,
    reviews: 156,
    inStock: true,
  },
  {
    id: 5,
    name: "Wheat Seeds - HD2967",
    description: "High-yielding wheat variety suitable for diverse climatic conditions.",
    price: 450,
    category: "seeds",
    image: "/placeholder-ifjin.png",
    rating: 4.7,
    reviews: 203,
    inStock: true,
  },
  {
    id: 6,
    name: "Drip Irrigation Kit",
    description: "Complete drip irrigation system for efficient water management.",
    price: 2499,
    category: "tools",
    image: "/drip-irrigation.png",
    rating: 4.8,
    reviews: 45,
    inStock: true,
  },
  {
    id: 7,
    name: "Potash Fertilizer",
    description: "High-quality potassium fertilizer for improved fruit and flower development.",
    price: 699,
    category: "fertilizer",
    image: "/placeholder-c469c.png",
    rating: 4.4,
    reviews: 78,
    inStock: true,
  },
  {
    id: 8,
    name: "Fungicide Treatment",
    description: "Effective fungal disease control for all major crops. Quick action formula.",
    price: 799,
    category: "pesticides",
    image: "/fungicide-bottle.jpg",
    rating: 4.6,
    reviews: 92,
    inStock: false,
  },
]

export default function StorePage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [sortBy, setSortBy] = useState("newest")
  const [cart, setCart] = useState<Record<number, number>>({})
  const [showCheckout, setShowCheckout] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)

  const categories = ["all", "seeds", "fertilizer", "tools", "pesticides"]

  const filteredProducts = useMemo(() => {
    let filtered = mockProducts

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.description.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter((product) => product.category === selectedCategory)
    }

    // Sort products
    switch (sortBy) {
      case "price-low":
        filtered.sort((a, b) => a.price - b.price)
        break
      case "price-high":
        filtered.sort((a, b) => b.price - a.price)
        break
      case "name":
        filtered.sort((a, b) => a.name.localeCompare(b.name))
        break
      case "rating":
        filtered.sort((a, b) => b.rating - a.rating)
        break
      default:
        // newest - keep original order
        break
    }

    return filtered
  }, [searchTerm, selectedCategory, sortBy])

  const addToCart = (productId: number) => {
    setCart((prev) => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1,
    }))
  }

  const removeFromCart = (productId: number) => {
    setCart((prev) => {
      const newCart = { ...prev }
      if (newCart[productId] > 1) {
        newCart[productId]--
      } else {
        delete newCart[productId]
      }
      return newCart
    })
  }

  const getTotalItems = () => {
    return Object.values(cart).reduce((sum, count) => sum + count, 0)
  }

  const getTotalPrice = () => {
    return Object.entries(cart).reduce((sum, [productId, count]) => {
      const product = mockProducts.find((p) => p.id === Number.parseInt(productId))
      return sum + (product?.price || 0) * count
    }, 0)
  }

  const handleCheckout = () => {
    // Mock checkout process
    setOrderPlaced(true)
    setTimeout(() => {
      setCart({})
      setShowCheckout(false)
      setOrderPlaced(false)
    }, 3000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
      {/* Header */}
      <header className="glass-card border-b border-emerald-200/30 bg-emerald-100/20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="text-emerald-700 hover:bg-emerald-100">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Dashboard
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                <Leaf className="h-6 w-6 text-emerald-600" />
                <h1 className="text-xl font-bold text-emerald-900">Agricultural Store</h1>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Button
                  variant="outline"
                  className="border-emerald-300 text-emerald-700 hover:bg-emerald-100 bg-transparent"
                  onClick={() => setShowCheckout(true)}
                  disabled={getTotalItems() === 0}
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Cart ({getTotalItems()})
                </Button>
                {getTotalItems() > 0 && (
                  <div className="absolute -top-2 -right-2 bg-emerald-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {getTotalItems()}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Store Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-emerald-900 mb-2">Shop Agricultural Supplies</h2>
            <p className="text-emerald-700">
              Everything you need for healthy crops - seeds, fertilizers, tools, and treatments
            </p>
            {getTotalItems() > 0 && (
              <div className="mt-4 p-4 glass-card border-emerald-200/30 bg-emerald-100/30 rounded-lg">
                <p className="text-emerald-800 font-medium">
                  Cart Total: ₹{getTotalPrice().toLocaleString()} ({getTotalItems()} items)
                </p>
              </div>
            )}
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row gap-6 mb-8">
            {/* Search Bar */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-emerald-600" />
                <Input
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-emerald-200 focus:border-emerald-400"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex gap-4">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48 border-emerald-200 focus:border-emerald-400">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="seeds">Seeds</SelectItem>
                  <SelectItem value="fertilizer">Fertilizers</SelectItem>
                  <SelectItem value="tools">Tools</SelectItem>
                  <SelectItem value="pesticides">Treatments</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48 border-emerald-200 focus:border-emerald-400">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                  <SelectItem value="name">Name A-Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Category Quick Links */}
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((category) => (
              <Badge
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                className={`cursor-pointer ${
                  selectedCategory === category
                    ? "bg-emerald-600 text-white"
                    : "border-emerald-300 text-emerald-700 hover:bg-emerald-100"
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category === "all" ? "All Products" : category.charAt(0).toUpperCase() + category.slice(1)}
              </Badge>
            ))}
          </div>

          {/* Results Count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-emerald-700">
              Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
              {selectedCategory !== "all" && ` in ${selectedCategory}`}
              {searchTerm && ` for "${searchTerm}"`}
            </p>
          </div>

          {/* Products Grid */}
          {filteredProducts.length === 0 ? (
            <Card className="text-center py-12 glass-card border-emerald-200/30 bg-white/40">
              <CardContent>
                <ShoppingCart className="h-16 w-16 text-emerald-400 mx-auto mb-4" />
                <CardTitle className="mb-2 text-emerald-900">No Products Found</CardTitle>
                <CardDescription className="mb-6 text-emerald-700">
                  Try adjusting your search or filter criteria.
                </CardDescription>
                <Button
                  onClick={() => {
                    setSearchTerm("")
                    setSelectedCategory("all")
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  View All Products
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <Card
                  key={product.id}
                  className="glass-card border-emerald-200/30 bg-white/40 hover:bg-white/60 hover:shadow-lg transition-all duration-300 hover:scale-105"
                >
                  <div className="aspect-square relative bg-emerald-50 rounded-t-lg overflow-hidden">
                    <Image
                      src={product.image || "/placeholder.svg"}
                      alt={product.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                    />
                    {!product.inStock && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <Badge variant="destructive">Out of Stock</Badge>
                      </div>
                    )}
                  </div>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg text-emerald-900 line-clamp-2">{product.name}</CardTitle>
                      <div className="flex items-center gap-1 text-sm text-emerald-600">
                        <Star className="h-3 w-3 fill-current" />
                        {product.rating}
                      </div>
                    </div>
                    <CardDescription className="text-emerald-700 line-clamp-2">{product.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-2xl font-bold text-emerald-900">₹{product.price.toLocaleString()}</p>
                        <p className="text-xs text-emerald-600">{product.reviews} reviews</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {cart[product.id] ? (
                        <div className="flex items-center gap-2 flex-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => removeFromCart(product.id)}
                            className="border-emerald-300 text-emerald-700 hover:bg-emerald-100"
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="text-emerald-900 font-medium px-2">{cart[product.id]}</span>
                          <Button
                            size="sm"
                            onClick={() => addToCart(product.id)}
                            disabled={!product.inStock}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          onClick={() => addToCart(product.id)}
                          disabled={!product.inStock}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white disabled:bg-gray-400"
                        >
                          {product.inStock ? "Add to Cart" : "Out of Stock"}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md glass-card border-emerald-200/30 bg-white/90">
            <CardHeader>
              <CardTitle className="text-emerald-900">Checkout</CardTitle>
              <CardDescription className="text-emerald-700">Review your order and complete purchase</CardDescription>
            </CardHeader>
            <CardContent>
              {!orderPlaced ? (
                <>
                  <div className="space-y-4 mb-6">
                    {Object.entries(cart).map(([productId, count]) => {
                      const product = mockProducts.find((p) => p.id === Number.parseInt(productId))
                      if (!product) return null
                      return (
                        <div key={productId} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-emerald-900">{product.name}</p>
                            <p className="text-sm text-emerald-600">
                              ₹{product.price} × {count}
                            </p>
                          </div>
                          <p className="font-bold text-emerald-900">₹{(product.price * count).toLocaleString()}</p>
                        </div>
                      )
                    })}
                  </div>
                  <div className="border-t border-emerald-200 pt-4 mb-6">
                    <div className="flex items-center justify-between text-lg font-bold text-emerald-900">
                      <span>Total:</span>
                      <span>₹{getTotalPrice().toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="space-y-4 mb-6">
                    <Input placeholder="Full Name" className="border-emerald-200" />
                    <Input placeholder="Phone Number" className="border-emerald-200" />
                    <Input placeholder="Delivery Address" className="border-emerald-200" />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setShowCheckout(false)}
                      className="flex-1 border-emerald-300 text-emerald-700 hover:bg-emerald-100"
                    >
                      Cancel
                    </Button>
                    <Button onClick={handleCheckout} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white">
                      Place Order
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-emerald-900 mb-2">Order Placed Successfully!</h3>
                  <p className="text-emerald-700 mb-4">Your order will be delivered within 2-3 business days.</p>
                  <p className="text-sm text-emerald-600">
                    Order ID: #AG{Math.random().toString(36).substr(2, 9).toUpperCase()}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

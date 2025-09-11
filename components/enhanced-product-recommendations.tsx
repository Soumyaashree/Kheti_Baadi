"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, Star, AlertTriangle, CheckCircle, Zap, Leaf } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"

interface EnhancedProductRecommendationsProps {
  scanId: string
  disease: string | null
  plantType: string
  aiAnalysis?: any
}

interface RecommendedProduct {
  id: string
  name: string
  description: string
  price: number
  rating?: number
  image_url?: string
  category: string
  recommendation_score: number
  recommendation_reasons: string[]
  urgency: "low" | "medium" | "high"
  is_recommended: boolean
  stock_quantity?: number
}

export default function EnhancedProductRecommendations({
  scanId,
  disease,
  plantType,
  aiAnalysis,
}: EnhancedProductRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<RecommendedProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchRecommendations()
  }, [scanId, disease, plantType, aiAnalysis])

  const fetchRecommendations = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/get-product-recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ai_analysis: aiAnalysis,
          plant_type: plantType,
          disease_detected: disease,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setRecommendations(data.recommendations)
      } else {
        throw new Error(data.error || "Failed to fetch recommendations")
      }
    } catch (err) {
      console.error("Error fetching recommendations:", err)
      setError(err instanceof Error ? err.message : "Failed to load recommendations")
    } finally {
      setLoading(false)
    }
  }

  const addToCart = async (productId: string) => {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        alert("Please login to add items to cart")
        return
      }

      const { error } = await supabase.from("cart_items").upsert(
        {
          user_id: user.id,
          product_id: productId,
          quantity: 1,
        },
        {
          onConflict: "user_id,product_id",
        },
      )

      if (error) throw error

      alert("Product added to cart!")
    } catch (err) {
      console.error("Error adding to cart:", err)
      alert("Failed to add product to cart")
    }
  }

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case "high":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case "medium":
        return <Zap className="h-4 w-4 text-yellow-500" />
      default:
        return <CheckCircle className="h-4 w-4 text-green-500" />
    }
  }

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case "high":
        return (
          <Badge variant="destructive" className="text-xs">
            Urgent
          </Badge>
        )
      case "medium":
        return (
          <Badge variant="secondary" className="text-xs">
            Recommended
          </Badge>
        )
      default:
        return (
          <Badge variant="outline" className="text-xs">
            Preventive
          </Badge>
        )
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            Loading Smart Recommendations...
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            Product Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-4">
            Unable to load recommendations. Please try again later.
          </p>
        </CardContent>
      </Card>
    )
  }

  const urgentProducts = recommendations.filter((p) => p.urgency === "high")
  const recommendedProducts = recommendations.filter(
    (p) => p.urgency === "medium" || (p.is_recommended && p.urgency !== "high"),
  )
  const preventiveProducts = recommendations.filter(
    (p) => p.urgency === "low" && !urgentProducts.includes(p) && !recommendedProducts.includes(p),
  )

  return (
    <div className="space-y-6">
      {/* Urgent Treatment Products */}
      {urgentProducts.length > 0 && (
        <Card className="border-red-200 bg-red-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="h-5 w-5" />
              Urgent Treatment Required
            </CardTitle>
            <CardDescription className="text-red-600">
              These products are essential for treating your {disease} diagnosis immediately
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {urgentProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={addToCart} showReasons={true} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI-Recommended Products */}
      {recommendedProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Leaf className="h-5 w-5 text-primary" />
              AI-Powered Recommendations
            </CardTitle>
            <CardDescription>
              Products intelligently selected based on your plant analysis and similar successful treatments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendedProducts.slice(0, 6).map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={addToCart} compact={true} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Preventive Care Products */}
      {preventiveProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Preventive Care & Maintenance
            </CardTitle>
            <CardDescription>Products to maintain plant health and prevent future issues</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {preventiveProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={addToCart} compact={true} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Browse Store CTA */}
      <div className="text-center">
        <Link href="/store">
          <Button variant="outline" size="lg" className="bg-transparent">
            <ShoppingCart className="h-4 w-4 mr-2" />
            Browse Full Agricultural Store
          </Button>
        </Link>
      </div>
    </div>
  )
}

interface ProductCardProps {
  product: RecommendedProduct
  onAddToCart: (productId: string) => void
  compact?: boolean
  showReasons?: boolean
}

function ProductCard({ product, onAddToCart, compact = false, showReasons = false }: ProductCardProps) {
  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case "high":
        return (
          <Badge variant="destructive" className="text-xs">
            Urgent
          </Badge>
        )
      case "medium":
        return <Badge className="text-xs bg-primary">AI Recommended</Badge>
      default:
        return (
          <Badge variant="outline" className="text-xs">
            Preventive
          </Badge>
        )
    }
  }

  if (compact) {
    return (
      <div className="border rounded-lg p-3 hover:shadow-md transition-shadow">
        <div className="relative aspect-square bg-muted rounded-lg overflow-hidden mb-3">
          <Image
            src={product.image_url || "/placeholder.svg?height=200&width=200&query=agricultural product"}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        </div>
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-medium text-sm line-clamp-2 flex-1">{product.name}</h3>
          {getUrgencyBadge(product.urgency)}
        </div>
        <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{product.description}</p>
        <div className="flex items-center justify-between mb-2">
          <span className="font-bold text-primary text-sm">₹{product.price}</span>
          {product.rating && (
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              <span className="text-xs text-muted-foreground">{product.rating}</span>
            </div>
          )}
        </div>
        <Button
          size="sm"
          className="w-full text-xs"
          onClick={() => onAddToCart(product.id)}
          disabled={!product.stock_quantity || product.stock_quantity === 0}
        >
          {product.stock_quantity && product.stock_quantity > 0 ? "Add to Cart" : "Out of Stock"}
        </Button>
      </div>
    )
  }

  return (
    <div className="border rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex gap-4">
        <div className="relative w-20 h-20 bg-muted rounded-lg overflow-hidden flex-shrink-0">
          <Image
            src={product.image_url || "/placeholder.svg?height=80&width=80&query=agricultural product"}
            alt={product.name}
            fill
            className="object-cover"
            sizes="80px"
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-medium text-sm leading-tight">{product.name}</h3>
            {getUrgencyBadge(product.urgency)}
          </div>
          <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{product.description}</p>

          {showReasons && product.recommendation_reasons.length > 0 && (
            <div className="mb-2">
              <p className="text-xs font-medium text-primary mb-1">Why recommended:</p>
              <ul className="text-xs text-muted-foreground space-y-1">
                {product.recommendation_reasons.slice(0, 2).map((reason, index) => (
                  <li key={index} className="flex items-start gap-1">
                    <span className="text-primary">•</span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-primary">₹{product.price}</span>
              {product.rating && (
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span className="text-xs text-muted-foreground">{product.rating}</span>
                </div>
              )}
            </div>
            <Button
              size="sm"
              className="text-xs"
              onClick={() => onAddToCart(product.id)}
              disabled={!product.stock_quantity || product.stock_quantity === 0}
            >
              {product.stock_quantity && product.stock_quantity > 0 ? "Add to Cart" : "Out of Stock"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

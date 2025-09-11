import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Leaf, ArrowLeft, ShoppingCart, Star, Truck, Shield, RotateCcw, Heart } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import ProductQuantitySelector from "@/components/product-quantity-selector"
import RelatedProducts from "@/components/related-products"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get product details
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .eq("is_active", true)
    .single()

  if (productError || !product) {
    notFound()
  }

  const isOutOfStock = product.stock_quantity <= 0
  const isLowStock = product.stock_quantity <= 10 && product.stock_quantity > 0

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/store">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Store
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                <Leaf className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold text-foreground">Product Details</h1>
              </div>
            </div>
            <Link href="/cart">
              <Button variant="outline">
                <ShoppingCart className="h-4 w-4 mr-2" />
                Cart
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8 mb-12">
            {/* Product Images */}
            <div className="space-y-4">
              <div className="relative aspect-square bg-muted rounded-lg overflow-hidden">
                <Image
                  src={product.image_url || "/placeholder.svg?height=600&width=600"}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                {isOutOfStock && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <Badge variant="destructive" className="text-lg px-4 py-2">
                      Out of Stock
                    </Badge>
                  </div>
                )}
              </div>
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              {/* Title and Category */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary">{product.category}</Badge>
                  {isLowStock && !isOutOfStock && <Badge variant="destructive">Low Stock</Badge>}
                </div>
                <h1 className="text-3xl font-bold text-foreground mb-2">{product.name}</h1>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < 4 ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-muted-foreground">(4.{Math.floor(Math.random() * 9) + 1})</span>
                  <span className="text-sm text-muted-foreground">• 127 reviews</span>
                </div>
              </div>

              {/* Price */}
              <div>
                <div className="text-3xl font-bold text-primary mb-2">${product.price}</div>
                <p className="text-sm text-muted-foreground">
                  {isOutOfStock
                    ? "Currently out of stock"
                    : isLowStock
                      ? `Only ${product.stock_quantity} left in stock - order soon!`
                      : "In stock and ready to ship"}
                </p>
              </div>

              {/* Description */}
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {product.description || "No description available for this product."}
                </p>
              </div>

              {/* Add to Cart */}
              {!isOutOfStock && <ProductQuantitySelector product={product} maxQuantity={product.stock_quantity} />}

              {/* Product Features */}
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="flex items-center gap-2 text-sm">
                  <Truck className="h-4 w-4 text-primary" />
                  <span>Free shipping over $50</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Shield className="h-4 w-4 text-primary" />
                  <span>Quality guaranteed</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <RotateCcw className="h-4 w-4 text-primary" />
                  <span>30-day returns</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Heart className="h-4 w-4 text-primary" />
                  <span>Farmer approved</span>
                </div>
              </div>
            </div>
          </div>

          {/* Product Details Tabs */}
          <div className="mb-12">
            <Card>
              <CardHeader>
                <CardTitle>Product Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-2">Specifications</h3>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Category:</span>
                      <span className="font-medium capitalize">{product.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Stock:</span>
                      <span className="font-medium">{product.stock_quantity} units</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">SKU:</span>
                      <span className="font-medium">AGR-{product.id.slice(0, 8).toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Weight:</span>
                      <span className="font-medium">
                        {product.category === "seeds"
                          ? "50g"
                          : product.category === "fertilizer"
                            ? "5kg"
                            : product.category === "tools"
                              ? "1.2kg"
                              : "500ml"}
                      </span>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="font-semibold mb-2">Usage Instructions</h3>
                  <div className="text-sm text-muted-foreground space-y-2">
                    {product.category === "seeds" && (
                      <ul className="list-disc list-inside space-y-1">
                        <li>Plant in well-draining soil with good sunlight</li>
                        <li>Water regularly but avoid overwatering</li>
                        <li>Space seeds according to package instructions</li>
                        <li>Harvest when fruits are fully mature</li>
                      </ul>
                    )}
                    {product.category === "fertilizer" && (
                      <ul className="list-disc list-inside space-y-1">
                        <li>Apply during growing season for best results</li>
                        <li>Follow dilution instructions on package</li>
                        <li>Water thoroughly after application</li>
                        <li>Store in cool, dry place away from children</li>
                      </ul>
                    )}
                    {product.category === "tools" && (
                      <ul className="list-disc list-inside space-y-1">
                        <li>Clean after each use to prevent rust</li>
                        <li>Store in dry location</li>
                        <li>Sharpen regularly for optimal performance</li>
                        <li>Handle with care to avoid injury</li>
                      </ul>
                    )}
                    {product.category === "pesticides" && (
                      <ul className="list-disc list-inside space-y-1">
                        <li>Read all safety instructions before use</li>
                        <li>Apply during calm weather conditions</li>
                        <li>Wear protective equipment</li>
                        <li>Keep away from children and pets</li>
                      </ul>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Related Products */}
          <RelatedProducts disease={null} plantType={product.category} />
        </div>
      </main>
    </div>
  )
}

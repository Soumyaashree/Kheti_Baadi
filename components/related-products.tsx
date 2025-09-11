"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, Star } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

interface RelatedProductsProps {
  disease: string | null
  plantType: string
}

export default function RelatedProducts({ disease, plantType }: RelatedProductsProps) {
  // Mock products based on disease and plant type
  const getRecommendedProducts = () => {
    if (!disease) {
      return [
        {
          id: "1",
          name: "Organic Plant Booster",
          description: "Natural fertilizer for healthy plant growth",
          price: 24.99,
          rating: 4.8,
          image: "/organic-fertilizer-mix.png",
          category: "Fertilizer",
          recommended: true,
        },
        {
          id: "2",
          name: "Preventive Care Spray",
          description: "Eco-friendly disease prevention solution",
          price: 18.99,
          rating: 4.6,
          image: "/placeholder-netv8.png",
          category: "Prevention",
          recommended: false,
        },
      ]
    }

    return [
      {
        id: "3",
        name: "Copper Fungicide Concentrate",
        description: "Professional-grade copper-based fungicide for Early Blight treatment",
        price: 32.99,
        rating: 4.9,
        image: "/placeholder-kds0t.png",
        category: "Treatment",
        recommended: true,
      },
      {
        id: "4",
        name: "Pruning Shears - Professional",
        description: "Sharp, clean cuts for removing infected plant material",
        price: 45.99,
        rating: 4.7,
        image: "/placeholder-eoj73.png",
        category: "Tools",
        recommended: true,
      },
      {
        id: "5",
        name: "Disease-Resistant Tomato Seeds",
        description: "Early Blight resistant variety for future planting",
        price: 15.99,
        rating: 4.8,
        image: "/tomato-seeds.png",
        category: "Seeds",
        recommended: false,
      },
      {
        id: "6",
        name: "Organic Mulch 10L",
        description: "Prevents soil splash and reduces disease spread",
        price: 19.99,
        rating: 4.5,
        image: "/placeholder-0o81m.png",
        category: "Soil Care",
        recommended: false,
      },
    ]
  }

  const products = getRecommendedProducts()
  const recommendedProducts = products.filter((p) => p.recommended)
  const otherProducts = products.filter((p) => !p.recommended)

  return (
    <div className="space-y-6">
      {/* Recommended Products */}
      {recommendedProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-primary" />
              Recommended for Your Treatment
            </CardTitle>
            <CardDescription>
              Products specifically chosen based on your {disease || "plant health"} diagnosis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {recommendedProducts.map((product) => (
                <div key={product.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex gap-4">
                    <div className="relative w-20 h-20 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={product.image || "/placeholder.svg"}
                        alt={product.name}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium text-sm leading-tight">{product.name}</h3>
                        <Badge variant="secondary" className="ml-2 text-xs">
                          Recommended
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{product.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-primary">${product.price}</span>
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span className="text-xs text-muted-foreground">{product.rating}</span>
                          </div>
                        </div>
                        <Button size="sm" className="text-xs">
                          Add to Cart
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Other Helpful Products */}
      {otherProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Other Helpful Products</CardTitle>
            <CardDescription>Additional items that may support your plant care routine</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {otherProducts.map((product) => (
                <div key={product.id} className="border rounded-lg p-3 hover:shadow-md transition-shadow">
                  <div className="relative aspect-square bg-muted rounded-lg overflow-hidden mb-3">
                    <Image
                      src={product.image || "/placeholder.svg"}
                      alt={product.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                    />
                  </div>
                  <h3 className="font-medium text-sm mb-1 line-clamp-2">{product.name}</h3>
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{product.description}</p>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-primary text-sm">${product.price}</span>
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-xs text-muted-foreground">{product.rating}</span>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" className="w-full text-xs bg-transparent">
                    View Details
                  </Button>
                </div>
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

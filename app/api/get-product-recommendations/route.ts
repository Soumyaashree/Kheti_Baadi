import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { ai_analysis, plant_type, disease_detected } = await request.json()

    // Verify user authentication
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get all products from database
    const { data: allProducts, error: productsError } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)

    if (productsError) throw productsError

    // Enhanced recommendation algorithm
    const recommendations = generateSmartRecommendations(allProducts || [], ai_analysis, plant_type, disease_detected)

    return NextResponse.json({
      success: true,
      recommendations: recommendations.slice(0, 8), // Limit to top 8 recommendations
      total_products: allProducts?.length || 0,
    })
  } catch (error) {
    console.error("Product recommendation error:", error)
    return NextResponse.json(
      { error: "Failed to get recommendations", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}

function generateSmartRecommendations(
  products: any[],
  aiAnalysis: any,
  plantType: string,
  diseaseDetected: string | null,
) {
  const scoredProducts = products.map((product) => {
    let score = 0
    const reasons: string[] = []
    let urgency = "low"

    // Base scoring for product categories
    const category = product.category?.toLowerCase() || ""
    const name = product.name?.toLowerCase() || ""
    const description = product.description?.toLowerCase() || ""

    if (diseaseDetected) {
      // Disease-specific recommendations
      const disease = diseaseDetected.toLowerCase()

      // Fungicides for fungal diseases
      if (disease.includes("blight") || disease.includes("rust") || disease.includes("mildew")) {
        if (category.includes("fungicide") || name.includes("fungicide") || name.includes("copper")) {
          score += 100
          urgency = "high"
          reasons.push("Highly effective against fungal diseases")
        }
      }

      // Pesticides for pest-related issues
      if (disease.includes("aphid") || disease.includes("pest") || disease.includes("insect")) {
        if (category.includes("pesticide") || category.includes("insecticide") || name.includes("pest")) {
          score += 100
          urgency = "high"
          reasons.push("Targets pest infestations")
        }
      }

      // Bacterial treatments
      if (disease.includes("bacterial") || disease.includes("bacteria")) {
        if (name.includes("antibiotic") || name.includes("bacterial") || name.includes("copper")) {
          score += 100
          urgency = "high"
          reasons.push("Effective against bacterial infections")
        }
      }

      // Tools for disease management
      if (category.includes("tool") || name.includes("pruning") || name.includes("shears")) {
        score += 60
        reasons.push("Essential for removing infected plant parts")
      }

      // Organic/natural treatments
      if (name.includes("organic") || name.includes("natural") || name.includes("bio")) {
        score += 40
        reasons.push("Eco-friendly treatment option")
      }
    } else {
      // Preventive care recommendations for healthy plants
      if (category.includes("fertilizer") || name.includes("fertilizer") || name.includes("nutrient")) {
        score += 80
        reasons.push("Promotes healthy plant growth")
      }

      if (name.includes("preventive") || name.includes("prevention") || description.includes("prevent")) {
        score += 70
        reasons.push("Prevents future disease outbreaks")
      }

      if (category.includes("soil") || name.includes("compost") || name.includes("mulch")) {
        score += 60
        reasons.push("Improves soil health and plant immunity")
      }
    }

    // Plant-specific scoring
    const plant = plantType.toLowerCase()
    if (name.includes(plant) || description.includes(plant) || product.suitable_for?.includes(plant)) {
      score += 50
      reasons.push(`Specifically designed for ${plantType}`)
    }

    // AI analysis-based scoring
    if (aiAnalysis) {
      // Severity-based recommendations
      if (aiAnalysis.severity === "High" && (category.includes("treatment") || name.includes("intensive"))) {
        score += 80
        urgency = "high"
        reasons.push("Intensive treatment for severe conditions")
      }

      // Recommended products from AI analysis
      if (aiAnalysis.recommended_products) {
        aiAnalysis.recommended_products.forEach((aiProduct: any) => {
          const aiType = aiProduct.type?.toLowerCase() || ""
          const aiName = aiProduct.name?.toLowerCase() || ""

          if (category.includes(aiType) || name.includes(aiName)) {
            score += 90
            urgency = "high"
            reasons.push("AI-recommended treatment")
          }
        })
      }

      // Symptom-based recommendations
      if (aiAnalysis.symptoms_identified) {
        aiAnalysis.symptoms_identified.forEach((symptom: string) => {
          const symptomLower = symptom.toLowerCase()
          if (description.includes(symptomLower) || name.includes(symptomLower)) {
            score += 30
            reasons.push(`Addresses ${symptom.toLowerCase()}`)
          }
        })
      }
    }

    // Price and rating factors
    if (product.rating && product.rating >= 4.5) {
      score += 20
      reasons.push("Highly rated by farmers")
    }

    // Stock availability
    if (product.stock_quantity && product.stock_quantity > 0) {
      score += 10
    } else {
      score -= 50 // Heavily penalize out-of-stock items
    }

    return {
      ...product,
      recommendation_score: score,
      recommendation_reasons: reasons,
      urgency,
      is_recommended: score >= 50,
    }
  })

  // Sort by recommendation score (highest first)
  return scoredProducts
    .filter((product) => product.recommendation_score > 0)
    .sort((a, b) => b.recommendation_score - a.recommendation_score)
}

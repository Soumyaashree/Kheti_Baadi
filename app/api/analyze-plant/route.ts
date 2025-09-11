import { type NextRequest, NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "")

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("image") as File
    const plantType = formData.get("plantType") as string
    const symptoms = formData.get("symptoms") as string

    if (!file) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 })
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: "Gemini API key not configured" }, { status: 500 })
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64Image = buffer.toString("base64")

    // Get the generative model
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

    // Create the prompt for plant disease detection
    const prompt = `
    You are an expert agricultural AI assistant specializing in plant disease detection and crop health analysis.

    Analyze this image of a ${plantType} plant and provide a comprehensive assessment.
    ${symptoms ? `The farmer has observed these symptoms: ${symptoms}` : ""}

    Please provide your analysis in the following JSON format:
    {
      "plant_identified": "confirmed plant name",
      "disease_detected": "specific disease name or 'Healthy' if no disease found",
      "confidence_score": 0.85,
      "severity": "Low/Medium/High",
      "description": "detailed description of the condition",
      "symptoms_identified": ["list", "of", "visible", "symptoms"],
      "causes": ["possible", "causes", "of", "the", "condition"],
      "treatment_steps": [
        "immediate action step 1",
        "follow-up step 2",
        "prevention step 3"
      ],
      "prevention_tips": [
        "prevention tip 1",
        "prevention tip 2"
      ],
      "recommended_products": [
        {
          "type": "fungicide/pesticide/fertilizer",
          "name": "product category",
          "application": "how to apply"
        }
      ],
      "timeline": "expected recovery time",
      "follow_up": "when to check again"
    }

    Be specific, accurate, and provide actionable advice for farmers.
    `

    // Generate content with image
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Image,
          mimeType: file.type,
        },
      },
    ])

    const response = await result.response
    const text = response.text()

    // Try to parse JSON from the response
    let analysisResult
    try {
      // Extract JSON from the response (Gemini might wrap it in markdown)
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        analysisResult = JSON.parse(jsonMatch[0])
      } else {
        throw new Error("No JSON found in response")
      }
    } catch (parseError) {
      // Fallback: create structured response from text
      analysisResult = {
        plant_identified: plantType,
        disease_detected: "Analysis Complete",
        confidence_score: 0.75,
        severity: "Medium",
        description: text,
        symptoms_identified: symptoms ? symptoms.split(",").map((s) => s.trim()) : [],
        causes: ["Environmental factors", "Pathogen infection"],
        treatment_steps: ["Monitor plant closely", "Apply appropriate treatment", "Improve growing conditions"],
        prevention_tips: ["Maintain proper spacing", "Ensure good drainage"],
        recommended_products: [
          {
            type: "general",
            name: "Organic treatment",
            application: "Follow package instructions",
          },
        ],
        timeline: "1-2 weeks",
        follow_up: "Check in 7 days",
      }
    }

    return NextResponse.json({
      success: true,
      analysis: analysisResult,
      raw_response: text,
    })
  } catch (error) {
    console.error("Gemini AI Error:", error)
    return NextResponse.json(
      { error: "Failed to analyze image", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}

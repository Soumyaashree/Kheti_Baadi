"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Upload, X, Loader2, CheckCircle, Camera, Brain, LogIn } from "lucide-react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"

interface PlantUploadFormProps {
  userId?: string // Made userId optional for guest users
}

export default function PlantUploadForm({ userId }: PlantUploadFormProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [plantType, setPlantType] = useState("")
  const [customPlantType, setCustomPlantType] = useState("")
  const [symptoms, setSymptoms] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [analysisProgress, setAnalysisProgress] = useState("")
  const [analysisResult, setAnalysisResult] = useState<any>(null) // Store result for guest users
  const router = useRouter()

  const plantTypes = [
    "Tomato",
    "Potato",
    "Corn",
    "Wheat",
    "Rice",
    "Soybean",
    "Cotton",
    "Apple",
    "Grape",
    "Citrus",
    "Pepper",
    "Cucumber",
    "Lettuce",
    "Cabbage",
    "Carrot",
    "Other",
  ]

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        setError("Please select an image file")
        return
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError("Image size must be less than 10MB")
        return
      }

      setSelectedFile(file)
      setError(null)

      // Create preview URL
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    }
  }

  const removeFile = () => {
    setSelectedFile(null)
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedFile) {
      setError("Please select an image to upload")
      return
    }

    setIsUploading(true)
    setError(null)
    setAnalysisProgress("Uploading image...")

    try {
      setAnalysisProgress("Analyzing with AI...")
      const formData = new FormData()
      formData.append("image", selectedFile)
      formData.append("plantType", plantType === "Other" ? customPlantType : plantType)
      formData.append("symptoms", symptoms)

      const aiResponse = await fetch("/api/analyze-plant", {
        method: "POST",
        body: formData,
      })

      if (!aiResponse.ok) {
        const errorData = await aiResponse.json()
        throw new Error(errorData.error || "AI analysis failed")
      }

      const aiResult = await aiResponse.json()

      if (!aiResult.success) {
        throw new Error(aiResult.error || "AI analysis failed")
      }

      const finalPlantType = plantType === "Other" ? customPlantType : plantType
      const analysis = aiResult.analysis

      if (userId) {
        const supabase = createClient()

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser()

        if (userError || !user) {
          throw new Error("Please sign in to save your scan results")
        }

        setAnalysisProgress("Uploading to secure storage...")
        const fileExt = selectedFile.name.split(".").pop()
        const fileName = `${user.id}/${Date.now()}.${fileExt}` // Added user folder structure

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("plant-images")
          .upload(fileName, selectedFile)

        if (uploadError) {
          console.error("Storage upload error:", uploadError)
          throw new Error(`Failed to upload image: ${uploadError.message}`)
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("plant-images").getPublicUrl(fileName)

        setAnalysisProgress("Saving results...")

        const insertData = {
          user_id: user.id,
          image_url: publicUrl,
          plant_type: finalPlantType,
          disease_detected: analysis.disease_detected || "Unknown",
          confidence_score: Number(analysis.confidence_score) || 0,
          recommendations: Array.isArray(analysis.treatment_steps)
            ? analysis.treatment_steps.join("\n")
            : analysis.description || "No recommendations available",
          symptoms_observed: symptoms || "",
          ai_analysis: analysis,
          severity: analysis.severity || "Unknown",
          causes: Array.isArray(analysis.causes) ? analysis.causes.join(", ") : analysis.causes || "Unknown",
          prevention_tips: Array.isArray(analysis.prevention_tips)
            ? analysis.prevention_tips.join("\n")
            : "No prevention tips available",
          timeline: analysis.timeline || "Unknown",
          follow_up_date: analysis.follow_up || "Check in 1 week",
        }

        const { data, error: dbError } = await supabase.from("plant_scans").insert(insertData).select().single()

        if (dbError) {
          console.error("Database insertion error:", dbError)
          throw new Error(`Failed to save scan results: ${dbError.message}`)
        }

        setUploadSuccess(true)

        setTimeout(() => {
          router.push(`/results/${data.id}`)
        }, 2000)
      } else {
        setAnalysisResult({
          plant_type: finalPlantType,
          analysis: analysis,
          symptoms: symptoms,
        })
        setUploadSuccess(true)
      }
    } catch (error) {
      console.error("Upload error:", error)
      setError(error instanceof Error ? error.message : "Failed to process image")
    } finally {
      setIsUploading(false)
      setAnalysisProgress("")
    }
  }

  if (uploadSuccess) {
    return (
      <Card className="max-w-2xl mx-auto border-emerald-200 bg-white/60 backdrop-blur-sm">
        <CardHeader>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle className="h-8 w-8 text-emerald-600" />
          </div>
          <CardTitle className="text-2xl text-emerald-900">AI Analysis Complete!</CardTitle>
          <CardDescription className="text-emerald-700">
            Your plant has been analyzed by our advanced AI system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {userId ? (
            <p className="text-sm text-emerald-700 mb-4 text-center">
              Redirecting you to view the detailed results and recommendations...
            </p>
          ) : (
            <div className="space-y-4">
              {/* Guest Analysis Results */}
              {analysisResult && (
                <div className="space-y-4">
                  <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-200">
                    <h3 className="font-semibold text-emerald-900 mb-2">Analysis Results</h3>
                    <p className="text-sm text-emerald-800 mb-2">
                      <strong>Plant:</strong> {analysisResult.plant_type}
                    </p>
                    <p className="text-sm text-emerald-800 mb-2">
                      <strong>Disease Detected:</strong>{" "}
                      {analysisResult.analysis.disease_detected || "No disease detected"}
                    </p>
                    <p className="text-sm text-emerald-800 mb-2">
                      <strong>Confidence:</strong> {((analysisResult.analysis.confidence_score || 0) * 100).toFixed(1)}%
                    </p>
                    {analysisResult.analysis.description && (
                      <p className="text-sm text-emerald-800">
                        <strong>Description:</strong> {analysisResult.analysis.description}
                      </p>
                    )}
                  </div>

                  <Card className="border-emerald-200 bg-emerald-50/50">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-center gap-3 text-emerald-700">
                        <LogIn className="h-5 w-5" />
                        <p className="text-sm text-center">
                          <Link href="/auth/login" className="font-medium underline hover:text-emerald-800">
                            Sign in
                          </Link>{" "}
                          to save your scan history and get detailed treatment recommendations
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              <div className="flex gap-2 justify-center">
                <Button
                  onClick={() => {
                    setUploadSuccess(false)
                    setAnalysisResult(null)
                    removeFile()
                    setPlantType("")
                    setSymptoms("")
                  }}
                  variant="outline"
                  className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                >
                  Scan Another Plant
                </Button>
                <Link href="/auth/login">
                  <Button className="bg-emerald-600 hover:bg-emerald-700">Sign In for Full Features</Button>
                </Link>
              </div>
            </div>
          )}

          {userId && (
            <div className="flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="max-w-2xl mx-auto border-emerald-200 bg-white/60 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-emerald-900">
          <Brain className="h-6 w-6 text-emerald-600" />
          AI Plant Disease Detection
        </CardTitle>
        <CardDescription className="text-emerald-700">
          Upload a clear photo of your plant for instant AI-powered disease analysis
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* File Upload */}
          <div className="space-y-2">
            <Label htmlFor="plant-image" className="text-emerald-900">
              Plant Image *
            </Label>
            {!selectedFile ? (
              <div className="border-2 border-dashed border-emerald-200 rounded-lg p-8 text-center hover:border-emerald-400 transition-colors bg-emerald-50/30">
                <input
                  id="plant-image"
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  capture="environment" // Prefer rear camera on mobile
                />
                <label htmlFor="plant-image" className="cursor-pointer">
                  <div className="flex flex-col items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Camera className="h-8 w-8 text-emerald-600" />
                      <Upload className="h-8 w-8 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-lg font-medium text-emerald-900">Take Photo or Upload Image</p>
                      <p className="text-sm text-emerald-700 mt-1">Click to take a photo or select from your device</p>
                      <p className="text-xs text-emerald-600 mt-2">Supports JPG, PNG, WebP (max 10MB)</p>
                    </div>
                  </div>
                </label>
              </div>
            ) : (
              <div className="relative">
                <div className="relative aspect-video rounded-lg overflow-hidden bg-emerald-50">
                  <Image
                    src={previewUrl! || "/placeholder.svg"}
                    alt="Plant preview"
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={removeFile}
                >
                  <X className="h-4 w-4" />
                </Button>
                <div className="mt-2 text-sm text-emerald-700">
                  {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(1)} MB)
                </div>
              </div>
            )}
          </div>

          {/* Plant Type */}
          <div className="space-y-2">
            <Label htmlFor="plant-type" className="text-emerald-900">
              Plant Type *
            </Label>
            <Select value={plantType} onValueChange={setPlantType}>
              <SelectTrigger className="border-emerald-200 focus:border-emerald-400">
                <SelectValue placeholder="Select the type of plant" />
              </SelectTrigger>
              <SelectContent>
                {plantTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Custom Plant Type */}
          {plantType === "Other" && (
            <div className="space-y-2">
              <Label htmlFor="custom-plant-type" className="text-emerald-900">
                Specify Plant Type *
              </Label>
              <Input
                id="custom-plant-type"
                value={customPlantType}
                onChange={(e) => setCustomPlantType(e.target.value)}
                placeholder="Enter the plant type"
                required
                className="border-emerald-200 focus:border-emerald-400"
              />
            </div>
          )}

          {/* Symptoms */}
          <div className="space-y-2">
            <Label htmlFor="symptoms" className="text-emerald-900">
              Observed Symptoms (Optional)
            </Label>
            <Textarea
              id="symptoms"
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Describe any symptoms you've noticed (e.g., yellow spots, wilting, brown edges...)"
              rows={3}
              className="border-emerald-200 focus:border-emerald-400"
            />
          </div>

          {/* Analysis Progress */}
          {isUploading && analysisProgress && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
              <div className="flex items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
                <div>
                  <p className="font-medium text-emerald-900">AI Analysis in Progress</p>
                  <p className="text-sm text-emerald-700">{analysisProgress}</p>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && <div className="p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-md">{error}</div>}

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700"
            disabled={!selectedFile || !plantType || (plantType === "Other" && !customPlantType) || isUploading}
          >
            {isUploading ? (
              <>
                <Brain className="h-4 w-4 mr-2 animate-pulse" />
                AI Analyzing...
              </>
            ) : (
              <>
                <Brain className="h-4 w-4 mr-2" />
                Analyze with AI
              </>
            )}
          </Button>
        </form>

        {/* AI Info */}
        <div className="mt-6 p-4 bg-emerald-50/50 rounded-lg border border-emerald-200">
          <h4 className="font-medium text-sm mb-2 flex items-center gap-2 text-emerald-900">
            <Brain className="h-4 w-4 text-emerald-600" />
            Powered by Advanced AI
          </h4>
          <p className="text-xs text-emerald-700">
            Our AI system analyzes your plant images using Google's Gemini AI to provide accurate disease detection,
            treatment recommendations, and prevention strategies tailored to your specific crop.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

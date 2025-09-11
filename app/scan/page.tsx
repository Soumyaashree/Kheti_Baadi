"use client"

import PlantUploadForm from "@/components/plant-upload-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Leaf, ArrowLeft, Camera, Upload, Zap, LogIn } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

export default function ScanPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    const checkUser = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()
        setUser(user)
      } catch (error) {
        // Silently handle auth errors for guest access
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    checkUser()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-emerald-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="hover:bg-emerald-100">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Dashboard
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                <Leaf className="h-6 w-6 text-emerald-600" />
                <h1 className="text-xl font-bold text-emerald-900">Plant Disease Scanner</h1>
              </div>
            </div>
            {!user && (
              <Link href="/auth/login">
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  <LogIn className="h-4 w-4 mr-2" />
                  Sign In for Full Features
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Instructions */}
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold text-emerald-900 mb-4">Scan Your Plant for Diseases</h2>
            <p className="text-lg text-emerald-700 mb-6 text-pretty">
              Upload a clear photo of your plant to get instant AI-powered disease detection and treatment
              recommendations
            </p>

            {/* Authentication Notice */}
            {!user && (
              <Card className="mb-6 border-emerald-200 bg-emerald-50/50">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-center gap-3 text-emerald-700">
                    <LogIn className="h-5 w-5" />
                    <p className="text-sm">
                      <Link href="/auth/login" className="font-medium underline hover:text-emerald-800">
                        Sign in
                      </Link>{" "}
                      to save scan history and get personalized recommendations
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* How it works */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <Card className="text-center border-emerald-200 bg-white/60 backdrop-blur-sm">
                <CardHeader>
                  <Camera className="h-12 w-12 text-emerald-600 mx-auto mb-2" />
                  <CardTitle className="text-lg text-emerald-900">1. Take Photo</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-emerald-700">
                    Capture a clear, well-lit photo of the affected plant parts (leaves, stems, fruits)
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="text-center border-emerald-200 bg-white/60 backdrop-blur-sm">
                <CardHeader>
                  <Upload className="h-12 w-12 text-emerald-600 mx-auto mb-2" />
                  <CardTitle className="text-lg text-emerald-900">2. Upload & Analyze</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-emerald-700">
                    Our AI analyzes your photo using advanced plant pathology models trained on thousands of images
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="text-center border-emerald-200 bg-white/60 backdrop-blur-sm">
                <CardHeader>
                  <Zap className="h-12 w-12 text-emerald-600 mx-auto mb-2" />
                  <CardTitle className="text-lg text-emerald-900">3. Get Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-emerald-700">
                    Receive instant disease identification, confidence scores, and personalized treatment
                    recommendations
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Upload Form */}
          <PlantUploadForm userId={user?.id} />

          {/* Tips */}
          <Card className="mt-8 border-emerald-200 bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-emerald-900">
                <Camera className="h-5 w-5 text-emerald-600" />
                Photography Tips for Best Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <h4 className="font-medium text-emerald-900 mb-2">✓ Do:</h4>
                  <ul className="space-y-1 text-emerald-700">
                    <li>• Take photos in natural daylight</li>
                    <li>• Focus on affected areas (spots, discoloration)</li>
                    <li>• Include healthy parts for comparison</li>
                    <li>• Hold camera steady and close (6-12 inches)</li>
                    <li>• Capture multiple angles if needed</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-emerald-900 mb-2">✗ Avoid:</h4>
                  <ul className="space-y-1 text-emerald-700">
                    <li>• Blurry or out-of-focus images</li>
                    <li>• Photos in low light or shadows</li>
                    <li>• Images with fingers blocking the view</li>
                    <li>• Too much background clutter</li>
                    <li>• Extreme close-ups that lose context</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

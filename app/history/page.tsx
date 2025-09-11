"use client"

import { useAuth } from "@/components/auth-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Leaf, ArrowLeft, Calendar, Camera, AlertTriangle, CheckCircle, LogIn } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"

export default function HistoryPage() {
  const { user, loading } = useAuth()
  const [scans, setScans] = useState<any[]>([])
  const [scansLoading, setScansLoading] = useState(true)
  const [scansError, setScansError] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      fetchScans()
    } else {
      setScansLoading(false)
    }
  }, [user])

  const fetchScans = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("plant_scans")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })

      if (error) throw error
      setScans(data || [])
    } catch (error) {
      console.error("Error fetching scans:", error)
      setScansError("Failed to load scan history")
    } finally {
      setScansLoading(false)
    }
  }

  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return "text-green-600"
    if (score >= 0.6) return "text-yellow-600"
    return "text-red-600"
  }

  const getConfidenceBadge = (score: number) => {
    if (score >= 0.8) return { variant: "default" as const, label: "High Confidence" }
    if (score >= 0.6) return { variant: "secondary" as const, label: "Medium Confidence" }
    return { variant: "destructive" as const, label: "Low Confidence" }
  }

  if (loading || scansLoading) {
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
                <h1 className="text-xl font-bold text-emerald-900">Scan History</h1>
              </div>
            </div>
            <Link href="/scan">
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                <Camera className="h-4 w-4 mr-2" />
                New Scan
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-emerald-900 mb-2">Your Plant Scans</h2>
            <p className="text-emerald-700">
              View your previous plant disease scans, results, and treatment recommendations
            </p>
          </div>

          {!user ? (
            <Card className="text-center py-12 border-emerald-200 bg-white/60 backdrop-blur-sm">
              <CardContent>
                <LogIn className="h-16 w-16 text-emerald-600 mx-auto mb-4" />
                <CardTitle className="mb-2 text-emerald-900">Sign In Required</CardTitle>
                <CardDescription className="mb-6 text-emerald-700">
                  Sign in to view your scan history and access personalized plant care recommendations.
                </CardDescription>
                <div className="flex gap-3 justify-center">
                  <Link href="/auth/login">
                    <Button className="bg-emerald-600 hover:bg-emerald-700">
                      <LogIn className="h-4 w-4 mr-2" />
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/scan">
                    <Button
                      variant="outline"
                      className="border-emerald-200 text-emerald-700 hover:bg-emerald-50 bg-transparent"
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      Try Scanning (Guest)
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              {scansError && (
                <Card className="mb-6 border-red-200 bg-red-50">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 text-red-700">
                      <AlertTriangle className="h-5 w-5" />
                      <p>Error loading scan history. Please try again.</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {!scans || scans.length === 0 ? (
                <Card className="text-center py-12 border-emerald-200 bg-white/60 backdrop-blur-sm">
                  <CardContent>
                    <Camera className="h-16 w-16 text-emerald-600 mx-auto mb-4" />
                    <CardTitle className="mb-2 text-emerald-900">No Scans Yet</CardTitle>
                    <CardDescription className="mb-6 text-emerald-700">
                      You haven't performed any plant disease scans yet. Start by uploading a photo of your plant.
                    </CardDescription>
                    <Link href="/scan">
                      <Button className="bg-emerald-600 hover:bg-emerald-700">
                        <Camera className="h-4 w-4 mr-2" />
                        Take Your First Scan
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-6">
                  {scans.map((scan) => {
                    const confidenceBadge = getConfidenceBadge(scan.confidence_score || 0)
                    return (
                      <Card key={scan.id} className="overflow-hidden border-emerald-200 bg-white/60 backdrop-blur-sm">
                        <div className="md:flex">
                          {/* Image */}
                          <div className="md:w-1/3">
                            <div className="aspect-video md:aspect-square relative bg-emerald-50">
                              <Image
                                src={scan.image_url || "/placeholder.svg?height=300&width=300"}
                                alt={`${scan.plant_type} scan`}
                                fill
                                className="object-cover"
                                sizes="(max-width: 768px) 100vw, 33vw"
                              />
                            </div>
                          </div>

                          {/* Content */}
                          <div className="md:w-2/3 p-6">
                            <div className="flex items-start justify-between mb-4">
                              <div>
                                <h3 className="text-xl font-semibold text-emerald-900 mb-1">{scan.plant_type}</h3>
                                <div className="flex items-center gap-2 text-sm text-emerald-700">
                                  <Calendar className="h-4 w-4" />
                                  {new Date(scan.created_at).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </div>
                              </div>
                              <Badge variant={confidenceBadge.variant}>{confidenceBadge.label}</Badge>
                            </div>

                            {/* Disease Detection */}
                            <div className="mb-4">
                              <div className="flex items-center gap-2 mb-2">
                                {scan.disease_detected ? (
                                  <AlertTriangle className="h-5 w-5 text-yellow-600" />
                                ) : (
                                  <CheckCircle className="h-5 w-5 text-green-600" />
                                )}
                                <h4 className="font-medium text-emerald-900">
                                  {scan.disease_detected || "No Disease Detected"}
                                </h4>
                              </div>
                              {scan.confidence_score && (
                                <p className="text-sm text-emerald-700">
                                  Confidence:{" "}
                                  <span className={getConfidenceColor(scan.confidence_score)}>
                                    {(scan.confidence_score * 100).toFixed(1)}%
                                  </span>
                                </p>
                              )}
                            </div>

                            {/* Recommendations */}
                            {scan.recommendations && (
                              <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-200">
                                <h4 className="font-medium text-emerald-900 mb-2 flex items-center gap-2">
                                  <Leaf className="h-4 w-4 text-emerald-600" />
                                  Treatment Recommendations
                                </h4>
                                <p className="text-sm text-emerald-800">{scan.recommendations}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </Card>
                    )
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}

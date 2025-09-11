import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  Leaf,
  ArrowLeft,
  Calendar,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Lightbulb,
  ShoppingCart,
  Share2,
  Download,
  Clock,
  Target,
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import ResultsChart from "@/components/results-chart"
import TreatmentPlan from "@/components/treatment-plan"
import EnhancedProductRecommendations from "@/components/enhanced-product-recommendations"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function ResultsPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get scan details
  const { data: scan, error: scanError } = await supabase
    .from("plant_scans")
    .select("*")
    .eq("id", id)
    .eq("user_id", data.user.id)
    .single()

  if (scanError || !scan) {
    notFound()
  }

  const confidenceScore = scan.confidence_score || 0
  const confidencePercentage = Math.round(confidenceScore * 100)

  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return "text-green-600"
    if (score >= 0.6) return "text-yellow-600"
    return "text-red-600"
  }

  const getConfidenceBadge = (score: number) => {
    if (score >= 0.8)
      return { variant: "default" as const, label: "High Confidence", color: "bg-green-100 text-green-800" }
    if (score >= 0.6)
      return { variant: "secondary" as const, label: "Medium Confidence", color: "bg-yellow-100 text-yellow-800" }
    return { variant: "destructive" as const, label: "Low Confidence", color: "bg-red-100 text-red-800" }
  }

  const confidenceBadge = getConfidenceBadge(confidenceScore)

  // Mock additional data for comprehensive results
  const mockAnalysis = {
    severity: scan.severity || (scan.disease_detected ? "Moderate" : "None"),
    affectedArea: scan.disease_detected ? "25-40%" : "0%",
    spreadRisk: scan.disease_detected ? "Medium" : "Low",
    treatmentUrgency: scan.disease_detected ? "Within 3-5 days" : "Preventive care",
    similarCases: Math.floor(Math.random() * 1000) + 500,
    successRate: scan.disease_detected ? "92%" : "N/A",
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/history">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to History
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                <Leaf className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold text-foreground">Scan Results</h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Scan Overview */}
          <div className="grid lg:grid-cols-3 gap-8 mb-8">
            {/* Image and Basic Info */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{scan.plant_type}</CardTitle>
                    <Badge className={confidenceBadge.color}>{confidenceBadge.label}</Badge>
                  </div>
                  <CardDescription className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    {new Date(scan.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="aspect-square relative bg-muted rounded-lg overflow-hidden mb-4">
                    <Image
                      src={scan.image_url || "/placeholder.svg?height=400&width=400"}
                      alt={`${scan.plant_type} scan`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>

                  {/* Confidence Score */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">AI Confidence</span>
                      <span className={`text-sm font-bold ${getConfidenceColor(confidenceScore)}`}>
                        {confidencePercentage}%
                      </span>
                    </div>
                    <Progress value={confidencePercentage} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      Based on analysis of {mockAnalysis.similarCases.toLocaleString()} similar cases
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Analysis Results */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {scan.disease_detected ? (
                      <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    ) : (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    )}
                    Disease Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold text-lg mb-2">{scan.disease_detected || "No Disease Detected"}</h3>
                      {scan.disease_detected && (
                        <p className="text-muted-foreground mb-4">
                          Early Blight is a common fungal disease affecting tomato plants, characterized by dark spots
                          with concentric rings on leaves.
                        </p>
                      )}

                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm">Severity Level:</span>
                          <Badge variant={scan.disease_detected ? "destructive" : "default"}>
                            {mockAnalysis.severity}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Affected Area:</span>
                          <span className="text-sm font-medium">{mockAnalysis.affectedArea}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Spread Risk:</span>
                          <Badge
                            variant={
                              mockAnalysis.spreadRisk === "High"
                                ? "destructive"
                                : mockAnalysis.spreadRisk === "Medium"
                                  ? "secondary"
                                  : "default"
                            }
                          >
                            {mockAnalysis.spreadRisk}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Treatment Urgency:</span>
                          <span className="text-sm font-medium flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {mockAnalysis.treatmentUrgency}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <ResultsChart confidence={confidenceScore} diseaseDetected={!!scan.disease_detected} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Treatment Plan */}
          {scan.disease_detected && (
            <div className="mb-8">
              <TreatmentPlan
                disease={scan.disease_detected}
                recommendations={scan.recommendations || ""}
                plantType={scan.plant_type}
                severity={mockAnalysis.severity}
              />
            </div>
          )}

          {/* Additional Insights */}
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            {/* Prevention Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-primary" />
                  Prevention Tips
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-start gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <span>Ensure proper spacing between plants for good air circulation</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <span>Water at soil level to avoid wetting leaves</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <span>Remove plant debris and fallen leaves regularly</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <span>Apply preventive fungicide treatments during humid conditions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <span>Choose disease-resistant varieties when replanting</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Success Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Treatment Success Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-4">
                  <div className="text-3xl font-bold text-primary mb-1">{mockAnalysis.successRate}</div>
                  <p className="text-sm text-muted-foreground">Success rate for similar cases when treated promptly</p>
                </div>
                <Separator className="my-4" />
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span>Early intervention (0-3 days):</span>
                    <span className="font-medium text-green-600">95% success</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Moderate delay (4-7 days):</span>
                    <span className="font-medium text-yellow-600">78% success</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Late treatment (8+ days):</span>
                    <span className="font-medium text-red-600">45% success</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Product Recommendations */}
          <EnhancedProductRecommendations
            scanId={scan.id}
            disease={scan.disease_detected}
            plantType={scan.plant_type}
            aiAnalysis={scan.ai_analysis}
          />

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Link href="/scan">
              <Button size="lg">
                <Target className="h-4 w-4 mr-2" />
                Scan Another Plant
              </Button>
            </Link>
            <Link href="/store">
              <Button variant="outline" size="lg" className="bg-transparent">
                <ShoppingCart className="h-4 w-4 mr-2" />
                Shop Treatments
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}

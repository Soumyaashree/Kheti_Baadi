"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity } from "lucide-react"

interface ResultsChartProps {
  confidence: number
  diseaseDetected: boolean
}

export default function ResultsChart({ confidence, diseaseDetected }: ResultsChartProps) {
  const confidencePercentage = Math.round(confidence * 100)

  // Mock data for visualization
  const analysisMetrics = [
    { label: "Leaf Health", value: diseaseDetected ? 45 : 92, color: diseaseDetected ? "bg-red-500" : "bg-green-500" },
    {
      label: "Color Analysis",
      value: diseaseDetected ? 38 : 88,
      color: diseaseDetected ? "bg-red-500" : "bg-green-500",
    },
    {
      label: "Pattern Recognition",
      value: confidencePercentage,
      color: confidence >= 0.8 ? "bg-green-500" : confidence >= 0.6 ? "bg-yellow-500" : "bg-red-500",
    },
    {
      label: "Texture Analysis",
      value: diseaseDetected ? 52 : 85,
      color: diseaseDetected ? "bg-yellow-500" : "bg-green-500",
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className="h-4 w-4 text-primary" />
          Analysis Breakdown
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {analysisMetrics.map((metric, index) => (
            <div key={index} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{metric.label}</span>
                <span className="font-medium">{metric.value}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-500 ${metric.color}`}
                  style={{ width: `${metric.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-3 bg-muted/50 rounded-lg">
          <p className="text-xs text-muted-foreground">
            AI analysis combines multiple computer vision techniques to provide accurate disease detection and
            confidence scoring.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

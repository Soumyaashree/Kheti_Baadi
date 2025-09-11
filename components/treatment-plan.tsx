"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Calendar, Clock, Droplets, Scissors, Shield, AlertCircle, CheckCircle2 } from "lucide-react"

interface TreatmentPlanProps {
  disease: string
  recommendations: string
  plantType: string
  severity: string
}

export default function TreatmentPlan({ disease, recommendations, plantType, severity }: TreatmentPlanProps) {
  // Mock treatment steps based on the disease
  const treatmentSteps = [
    {
      step: 1,
      title: "Immediate Action",
      icon: <AlertCircle className="h-5 w-5 text-red-500" />,
      timeframe: "Today",
      actions: [
        "Remove all affected leaves and dispose of them away from the garden",
        "Isolate the plant if possible to prevent spread to healthy plants",
        "Clean pruning tools with rubbing alcohol between cuts",
      ],
    },
    {
      step: 2,
      title: "Treatment Application",
      icon: <Droplets className="h-5 w-5 text-blue-500" />,
      timeframe: "Days 1-3",
      actions: [
        "Apply copper-based fungicide to all plant surfaces",
        "Ensure thorough coverage including undersides of leaves",
        "Treat in early morning or evening to avoid leaf burn",
      ],
    },
    {
      step: 3,
      title: "Environmental Management",
      icon: <Shield className="h-5 w-5 text-green-500" />,
      timeframe: "Ongoing",
      actions: [
        "Improve air circulation around plants",
        "Water at soil level to keep leaves dry",
        "Apply mulch to prevent soil splash onto leaves",
      ],
    },
    {
      step: 4,
      title: "Follow-up Treatment",
      icon: <Calendar className="h-5 w-5 text-purple-500" />,
      timeframe: "Weekly",
      actions: [
        "Reapply fungicide every 7-10 days",
        "Monitor for new symptoms daily",
        "Continue treatment for 2-3 weeks after symptoms disappear",
      ],
    },
  ]

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Treatment Plan for {disease}
          </CardTitle>
          <Badge variant={severity === "High" ? "destructive" : severity === "Moderate" ? "secondary" : "default"}>
            {severity} Severity
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Quick Summary */}
        <div className="bg-muted/50 rounded-lg p-4 mb-6">
          <h3 className="font-medium mb-2">Treatment Summary</h3>
          <p className="text-sm text-muted-foreground">{recommendations}</p>
        </div>

        {/* Treatment Timeline */}
        <div className="space-y-6">
          {treatmentSteps.map((step, index) => (
            <div key={step.step} className="relative">
              {/* Timeline connector */}
              {index < treatmentSteps.length - 1 && <div className="absolute left-6 top-12 w-0.5 h-16 bg-border" />}

              <div className="flex gap-4">
                {/* Step icon */}
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-background border-2 border-border flex items-center justify-center">
                  {step.icon}
                </div>

                {/* Step content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-foreground">{step.title}</h3>
                    <Badge variant="outline" className="text-xs">
                      <Clock className="h-3 w-3 mr-1" />
                      {step.timeframe}
                    </Badge>
                  </div>

                  <ul className="space-y-2">
                    {step.actions.map((action, actionIndex) => (
                      <li key={actionIndex} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>

        <Separator className="my-6" />

        {/* Additional Notes */}
        <div className="space-y-4">
          <h3 className="font-medium flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-yellow-500" />
            Important Notes
          </h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-yellow-500 mt-2 flex-shrink-0" />
              <span>Always read and follow fungicide label instructions carefully</span>
            </li>
            <li className="flex items-start gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-yellow-500 mt-2 flex-shrink-0" />
              <span>Wear protective equipment when applying treatments</span>
            </li>
            <li className="flex items-start gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-yellow-500 mt-2 flex-shrink-0" />
              <span>Monitor weather conditions - avoid treatment before rain</span>
            </li>
            <li className="flex items-start gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-yellow-500 mt-2 flex-shrink-0" />
              <span>Keep a treatment log to track progress and applications</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <Button className="flex-1">
            <Calendar className="h-4 w-4 mr-2" />
            Set Treatment Reminders
          </Button>
          <Button variant="outline" className="flex-1 bg-transparent">
            <Scissors className="h-4 w-4 mr-2" />
            Download Treatment Guide
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

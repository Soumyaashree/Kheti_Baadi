"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Leaf, Scan, ShoppingCart, Users } from "lucide-react"
import Link from "next/link"
import { useLanguage } from "@/lib/language-context"

export default function HomePageContent() {
  const { t } = useLanguage()

  return (
    <>
      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-bold text-emerald-900 mb-6 text-balance">{t("heroTitle")}</h2>
          <p className="text-xl text-emerald-700 mb-8 max-w-3xl mx-auto text-pretty">{t("heroDescription")}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/sign-up">
              <Button size="lg" className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white">
                {t("startFreeScan")}
              </Button>
            </Link>
            <Link href="/store">
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto border-emerald-300 text-emerald-700 hover:bg-emerald-100 bg-transparent"
              >
                {t("browseStore")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-emerald-50/50">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-center mb-12 text-emerald-900">{t("featuresTitle")}</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="glass-card border-emerald-200/30 bg-white/60 hover:bg-white/80 transition-all duration-300">
              <CardHeader>
                <Scan className="h-12 w-12 text-emerald-600 mb-4" />
                <CardTitle className="text-emerald-900">{t("aiDetectionTitle")}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-emerald-700">{t("aiDetectionDesc")}</CardDescription>
              </CardContent>
            </Card>

            <Card className="glass-card border-emerald-200/30 bg-white/60 hover:bg-white/80 transition-all duration-300">
              <CardHeader>
                <Leaf className="h-12 w-12 text-emerald-600 mb-4" />
                <CardTitle className="text-emerald-900">{t("treatmentTitle")}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-emerald-700">{t("treatmentDesc")}</CardDescription>
              </CardContent>
            </Card>

            <Card className="glass-card border-emerald-200/30 bg-white/60 hover:bg-white/80 transition-all duration-300">
              <CardHeader>
                <ShoppingCart className="h-12 w-12 text-emerald-600 mb-4" />
                <CardTitle className="text-emerald-900">{t("storeTitle")}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-emerald-700">{t("storeDesc")}</CardDescription>
              </CardContent>
            </Card>

            <Card className="glass-card border-emerald-200/30 bg-white/60 hover:bg-white/80 transition-all duration-300">
              <CardHeader>
                <Users className="h-12 w-12 text-emerald-600 mb-4" />
                <CardTitle className="text-emerald-900">{t("communityTitle")}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-emerald-700">{t("communityDesc")}</CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-emerald-200/30 py-8 px-4 bg-emerald-100/20">
        <div className="container mx-auto text-center">
          <p className="text-emerald-700">
            © 2024 {t("appName")}. {t("footerText")}
          </p>
        </div>
      </footer>
    </>
  )
}

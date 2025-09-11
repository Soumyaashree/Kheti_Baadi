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
          <h2 className="text-4xl md:text-6xl font-bold text-primary mb-6 text-balance">{t("heroTitle")}</h2>
          <p className="text-xl text-primary mb-8 max-w-3xl mx-auto text-pretty">{t("heroDescription")}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/sign-up">
              <Button
                size="lg"
                className="w-full sm:w-auto bg-primary hover:bg-secondary hover:text-secondary-foreground text-primary-foreground"
              >
                {t("startFreeScan")}
              </Button>
            </Link>
            <Link href="/store">
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground bg-transparent"
              >
                {t("browseStore")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-gradient-subtle">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-center mb-12 text-primary">{t("featuresTitle")}</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="glass-card border-2 border-primary hover:glass-strong transition-all duration-300">
              <CardHeader>
                <Scan className="h-12 w-12 text-primary mb-4" />
                <CardTitle className="text-primary">{t("aiDetectionTitle")}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-primary">{t("aiDetectionDesc")}</CardDescription>
              </CardContent>
            </Card>

            <Card className="glass-card border-2 border-primary hover:glass-strong transition-all duration-300">
              <CardHeader>
                <Leaf className="h-12 w-12 text-primary mb-4" />
                <CardTitle className="text-primary">{t("treatmentTitle")}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-primary">{t("treatmentDesc")}</CardDescription>
              </CardContent>
            </Card>

            <Card className="glass-card border-2 border-primary hover:glass-strong transition-all duration-300">
              <CardHeader>
                <ShoppingCart className="h-12 w-12 text-primary mb-4" />
                <CardTitle className="text-primary">{t("storeTitle")}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-primary">{t("storeDesc")}</CardDescription>
              </CardContent>
            </Card>

            <Card className="glass-card border-2 border-primary hover:glass-strong transition-all duration-300">
              <CardHeader>
                <Users className="h-12 w-12 text-primary mb-4" />
                <CardTitle className="text-primary">{t("communityTitle")}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-primary">{t("communityDesc")}</CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t-2 border-primary py-8 px-4 bg-gradient-card">
        <div className="container mx-auto text-center">
          <p className="text-primary">
            © 2024 {t("appName")}. {t("footerText")}
          </p>
        </div>
      </footer>
    </>
  )
}

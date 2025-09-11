import { Button } from "@/components/ui/button"
import { Leaf } from "lucide-react"
import Link from "next/link"
import LanguageSwitcher from "@/components/language-switcher"
import HomePageContent from "@/components/home-page-content"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
      {/* Header */}
      <header className="glass-card border-b border-emerald-200/30 bg-emerald-100/20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Leaf className="h-8 w-8 text-emerald-600" />
              <h1 className="text-2xl font-bold text-emerald-900">Kheti Baadi</h1>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <Link href="/auth/login">
                <Button
                  variant="outline"
                  className="border-emerald-300 text-emerald-700 hover:bg-emerald-100 bg-transparent"
                >
                  Login
                </Button>
              </Link>
              <Link href="/auth/sign-up">
                <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <HomePageContent />
    </div>
  )
}

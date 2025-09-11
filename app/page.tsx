import { Button } from "@/components/ui/button"
import { Leaf } from "lucide-react"
import Link from "next/link"
import LanguageSwitcher from "@/components/language-switcher"
import HomePageContent from "@/components/home-page-content"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="glass-card border-b shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary rounded-lg">
                <Leaf className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-serif font-bold text-foreground">Kheti Baadi</h1>
                <p className="text-xs text-muted-foreground">Agricultural Intelligence Platform</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <Link href="/auth/login">
                <Button variant="outline" className="btn-secondary bg-transparent">
                  Login
                </Button>
              </Link>
              <Link href="/auth/sign-up">
                <Button className="btn-professional">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <HomePageContent />
    </div>
  )
}

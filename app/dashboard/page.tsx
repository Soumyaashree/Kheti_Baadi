"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Leaf,
  Scan,
  ShoppingCart,
  User,
  LogOut,
  UserPlus,
  Camera,
  Brain,
  History,
  TrendingUp,
  Award,
  Shield,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [scanCount, setScanCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function getUser() {
      try {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser()

        if (error || !user) {
          setUser(null)
          setLoading(false)
          return
        }

        setUser(user)

        try {
          const { data: profileData } = await supabase.from("profiles").select("*").eq("id", user.id).single()

          if (profileData) {
            setProfile(profileData)
          }
        } catch (profileErr) {
          // Silently handle profile errors
        }

        try {
          const { count } = await supabase
            .from("plant_scans")
            .select("*", { count: "exact", head: true })
            .eq("user_id", user.id)

          setScanCount(count || 0)
        } catch (scanErr) {
          // Silently handle scan count errors
        }

        setLoading(false)
      } catch (err) {
        setUser(null)
        setLoading(false)
      }
    }

    getUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        setUser(session.user)
        setLoading(false)
      } else if (event === "SIGNED_OUT") {
        setUser(null)
        setProfile(null)
        setScanCount(0)
        setLoading(false)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [supabase])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="glass-card p-8 rounded-xl">
            <Leaf className="h-16 w-16 text-primary mx-auto mb-6 animate-bounce-subtle" />
            <h2 className="text-xl font-serif font-bold text-foreground mb-2">Loading Dashboard</h2>
            <p className="text-muted-foreground">Preparing your agricultural workspace...</p>
          </div>
        </div>
      </div>
    )
  }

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
              {user ? (
                <>
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-medium text-foreground">{profile?.full_name || "Farmer"}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                  <Button onClick={handleSignOut} variant="outline" size="sm" className="btn-secondary bg-transparent">
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <span className="text-sm text-muted-foreground hidden sm:inline">Guest Mode</span>
                  <Link href="/auth/login">
                    <Button size="sm" className="btn-professional">
                      <UserPlus className="h-4 w-4 mr-2" />
                      Sign In
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="mb-12 text-center animate-fade-in">
          <h2 className="text-4xl font-serif font-bold text-foreground mb-4">
            {user ? "Welcome to Your Farm Dashboard" : "Agricultural Intelligence Platform"}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {user
              ? "Monitor your crops, detect diseases with AI, and access premium agricultural resources"
              : "Experience the future of farming with AI-powered plant disease detection and expert agricultural guidance"}
          </p>
        </div>

        <Card className="mb-12 glass-card border-0 shadow-xl animate-slide-up">
          <CardHeader className="text-center pb-6">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-primary shadow-lg">
              <Brain className="h-10 w-10 text-white" />
            </div>
            <CardTitle className="text-3xl font-serif font-bold text-foreground mb-3">
              AI Plant Disease Detection
            </CardTitle>
            <CardDescription className="text-lg text-muted-foreground max-w-md mx-auto">
              Advanced machine learning algorithms analyze your plant images to detect diseases and provide expert
              treatment recommendations
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center pb-8">
            <Link href="/scan">
              <Button size="lg" className="btn-professional text-lg px-8 py-4 mb-4">
                <Camera className="h-5 w-5 mr-3" />
                Start AI Analysis
              </Button>
            </Link>
            <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <span>Free to use</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-primary" />
                <span>Expert accuracy</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span>Instant results</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="glass-card border-0 shadow-lg hover:shadow-xl transition-all duration-300 animate-scale-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Total Scans
              </CardTitle>
              <div className="p-2 bg-primary/10 rounded-lg">
                <Scan className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-serif font-bold text-foreground mb-1">{user ? scanCount : "0"}</div>
              <p className="text-sm text-muted-foreground">
                {user ? "Disease analyses completed" : "Sign in to track your progress"}
              </p>
            </CardContent>
          </Card>

          <Card
            className="glass-card border-0 shadow-lg hover:shadow-xl transition-all duration-300 animate-scale-in"
            style={{ animationDelay: "0.1s" }}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Account Status
              </CardTitle>
              <div className="p-2 bg-accent/10 rounded-lg">
                <User className="h-5 w-5 text-accent-foreground" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-serif font-bold text-foreground mb-1">{user ? "Premium" : "Guest"}</div>
              <p className="text-sm text-muted-foreground">
                {user ? "Full platform access enabled" : "Limited access - upgrade for more"}
              </p>
            </CardContent>
          </Card>

          <Card
            className="glass-card border-0 shadow-lg hover:shadow-xl transition-all duration-300 animate-scale-in"
            style={{ animationDelay: "0.2s" }}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Marketplace
              </CardTitle>
              <div className="p-2 bg-secondary/10 rounded-lg">
                <ShoppingCart className="h-5 w-5 text-secondary-foreground" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-serif font-bold text-foreground mb-1">Active</div>
              <p className="text-sm text-muted-foreground">Premium agricultural supplies available</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="glass-card border-0 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
            <CardHeader className="pb-4">
              <div className="p-3 bg-primary/10 rounded-xl w-fit mb-4 group-hover:bg-primary/20 transition-colors">
                <History className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-xl font-serif font-bold text-foreground">Analysis History</CardTitle>
              <CardDescription className="text-muted-foreground">
                Review past plant scans, track treatment progress, and monitor crop health trends over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              {user ? (
                <Link href="/history">
                  <Button className="w-full btn-secondary">View Complete History</Button>
                </Link>
              ) : (
                <Link href="/auth/login">
                  <Button className="w-full btn-professional">Sign In for History Access</Button>
                </Link>
              )}
            </CardContent>
          </Card>

          <Card className="glass-card border-0 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
            <CardHeader className="pb-4">
              <div className="p-3 bg-accent/10 rounded-xl w-fit mb-4 group-hover:bg-accent/20 transition-colors">
                <ShoppingCart className="h-8 w-8 text-accent-foreground" />
              </div>
              <CardTitle className="text-xl font-serif font-bold text-foreground">Agricultural Store</CardTitle>
              <CardDescription className="text-muted-foreground">
                Premium seeds, organic fertilizers, professional tools, and targeted disease treatments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/store">
                <Button className="w-full btn-accent">Explore Marketplace</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
            <CardHeader className="pb-4">
              <div className="p-3 bg-secondary/10 rounded-xl w-fit mb-4 group-hover:bg-secondary/20 transition-colors">
                <User className="h-8 w-8 text-secondary-foreground" />
              </div>
              <CardTitle className="text-xl font-serif font-bold text-foreground">Account Center</CardTitle>
              <CardDescription className="text-muted-foreground">
                {user
                  ? "Manage preferences, view insights, and customize your farming dashboard"
                  : "Join thousands of farmers using AI-powered agriculture"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {user ? (
                <Link href="/profile">
                  <Button className="w-full btn-secondary">Manage Account</Button>
                </Link>
              ) : (
                <Link href="/auth/sign-up">
                  <Button className="w-full btn-professional">Create Premium Account</Button>
                </Link>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

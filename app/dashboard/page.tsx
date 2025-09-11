"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Leaf, Scan, ShoppingCart, User, LogOut, UserPlus, Camera, Brain, History } from "lucide-react"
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
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <Leaf className="h-12 w-12 text-emerald-600 mx-auto mb-4 animate-pulse" />
          <p className="text-emerald-700">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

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
              {user ? (
                <>
                  <span className="text-sm text-emerald-700">
                    Welcome, {profile?.full_name || user?.email || "Farmer"}
                  </span>
                  <Button
                    onClick={handleSignOut}
                    variant="outline"
                    size="sm"
                    className="border-emerald-300 text-emerald-700 hover:bg-emerald-100 bg-transparent"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <span className="text-sm text-emerald-700">Guest Mode</span>
                  <Link href="/auth/login">
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-emerald-300 text-emerald-700 hover:bg-emerald-100 bg-transparent"
                    >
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
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-emerald-900 mb-2">
            {user ? "Farmer Dashboard" : "Agriculture Platform"}
          </h2>
          <p className="text-emerald-700">
            {user
              ? "Manage your crops, scan for diseases, and shop for agricultural supplies"
              : "Explore our agricultural platform - sign in for personalized features"}
          </p>
        </div>

        {/* Featured Scan Section */}
        <Card className="mb-8 border-emerald-300 bg-gradient-to-r from-emerald-100/50 to-green-100/50 shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600">
              <Brain className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl text-emerald-900">AI Plant Disease Scanner</CardTitle>
            <CardDescription className="text-emerald-700 text-lg">
              Upload a photo of your plant to detect diseases and get instant treatment recommendations
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Link href="/scan">
              <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3">
                <Camera className="h-5 w-5 mr-2" />
                Start Plant Scan Now
              </Button>
            </Link>
            <p className="text-sm text-emerald-600 mt-3">
              Works for all users - no sign-in required for basic scanning
            </p>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="glass-card border-emerald-200/30 bg-white/40 hover:bg-white/60 transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-emerald-800">Total Scans</CardTitle>
              <Scan className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-900">{user ? scanCount : "0"}</div>
              <p className="text-xs text-emerald-600">
                {user ? "Plant disease scans performed" : "Sign in to track your scans"}
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card border-emerald-200/30 bg-white/40 hover:bg-white/60 transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-emerald-800">Account Status</CardTitle>
              <User className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600">{user ? "Active" : "Guest"}</div>
              <p className="text-xs text-emerald-600">
                {user ? "Your farmer account is verified" : "Create account for full access"}
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card border-emerald-200/30 bg-white/40 hover:bg-white/60 transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-emerald-800">Store Access</CardTitle>
              <ShoppingCart className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600">Available</div>
              <p className="text-xs text-emerald-600">Shop for agricultural supplies</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="glass-card border-emerald-200/30 bg-white/40 hover:bg-white/60 hover:shadow-lg transition-all duration-300 hover:scale-105">
            <CardHeader>
              <History className="h-12 w-12 text-emerald-600 mb-4" />
              <CardTitle className="text-emerald-900">Scan History</CardTitle>
              <CardDescription className="text-emerald-700">
                View your previous plant scans, results, and treatment progress
              </CardDescription>
            </CardHeader>
            <CardContent>
              {user ? (
                <Link href="/history">
                  <Button
                    variant="outline"
                    className="w-full border-emerald-300 text-emerald-700 hover:bg-emerald-100 bg-transparent"
                  >
                    View History
                  </Button>
                </Link>
              ) : (
                <Link href="/auth/login">
                  <Button
                    variant="outline"
                    className="w-full border-emerald-300 text-emerald-700 hover:bg-emerald-100 bg-transparent"
                  >
                    Sign In for History
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>

          <Card className="glass-card border-emerald-200/30 bg-white/40 hover:bg-white/60 hover:shadow-lg transition-all duration-300 hover:scale-105">
            <CardHeader>
              <ShoppingCart className="h-12 w-12 text-emerald-600 mb-4" />
              <CardTitle className="text-emerald-900">Agricultural Store</CardTitle>
              <CardDescription className="text-emerald-700">
                Browse and purchase seeds, fertilizers, tools, and treatments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/store">
                <Button
                  variant="outline"
                  className="w-full border-emerald-300 text-emerald-700 hover:bg-emerald-100 bg-transparent"
                >
                  Browse Store
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="glass-card border-emerald-200/30 bg-white/40 hover:bg-white/60 hover:shadow-lg transition-all duration-300 hover:scale-105">
            <CardHeader>
              <User className="h-12 w-12 text-emerald-600 mb-4" />
              <CardTitle className="text-emerald-900">Account Management</CardTitle>
              <CardDescription className="text-emerald-700">
                {user ? "Manage your profile and account settings" : "Create an account for personalized features"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {user ? (
                <Link href="/profile">
                  <Button
                    variant="outline"
                    className="w-full border-emerald-300 text-emerald-700 hover:bg-emerald-100 bg-transparent"
                  >
                    Manage Profile
                  </Button>
                </Link>
              ) : (
                <Link href="/auth/register">
                  <Button
                    variant="outline"
                    className="w-full border-emerald-300 text-emerald-700 hover:bg-emerald-100 bg-transparent"
                  >
                    Create Account
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

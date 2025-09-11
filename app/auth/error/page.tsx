import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertTriangle, Leaf } from "lucide-react"
import Link from "next/link"

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>
}) {
  const params = await searchParams

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-6">
      <div className="w-full max-w-md">
        <div className="flex flex-col gap-6">
          {/* Logo */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <Leaf className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Kheti Baadi</h1>
          </div>

          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
                <AlertTriangle className="h-8 w-8 text-destructive" />
              </div>
              <CardTitle className="text-2xl">Authentication Error</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              {params?.error ? (
                <div className="p-3 text-sm text-destructive-foreground bg-destructive/10 border border-destructive/20 rounded-md">
                  <p className="font-medium">Error Code: {params.error}</p>
                  <p className="mt-1">
                    {params.error === "access_denied" && "Access was denied. Please try again."}
                    {params.error === "server_error" && "A server error occurred. Please try again later."}
                    {params.error === "temporarily_unavailable" && "Service is temporarily unavailable."}
                    {!["access_denied", "server_error", "temporarily_unavailable"].includes(params.error) &&
                      "An authentication error occurred."}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  An unspecified authentication error occurred. Please try signing in again.
                </p>
              )}

              <div className="flex flex-col gap-3 pt-4">
                <Link href="/auth/login">
                  <Button className="w-full">Try Signing In Again</Button>
                </Link>
                <Link href="/auth/sign-up">
                  <Button variant="outline" className="w-full bg-transparent">
                    Create New Account
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="text-center">
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

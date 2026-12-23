import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Flame, KeyRound, Loader2, Mail } from "lucide-react"

export function Login() {
  // Password tab state
  const [authMode, setAuthMode] = useState<"login" | "signup">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  // OTP code tab state
  const [otpEmail, setOtpEmail] = useState("")
  const [otpCode, setOtpCode] = useState("")
  const [otpSent, setOtpSent] = useState(false)

  // Shared UI state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const resetFeedback = () => {
    setError(null)
    setMessage(null)
  }

  // 1. Email + Password Login or Sign Up
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    resetFeedback()

    if (authMode === "login") {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (error) setError(error.message)
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      })
      if (error) {
        setError(error.message)
      } else if (!data.session) {
        setMessage("Account created! Check your email to confirm your address.")
      }
    }

    setLoading(false)
  }

  // 2. Send 6-Digit Email OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    resetFeedback()

    const { error } = await supabase.auth.signInWithOtp({
      email: otpEmail.trim(),
      options: { shouldCreateUser: true },
    })

    if (error) {
      setError(error.message)
    } else {
      setOtpSent(true)
    }
    setLoading(false)
  }

  // 3. Verify 6-Digit Email OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    resetFeedback()

    const { error } = await supabase.auth.verifyOtp({
      email: otpEmail.trim(),
      token: otpCode.trim(),
      type: "email",
    })

    if (error) setError(error.message)
    setLoading(false)
  }

  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-sm space-y-6 rounded-2xl border bg-card p-6 shadow-sm">
        {/* App Header */}
        <div className="flex flex-col items-center space-y-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Flame className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight">Habit Tracker</h1>
          <p className="text-sm text-muted-foreground">
            Build daily streaks and stay accountable with friends.
          </p>
        </div>

        {/* Switch between Password and Passwordless Code */}
        <Tabs
          defaultValue="password"
          onValueChange={resetFeedback}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="password" className="gap-1.5">
              <KeyRound className="h-3.5 w-3.5" />
              Password
            </TabsTrigger>
            <TabsTrigger value="otp" className="gap-1.5">
              <Mail className="h-3.5 w-3.5" />
              Email Code
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: EMAIL & PASSWORD */}
          <TabsContent value="password" className="mt-4 space-y-4">
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 text-base"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={
                    authMode === "login" ? "current-password" : "new-password"
                  }
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 text-base"
                />
              </div>

              {error && <p className="text-xs text-destructive">{error}</p>}
              {message && <p className="text-xs text-emerald-600">{message}</p>}

              <Button type="submit" className="h-11 w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {authMode === "login" ? "Sign In" : "Create Account"}
              </Button>
            </form>

            <div className="text-center text-xs text-muted-foreground">
              {authMode === "login" ? (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("signup")
                      resetFeedback()
                    }}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Sign up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("login")
                      resetFeedback()
                    }}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>
          </TabsContent>

          {/* TAB 2: 6-DIGIT EMAIL OTP */}
          <TabsContent value="otp" className="mt-4">
            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="otp-email">Email</Label>
                  <Input
                    id="otp-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={otpEmail}
                    onChange={(e) => setOtpEmail(e.target.value)}
                    className="h-11 text-base"
                  />
                </div>

                {error && <p className="text-xs text-destructive">{error}</p>}

                <Button type="submit" className="h-11 w-full" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Send 6-Digit Code
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="otp-code">
                    Code sent to <span className="font-medium">{otpEmail}</span>
                  </Label>
                  <Input
                    id="otp-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    placeholder="123456"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="h-12 text-center font-mono text-xl tracking-[0.4em]"
                  />
                </div>

                {error && <p className="text-xs text-destructive">{error}</p>}

                <Button type="submit" className="h-11 w-full" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Verify & Continue
                </Button>

                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false)
                    setOtpCode("")
                    resetFeedback()
                  }}
                  className="w-full text-center text-xs text-muted-foreground hover:text-foreground"
                >
                  Use a different email
                </button>
              </form>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

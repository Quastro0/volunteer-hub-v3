import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { Sparkles, Mail, Lock, User, ArrowRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/AuthContext"
import { useToast } from "@/hooks/use-toast"

interface AuthFormProps {
  mode: "login" | "signup"
}

export function AuthForm({ mode }: AuthFormProps) {
  const isLogin = mode === "login"
  const navigate = useNavigate()
  const { signIn, signUp } = useAuth()
  const { toast } = useToast()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [role, setRole] = useState("volunteer")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (isLogin) {
      const { error } = await signIn(email, password)
      if (error) {
        toast({ title: "Login failed", description: error, variant: "destructive" })
        setLoading(false)
        return
      }
      // Fetch profile to determine redirect
      const { supabase } = await import("@/integrations/supabase/client")
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single()
        if (profile?.role === "organization") {
          navigate("/dashboard/company")
        } else {
          navigate("/dashboard/volunteer")
        }
      }
    } else {
      const { error } = await signUp(email, password, name, role)
      if (error) {
        toast({ title: "Signup failed", description: error, variant: "destructive" })
        setLoading(false)
        return
      }
      toast({ title: "Account created!", description: "You can now log in." })
      navigate("/auth/login")
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex">
      {/* Left side - branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center bg-gradient-to-br from-primary/80 via-primary/50 to-accent/60">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative z-10 p-12 max-w-lg"
        >
          <Link to="/" className="flex items-center gap-2 mb-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">VolunteerHub</span>
          </Link>
          <h1 className="text-3xl font-bold text-white mb-4 leading-tight">
            {isLogin ? "Welcome back!" : "Join the movement."}
          </h1>
          <p className="text-white/80 text-base leading-relaxed">
            {isLogin
              ? "Log in to discover opportunities, track your applications, and make an impact."
              : "Create your account and start connecting with meaningful volunteer opportunities worldwide."}
          </p>
        </motion.div>
      </div>

      {/* Right side - form */}
      <div className="flex flex-1 items-center justify-center p-6 lg:p-12 bg-background">
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold text-foreground">
                Volunteer<span className="gradient-text">Hub</span>
              </span>
            </Link>
          </div>

          <h2 className="text-2xl font-bold text-foreground mb-2">
            {isLogin ? "Sign in to your account" : "Create your account"}
          </h2>
          <p className="text-muted-foreground text-sm mb-8">
            {isLogin ? (
              <>
                {"Don't have an account? "}
                <Link to="/auth/signup" className="text-primary hover:underline font-medium">Sign up</Link>
              </>
            ) : (
              <>
                {"Already have an account? "}
                <Link to="/auth/login" className="text-primary hover:underline font-medium">Sign in</Link>
              </>
            )}
          </p>

          <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="flex flex-col gap-2"
              >
                <Label htmlFor="name" className="text-sm font-medium text-foreground">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10 h-11 rounded-xl bg-muted/50 border-border text-foreground placeholder:text-muted-foreground focus:border-primary"
                    required
                  />
                </div>
              </motion.div>
            )}

            <div className="flex flex-col gap-2">
              <Label htmlFor="email" className="text-sm font-medium text-foreground">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-11 rounded-xl bg-muted/50 border-border text-foreground placeholder:text-muted-foreground focus:border-primary"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="password" className="text-sm font-medium text-foreground">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 h-11 rounded-xl bg-muted/50 border-border text-foreground placeholder:text-muted-foreground focus:border-primary"
                  required
                  minLength={6}
                  title="Password must be at least 6 characters"
                  onInvalid={(e) => (e.target as HTMLInputElement).setCustomValidity("Password must be at least 6 characters")}
                  onInput={(e) => (e.target as HTMLInputElement).setCustomValidity("")}
                />
              </div>
            </div>

            {!isLogin && (
              <div className="flex flex-col gap-2">
                <Label className="text-sm font-medium text-foreground">I am a</Label>
                <div className="grid grid-cols-2 gap-3">
                  {[{ label: "Volunteer", value: "volunteer" }, { label: "Organization", value: "organization" }].map((r) => (
                    <label
                      key={r.value}
                      className="flex items-center justify-center rounded-xl border border-border bg-muted/50 py-3 cursor-pointer hover:border-primary/50 transition-colors text-sm font-medium text-foreground has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:checked]:text-primary"
                    >
                      <input
                        type="radio"
                        name="role"
                        value={r.value}
                        checked={role === r.value}
                        onChange={(e) => setRole(e.target.value)}
                        className="sr-only"
                      />
                      {r.label}
                    </label>
                  ))}
                </div>
              </div>
            )}

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-medium"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    {isLogin ? "Sign In" : "Create Account"}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </motion.div>
          </form>
        </motion.div>
      </div>
    </div>
  )
}

import { Link, useLocation, useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { useState } from "react"
import { Menu, X, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/AuthContext"

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
]

export function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { session, profile, signOut } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleDashboard = () => {
    if (profile?.role === "organization") navigate("/dashboard/company")
    else navigate("/dashboard/volunteer")
  }

  const handleLogout = async () => {
    await signOut()
    navigate("/")
  }

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 z-50"
    >
      <div className="mx-auto max-w-7xl px-4 pt-4">
        <nav className="glass rounded-2xl px-6 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <motion.div
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.4 }}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary"
            >
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </motion.div>
            <span className="text-lg font-bold text-foreground">
              Volunteer<span className="gradient-text">Hub</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link key={link.href} to={link.href}>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={cn(
                    "px-4 py-2 rounded-xl text-sm font-medium transition-colors relative",
                    pathname === link.href
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {link.label}
                  {pathname === link.href && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute inset-0 rounded-xl bg-primary/10"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                </motion.div>
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            {session ? (
              <>
                <Button variant="ghost" className="rounded-xl text-sm font-medium" onClick={handleDashboard}>
                  Dashboard
                </Button>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button variant="outline" className="rounded-xl text-sm font-medium" onClick={handleLogout}>
                    Log out
                  </Button>
                </motion.div>
              </>
            ) : (
              <>
                <Link to="/auth/login">
                  <Button variant="ghost" className="rounded-xl text-sm font-medium">Log in</Button>
                </Link>
                <Link to="/auth/signup">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium">
                      Sign up
                    </Button>
                  </motion.div>
                </Link>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-xl text-foreground"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="glass rounded-2xl mt-2 p-4 md:hidden"
            >
              <div className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                      pathname === link.href
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="flex gap-2 mt-3 pt-3 border-t border-border">
                  {session ? (
                    <>
                      <Button variant="ghost" className="flex-1 rounded-xl text-sm" onClick={() => { setMobileOpen(false); handleDashboard() }}>
                        Dashboard
                      </Button>
                      <Button variant="outline" className="flex-1 rounded-xl text-sm" onClick={() => { setMobileOpen(false); handleLogout() }}>
                        Log out
                      </Button>
                    </>
                  ) : (
                    <>
                      <Link to="/auth/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                        <Button variant="ghost" className="w-full rounded-xl text-sm">Log in</Button>
                      </Link>
                      <Link to="/auth/signup" className="flex-1" onClick={() => setMobileOpen(false)}>
                        <Button className="w-full rounded-xl bg-primary text-primary-foreground text-sm">Sign up</Button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  )
}

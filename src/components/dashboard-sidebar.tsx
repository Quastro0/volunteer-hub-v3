import { Link, useLocation, useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { useState } from "react"
import {
  Sparkles,
  Compass,
  Bookmark,
  ClipboardList,
  UserCircle,
  PlusCircle,
  FolderOpen,
  Users,
  Menu,
  X,
  LogOut,
  ChevronLeft,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "@/components/theme-toggle"
import { useAuth } from "@/contexts/AuthContext"

interface SidebarLink {
  href: string
  label: string
  icon: React.ElementType
}

const volunteerLinks: SidebarLink[] = [
  { href: "/dashboard/volunteer", label: "Discover", icon: Compass },
  { href: "/dashboard/volunteer/saved", label: "Saved", icon: Bookmark },
  { href: "/dashboard/volunteer/applied", label: "Applied", icon: ClipboardList },
  { href: "/dashboard/volunteer/profile", label: "Profile", icon: UserCircle },
]

const companyLinks: SidebarLink[] = [
  { href: "/dashboard/company", label: "Post Opportunity", icon: PlusCircle },
  { href: "/dashboard/company/opportunities", label: "My Opportunities", icon: FolderOpen },
  { href: "/dashboard/company/applicants", label: "Applicants", icon: Users },
  { href: "/dashboard/company/profile", label: "Profile", icon: UserCircle },
]

export function DashboardSidebar({ type }: { type: "volunteer" | "company" }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { signOut, profile } = useAuth()
  const links = type === "volunteer" ? volunteerLinks : companyLinks
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    await signOut()
    navigate("/")
  }

  return (
    <>
      {/* Mobile topbar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 glass px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-sm font-bold text-foreground">
            Volunteer<span className="gradient-text">Hub</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 text-foreground" aria-label="Toggle sidebar">
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="lg:hidden fixed top-0 left-0 bottom-0 z-50 w-64 bg-sidebar border-r border-sidebar-border p-4 pt-16"
            >
              <SidebarContent links={links} pathname={pathname} onClose={() => setMobileOpen(false)} profile={profile} onLogout={handleLogout} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-sidebar border-r border-sidebar-border">
        <div className="flex flex-col flex-1 p-4">
          <Link to="/" className="flex items-center gap-2 mb-8 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-sidebar-foreground">
              Volunteer<span className="gradient-text">Hub</span>
            </span>
          </Link>
          <SidebarContent links={links} pathname={pathname} profile={profile} onLogout={handleLogout} />
        </div>
      </div>
    </>
  )
}

function SidebarContent({
  links,
  pathname,
  onClose,
  profile,
  onLogout,
}: {
  links: SidebarLink[]
  pathname: string
  onClose?: () => void
  profile: { name: string | null; email: string | null; role: string | null; avatar_url?: string | null } | null
  onLogout: () => void
}) {
  return (
    <div className="flex flex-col flex-1">
      <Link
        to="/"
        onClick={onClose}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Home
      </Link>

      <nav className="flex flex-col gap-1 flex-1">
        {links.map((link) => {
          const isActive = pathname === link.href
          return (
            <Link key={link.href} to={link.href} onClick={onClose}>
              <motion.div
                whileHover={{ x: 4 }}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors relative",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-primary"
                    : "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                )}
              >
                <link.icon className="h-4 w-4" />
                {link.label}
                {isActive && (
                  <motion.div
                    layoutId={`sidebar-active-${links[0].href}`}
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r bg-sidebar-primary"
                  />
                )}
              </motion.div>
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-sidebar-border">
        <div className="flex items-center justify-between mb-3">
          <ThemeToggle />
          <button
            onClick={onLogout}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-sidebar-accent">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt={profile.name || "User"} className="h-8 w-8 rounded-full object-cover" />
          ) : (
            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-bold">
              {profile?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">{profile?.name || "User"}</p>
            <p className="text-xs text-muted-foreground truncate">{profile?.email || ""}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowRight, Music, Heart, Briefcase } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { Button } from "@/components/ui/button"

const floatingCards = [
  {
    icon: Music,
    title: "Concert Volunteer",
    subtitle: "Backstage access",
    color: "from-[#7C3AED] to-[#EC4899]",
    delay: 0,
  },
  {
    icon: Heart,
    title: "NGO Volunteer",
    subtitle: "Make a difference",
    color: "from-[#06B6D4] to-[#7C3AED]",
    delay: 0.2,
  },
  {
    icon: Briefcase,
    title: "Corporate Events",
    subtitle: "Networking opportunities",
    color: "from-[#EC4899] to-[#f59e0b]",
    delay: 0.4,
  },
]

export function Hero() {
  const { session, profile } = useAuth()

  const findOpportunitiesLink = session
    ? (profile?.role === "organization" ? "/dashboard/company" : "/dashboard/volunteer")
    : "/auth/login"

  const postOpportunityLink = session
    ? (profile?.role === "organization" ? "/dashboard/company" : "/dashboard/volunteer")
    : "/auth/login"

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24 pb-16">
      {/* Background gradient mesh */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 -left-40 h-[600px] w-[600px] rounded-full bg-[#7C3AED]/20 blur-[128px] animate-gradient" />
        <div className="absolute bottom-0 -right-40 h-[500px] w-[500px] rounded-full bg-[#06B6D4]/15 blur-[128px] animate-gradient" style={{ animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[400px] w-[400px] rounded-full bg-[#EC4899]/10 blur-[128px] animate-gradient" style={{ animationDelay: "4s" }} />
      </div>

      <div className="mx-auto max-w-7xl px-4 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary mb-6"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              Explore volunteer opportunities
            </motion.div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight mb-6">
              <span className="text-foreground">Find Your Next </span>
              <span className="gradient-text">Volunteer</span>
              <br />
              <span className="text-foreground">Experience</span>
            </h1>

            <p className="text-lg text-muted-foreground leading-relaxed max-w-lg mb-8">
              Join events, concerts, NGOs, and corporate experiences.
              Connect with organizations that match your passion and make a real impact.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link to={findOpportunitiesLink}>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    size="lg"
                    className="rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 px-8 h-13 text-base font-medium animate-pulse-glow"
                  >
                    Find Opportunities
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </motion.div>
              </Link>
              <Link to={postOpportunityLink}>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    size="lg"
                    variant="outline"
                    className="rounded-2xl border-border hover:border-primary/50 px-8 h-13 text-base font-medium text-foreground"
                  >
                    Post Opportunity
                  </Button>
                </motion.div>
              </Link>
            </div>

          </motion.div>

          {/* Right floating cards */}
          <div className="relative hidden lg:flex items-center justify-center min-h-[500px]">
            {floatingCards.map((card, i) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, scale: 0.8, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.4 + card.delay, duration: 0.6 }}
                className={`absolute ${
                  i === 0 ? "top-4 left-8" : i === 1 ? "top-[43%] -translate-y-1/2 right-4" : "bottom-8 left-16"
                }`}
              >
                <motion.div
                  animate={{ y: [0, i % 2 === 0 ? -20 : -15, 0] }}
                  transition={{ duration: 4 + i, repeat: Infinity, ease: "easeInOut" }}
                >
                  <div className="glass rounded-2xl p-5 min-w-[200px] hover:scale-105 transition-transform cursor-pointer">
                    <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-3`}>
                      <card.icon className="h-5 w-5 text-white" />
                    </div>
                    <p className="text-sm font-semibold text-foreground">{card.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{card.subtitle}</p>
                  </div>
                </motion.div>
              </motion.div>
            ))}

            {/* Central glow */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="h-64 w-64 rounded-full bg-gradient-to-br from-[#7C3AED]/30 to-[#06B6D4]/20 blur-[80px]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

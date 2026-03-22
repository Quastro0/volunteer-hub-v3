import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"

export function CTA() {
  const { session, profile } = useAuth()

  const signupLink = session
    ? (profile?.role === "organization" ? "/dashboard/company" : "/dashboard/volunteer")
    : "/auth/signup"

  const loginLink = session
    ? (profile?.role === "organization" ? "/dashboard/company" : "/dashboard/volunteer")
    : "/auth/login"

  return (
    <section id="contact" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[800px] rounded-full bg-gradient-to-r from-[#7C3AED]/15 via-[#06B6D4]/10 to-[#EC4899]/15 blur-[100px]" />
      </div>

      <div className="mx-auto max-w-4xl px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-6 text-balance">
            Ready to Make a <span className="gradient-text">Difference</span>?
          </h2>
          <p className="text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed mb-10">
            Join thousands of volunteers and organizations creating meaningful experiences together.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link to={signupLink}>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  size="lg"
                  className="rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 px-8 h-13 text-base font-medium"
                >
                  Get Started Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </motion.div>
            </Link>
            <Link to={loginLink}>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-2xl border-border hover:border-primary/50 px-8 h-13 text-base font-medium text-foreground"
                >
                  Browse Opportunities
                </Button>
              </motion.div>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

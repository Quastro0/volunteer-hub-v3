import { motion } from "framer-motion"
import { UserPlus, Search, CheckCircle, FileText, Users, ThumbsUp } from "lucide-react"

const volunteerSteps = [
  {
    icon: UserPlus,
    title: "Create Profile",
    description: "Sign up and build your volunteer profile with skills and interests.",
    color: "#7C3AED",
  },
  {
    icon: Search,
    title: "Apply",
    description: "Browse opportunities and apply to the ones that match your passion.",
    color: "#06B6D4",
  },
  {
    icon: CheckCircle,
    title: "Get Selected",
    description: "Organizations review and accept your application. Start volunteering!",
    color: "#EC4899",
  },
]

const companySteps = [
  {
    icon: FileText,
    title: "Post Opportunity",
    description: "Create a detailed listing for your volunteering opportunity.",
    color: "#7C3AED",
  },
  {
    icon: Users,
    title: "Receive Applicants",
    description: "Review applications from passionate and qualified volunteers.",
    color: "#06B6D4",
  },
  {
    icon: ThumbsUp,
    title: "Select Volunteers",
    description: "Accept the best candidates and build your volunteer team.",
    color: "#EC4899",
  },
]

function StepCard({ step, index, delay }: { step: typeof volunteerSteps[0]; index: number; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
    >
      <motion.div
        whileHover={{ y: -6 }}
        className="relative rounded-2xl bg-card border border-border p-6 text-center group hover:border-primary/30 transition-all duration-300"
      >
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
            {index + 1}
          </span>
        </div>
        <motion.div
          whileHover={{ rotate: [0, -10, 10, -10, 0] }}
          transition={{ duration: 0.5 }}
          className="inline-flex h-14 w-14 items-center justify-center rounded-2xl mb-4 mt-2"
          style={{ backgroundColor: `${step.color}15` }}
        >
          <step.icon className="h-7 w-7" style={{ color: step.color }} />
        </motion.div>
        <h3 className="text-base font-semibold text-foreground mb-2">{step.title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
      </motion.div>
    </motion.div>
  )
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block text-sm font-medium text-primary mb-3 tracking-wide uppercase">
            How It Works
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 text-balance">
            Simple Steps to Get Started
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
            Whether you are a volunteer or an organization, getting started is easy.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-16">
          <div>
            <motion.h3
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="text-xl font-bold text-foreground mb-8 text-center"
            >
              For <span className="gradient-text">Volunteers</span>
            </motion.h3>
            <div className="grid gap-6">
              {volunteerSteps.map((step, i) => (
                <StepCard key={step.title} step={step} index={i} delay={i * 0.15} />
              ))}
            </div>
          </div>

          <div>
            <motion.h3
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="text-xl font-bold text-foreground mb-8 text-center"
            >
              For <span className="gradient-text">Companies</span>
            </motion.h3>
            <div className="grid gap-6">
              {companySteps.map((step, i) => (
                <StepCard key={step.title} step={step} index={i} delay={i * 0.15 + 0.1} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

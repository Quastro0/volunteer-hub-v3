import { motion } from "framer-motion"
import { opportunities } from "@/lib/data"
import { OpportunityCard } from "@/components/opportunity-card"

export function Featured() {
  return (
    <section className="py-24 relative">
      <div className="mx-auto max-w-7xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block text-sm font-medium text-primary mb-3 tracking-wide uppercase">
            Featured
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 text-balance">
            Trending Opportunities
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
            Discover the most popular volunteer opportunities handpicked for you.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {opportunities.slice(0, 6).map((opp, i) => (
            <OpportunityCard key={opp.id} opportunity={opp} index={i} priority={i === 0} />
          ))}
        </div>
      </div>
    </section>
  )
}

import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { Music, Sparkles, Heart, Briefcase, Users } from "lucide-react"
import { categories } from "@/lib/data"

const iconMap: Record<string, React.ElementType> = {
  music: Music,
  sparkles: Sparkles,
  heart: Heart,
  briefcase: Briefcase,
  users: Users,
}

export function Categories() {
  return (
    <section id="categories" className="py-24">
      <div className="mx-auto max-w-7xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block text-sm font-medium text-primary mb-3 tracking-wide uppercase">
            Explore
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 text-balance">
            Browse by Category
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
            Find opportunities that match your interests and skills.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat, i) => {
            const Icon = iconMap[cat.icon] || Heart
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <Link to={`/opportunities?category=${cat.id}`}>
                  <motion.div
                    whileHover={{ y: -8, scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="relative rounded-2xl bg-card border border-border p-6 text-center cursor-pointer group hover:border-primary/30 transition-all duration-300 overflow-hidden"
                  >
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{
                        background: `radial-gradient(circle at center, ${cat.color}10, transparent)`,
                      }}
                    />
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
                      transition={{ duration: 0.4 }}
                      className="relative inline-flex h-14 w-14 items-center justify-center rounded-2xl mb-3"
                      style={{ backgroundColor: `${cat.color}15` }}
                    >
                      <Icon className="h-7 w-7" style={{ color: cat.color }} />
                    </motion.div>
                    <h3 className="relative text-sm font-semibold text-foreground">
                      {cat.name}
                    </h3>
                  </motion.div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

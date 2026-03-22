import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { MapPin, Calendar, Users, ArrowRight, Ban, BadgeCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { Opportunity } from "@/lib/data"

export function OpportunityCard({ opportunity, index = 0, priority = false }: { opportunity: Opportunity & { status?: string; is_verified?: boolean }; index?: number; priority?: boolean }) {
  const isClosed = opportunity.status === "closed"
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Link to={`/opportunities/${opportunity.id}`}>
        <motion.div
          whileHover={{ y: -8, scale: 1.02 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className={`group relative overflow-hidden rounded-2xl bg-card border border-border hover:border-primary/30 transition-all duration-300 hover:shadow-[0_20px_60px_-15px_rgba(124,58,237,0.2)]`}
        >
          {isClosed && (
            <div className="absolute top-3 left-3 z-10">
              <Badge className="bg-destructive/90 text-destructive-foreground hover:bg-destructive/90 rounded-lg text-xs font-medium backdrop-blur-sm flex items-center gap-1">
                <Ban className="h-3 w-3" /> Closed
              </Badge>
            </div>
          )}
          <div className="relative h-48 overflow-hidden">
            <img
              src={opportunity.image}
              alt={opportunity.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
            {!isClosed && (
              <div className="absolute top-3 left-3 flex gap-2">
                <Badge
                  className={`${
                    opportunity.paid
                      ? "bg-emerald-500/90 text-white hover:bg-emerald-500/90"
                      : "bg-primary/90 text-primary-foreground hover:bg-primary/90"
                  } rounded-lg text-xs font-medium backdrop-blur-sm`}
                >
                  {opportunity.paid ? `${opportunity.amount || "Paid"}/day` : "Unpaid"}
                </Badge>
              </div>
            )}
            <div className="absolute top-3 right-3">
              <Badge variant="secondary" className="rounded-lg text-xs backdrop-blur-sm bg-card/70 text-card-foreground">
                {opportunity.category}
              </Badge>
            </div>
          </div>

          <div className="p-5">
            <h3 className="text-base font-semibold text-foreground mb-1 line-clamp-1 group-hover:text-primary transition-colors">
              {opportunity.title}
            </h3>
            <p className="text-sm text-muted-foreground mb-3 flex items-center gap-1.5">
              {opportunity.company}
              {opportunity.is_verified && <BadgeCheck className="h-3.5 w-3.5 text-primary shrink-0" />}
            </p>

            <div className="flex flex-col gap-2 mb-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>{opportunity.location}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5 shrink-0" />
                <span>{opportunity.date}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Users className="h-3.5 w-3.5 shrink-0" />
                <span>{opportunity.applicants ? `${opportunity.applicants} applicants / ` : ""}{opportunity.slots} slots</span>
              </div>
            </div>

            <motion.div
              className="flex items-center gap-1.5 text-sm font-medium text-primary"
              whileHover={{ x: 4 }}
            >
              Apply Now
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </motion.div>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  )
}

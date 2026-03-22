import { motion } from "framer-motion"
import { ClipboardList, Clock, CheckCircle2, XCircle, Loader2, MapPin, Calendar, Building2, MessageSquare, Info } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { Link } from "react-router-dom"
import { useMyApplications } from "@/hooks/useApplications"
import { mapOpportunity } from "@/hooks/useOpportunities"

const statusConfig = {
  accepted: { label: "Accepted", icon: CheckCircle2, color: "bg-emerald-500/10 text-emerald-500" },
  pending: { label: "Pending", icon: Clock, color: "bg-amber-500/10 text-amber-500" },
  rejected: { label: "Rejected", icon: XCircle, color: "bg-destructive/10 text-destructive" },
}

const VolunteerApplied = () => {
  const { data: applications, isLoading } = useMyApplications()

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar type="volunteer" />
      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-1">Applied Opportunities</h1>
            <p className="text-muted-foreground">Track the status of your applications.</p>
          </motion.div>

          {/* Notice banner */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex items-start gap-3 p-4 mb-6 rounded-xl bg-primary/5 border border-primary/20"
          >
            <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <p className="text-sm text-foreground">
              <span className="font-semibold">Note:</span> Accepted candidates will be contacted via <span className="font-semibold">WhatsApp</span> or <span className="font-semibold">Email</span> by the organization. Make sure your contact details are up to date in your profile.
            </p>
          </motion.div>

          {isLoading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : applications && applications.length > 0 ? (
            <div className="flex flex-col gap-4">
              {applications.map((app: any, i: number) => {
                const opp = app.opportunities ? mapOpportunity(app.opportunities) : null
                const status = (app.status || "pending") as keyof typeof statusConfig
                const config = statusConfig[status] || statusConfig.pending
                const StatusIcon = config.icon
                return (
                  <motion.div key={app.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                    <Link to={opp ? `/opportunities/${opp.id}` : "#"} className="block">
                      <motion.div whileHover={{ scale: 1.005 }} className="flex flex-col gap-3 p-5 rounded-2xl bg-card border border-border hover:border-primary/30 transition-all">
                        {/* Top row: image + info + status */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                          <div className="relative h-16 w-24 rounded-xl overflow-hidden shrink-0">
                            <img src={opp?.image || ""} alt={opp?.title || ""} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-semibold text-foreground truncate">{opp?.title || "Unknown"}</h3>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Building2 className="h-3 w-3" /> {opp?.company || "N/A"}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {opp?.location || "N/A"}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" /> {opp?.date || "N/A"}
                              </span>
                            </div>
                          </div>
                          <Badge className={`${config.color} rounded-lg text-xs font-medium gap-1 shrink-0`}>
                            <StatusIcon className="h-3 w-3" /> {config.label}
                          </Badge>
                        </div>

                        {/* Application message */}
                        {app.message && (
                          <div className="flex items-start gap-2 p-3 rounded-xl bg-muted/50 border border-border">
                            <MessageSquare className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                            <div className="text-xs">
                              <span className="font-medium text-foreground">Your message: </span>
                              <span className="text-muted-foreground leading-relaxed">{app.message}</span>
                            </div>
                          </div>
                        )}

                        {/* Applied date */}
                        <p className="text-xs text-muted-foreground">Applied: {new Date(app.created_at).toLocaleDateString()}</p>
                      </motion.div>
                    </Link>
                  </motion.div>
                )
              })}
            </div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <ClipboardList className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">No applications yet</h3>
              <p className="text-sm text-muted-foreground">Start applying to opportunities to see them here.</p>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  )
}

export default VolunteerApplied

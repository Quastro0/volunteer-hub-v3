import { useState } from "react"
import { motion } from "framer-motion"
import { Check, X, Mail, Calendar, Loader2, MessageSquare, Phone, Award, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { useCompanyApplicants, useUpdateApplicationStatus } from "@/hooks/useApplications"
import { useToast } from "@/hooks/use-toast"
import { Link } from "react-router-dom"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Dialog, DialogContent } from "@/components/ui/dialog"

const statusColors: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-500",
  accepted: "bg-emerald-500/10 text-emerald-500",
  rejected: "bg-destructive/10 text-destructive",
}

const statusOrder: Record<string, number> = {
  pending: 0,
  accepted: 1,
  rejected: 2,
}

const CompanyApplicants = () => {
  const { data: applicants, isLoading } = useCompanyApplicants()
  const updateStatus = useUpdateApplicationStatus()
  const { toast } = useToast()
  const [viewAvatar, setViewAvatar] = useState<{ url: string; name: string } | null>(null)

  const handleStatus = async (id: string, status: string) => {
    try {
      await updateStatus.mutateAsync({ id, status })
      toast({ title: `Application ${status}` })
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  }

  const sortedApplicants = applicants
    ? [...applicants].sort((a: any, b: any) => {
        const aOrder = statusOrder[a.status || "pending"] ?? 3
        const bOrder = statusOrder[b.status || "pending"] ?? 3
        return aOrder - bOrder
      })
    : []

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar type="company" />
      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-1">Applicants</h1>
            <p className="text-muted-foreground">Review and manage volunteer applications.</p>
          </motion.div>

          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : sortedApplicants.length > 0 ? (
            <div className="flex flex-col gap-4">
              {sortedApplicants.map((app: any, i: number) => {
                const volunteer = app.users
                const status = app.status || "pending"
                const skills: string[] = volunteer?.skills || []
                return (
                  <motion.div
                    key={app.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <motion.div
                      whileHover={{ scale: 1.005 }}
                      className="flex flex-col gap-4 p-5 rounded-2xl bg-card border border-border hover:border-primary/20 transition-all"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation()
                            if (volunteer?.avatar_url) {
                              setViewAvatar({ url: volunteer.avatar_url, name: volunteer?.name || "Applicant" })
                            }
                          }}
                          className={`shrink-0 ${volunteer?.avatar_url ? 'cursor-zoom-in' : 'cursor-default'}`}
                        >
                          <Avatar className="h-10 w-10 rounded-full">
                            {volunteer?.avatar_url ? (
                              <AvatarImage src={volunteer.avatar_url} alt={volunteer?.name || "Applicant"} className="object-cover" />
                            ) : null}
                            <AvatarFallback className="bg-primary/20 text-primary text-sm font-bold">
                              {volunteer?.name?.split(" ").map((n: string) => n[0]).join("") || "?"}
                            </AvatarFallback>
                          </Avatar>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <h3 className="text-sm font-semibold text-foreground">{volunteer?.name || "Unknown"}</h3>
                            <Badge className={`${statusColors[status] || statusColors.pending} rounded-md text-xs`}>
                              {status}
                            </Badge>
                          </div>
                          <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Mail className="h-3 w-3" /> <span className="font-medium text-foreground">Email:</span> {volunteer?.email || "N/A"}
                            </span>
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" /> <span className="font-medium text-foreground">WhatsApp:</span> {volunteer?.whatsapp || "Not provided"}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {volunteer?.id && (
                            <Link to={`/volunteer/${volunteer.id}`}>
                              <Button size="sm" variant="outline" className="rounded-xl gap-1 h-8 text-xs">
                                <ExternalLink className="h-3 w-3" /> View Public Profile
                              </Button>
                            </Link>
                          )}
                          {status === "pending" && (
                            <>
                              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                                <Button size="sm" className="rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 gap-1 h-8" onClick={() => handleStatus(app.id, "accepted")}>
                                  <Check className="h-3.5 w-3.5" /> Accept
                                </Button>
                              </motion.div>
                              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                                <Button size="sm" variant="outline" className="rounded-xl text-destructive border-destructive/30 hover:bg-destructive/10 gap-1 h-8" onClick={() => handleStatus(app.id, "rejected")}>
                                  <X className="h-3.5 w-3.5" /> Reject
                                </Button>
                              </motion.div>
                            </>
                          )}
                        </div>
                      </div>

                      {skills.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Award className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                          {skills.map((skill: string) => (
                            <Badge key={skill} variant="secondary" className="rounded-md text-xs font-normal">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      )}

                      <div className="flex items-start gap-2 p-3 rounded-xl bg-muted/50 border border-border">
                        <MessageSquare className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                        <div className="text-xs">
                          <span className="font-medium text-foreground">Motivation: </span>
                          <span className="text-muted-foreground leading-relaxed">{app.message || "No message provided"}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span>For: <span className="text-foreground font-medium">{app.opportunities?.title || "Unknown"}</span></span>
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(app.created_at).toLocaleDateString()}</span>
                      </div>
                    </motion.div>
                  </motion.div>
                )
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-muted-foreground">No applications yet.</p>
            </div>
          )}
        </div>
      </main>

      <Dialog open={!!viewAvatar} onOpenChange={() => setViewAvatar(null)}>
        <DialogContent className="max-w-sm p-4 flex flex-col items-center gap-4">
          {viewAvatar && (
            <>
              <img
                src={viewAvatar.url}
                alt={viewAvatar.name}
                className="w-64 h-64 rounded-2xl object-cover border border-border"
              />
              <p className="text-sm font-semibold text-foreground">{viewAvatar.name}</p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CompanyApplicants
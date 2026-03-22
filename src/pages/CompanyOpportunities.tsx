import { useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Eye, Trash2, Users, Loader2, Lock, Download, Pencil } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { useMyOpportunities, useDeleteOpportunity, useCloseOpportunity } from "@/hooks/useOpportunities"
import { useCompanyApplicants } from "@/hooks/useApplications"
import { Link } from "react-router-dom"
import { useToast } from "@/hooks/use-toast"
import { DeleteTimer } from "@/components/delete-timer"
import { EditOpportunityDialog } from "@/components/edit-opportunity-dialog"

function exportCSV(applicants: any[], opportunityTitle: string) {
  const headers = ["Name", "Email", "WhatsApp", "Status", "Message", "Applied Date"]
  const rows = applicants.map((app: any) => {
    const v = app.users
    return [
      v?.name || "Unknown",
      v?.email || "N/A",
      v?.whatsapp || "N/A",
      app.status || "pending",
      (app.message || "").replace(/"/g, '""'),
      new Date(app.created_at).toLocaleDateString(),
    ]
  })
  const csv = [
    headers.join(","),
    ...rows.map((r) => r.map((cell: string) => `"${cell}"`).join(",")),
  ].join("\n")
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `applicants-${opportunityTitle.replace(/[^a-z0-9]/gi, "_")}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

const CompanyOpportunities = () => {
  const { data: opps, isLoading } = useMyOpportunities()
  const { data: applicants } = useCompanyApplicants()
  const deleteOpp = useDeleteOpportunity()
  const closeOpp = useCloseOpportunity()
  const { toast } = useToast()
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [closingId, setClosingId] = useState<string | null>(null)
  const [editingOpp, setEditingOpp] = useState<any>(null)

  const handleDeleteConfirm = useCallback(async (id: string) => {
    setDeletingId(null)
    try {
      await deleteOpp.mutateAsync(id)
      toast({ title: "Deleted", description: "Opportunity removed." })
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  }, [deleteOpp, toast])

  const handleCloseConfirm = useCallback(async (id: string) => {
    setClosingId(null)
    try {
      await closeOpp.mutateAsync(id)
      toast({ title: "Closed", description: "Applications are now closed for this opportunity." })
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  }, [closeOpp, toast])

  const handleExport = (oppId: string, oppTitle: string) => {
    if (!applicants) return
    const filtered = applicants.filter((a: any) => a.opportunity_id === oppId)
    if (filtered.length === 0) {
      toast({ title: "No applicants", description: "No applications for this opportunity yet." })
      return
    }
    exportCSV(filtered, oppTitle)
    toast({ title: "CSV exported successfully" })
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar type="company" />
      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 flex items-center justify-between"
          >
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-1">My Opportunities</h1>
              <p className="text-muted-foreground">Manage your posted volunteer opportunities.</p>
            </div>
            <Badge variant="secondary" className="rounded-lg text-sm">
              {opps?.length || 0} total
            </Badge>
          </motion.div>

          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : opps && opps.length > 0 ? (
            <div className="flex flex-col gap-4">
              {opps.map((opp, i) => {
                const isClosed = opp.status === "closed" || (opp.date && new Date(opp.date) < new Date())
                const isDeleting = deletingId === opp.id
                const isClosing = closingId === opp.id
                return (
                  <motion.div
                    key={opp.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <motion.div
                      whileHover={{ scale: 1.005 }}
                      className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-2xl bg-card border border-border hover:border-primary/20 transition-all"
                    >
                      <div className="relative h-16 w-24 rounded-xl overflow-hidden shrink-0">
                        <img src={opp.image} alt={opp.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-sm font-semibold text-foreground truncate">{opp.title}</h3>
                          {isClosed ? (
                            <Badge className="shrink-0 rounded-md text-xs bg-destructive/10 text-destructive">
                              <Lock className="h-3 w-3 mr-1" /> Closed
                            </Badge>
                          ) : (
                            <Badge className="shrink-0 rounded-md text-xs bg-emerald-500/10 text-emerald-500">active</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{opp.location} - {opp.date}</p>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                          <Users className="h-3 w-3" />
                          {opp.applicants} applicants / {opp.slots} slots
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <AnimatePresence mode="wait">
                          {isDeleting ? (
                            <DeleteTimer
                              key="delete-timer"
                              duration={15}
                              onConfirm={() => handleDeleteConfirm(opp.id)}
                              onCancel={() => setDeletingId(null)}
                            />
                          ) : isClosing ? (
                            <DeleteTimer
                              key="close-timer"
                              duration={15}
                              onConfirm={() => handleCloseConfirm(opp.id)}
                              onCancel={() => setClosingId(null)}
                            />
                          ) : (
                            <motion.div key="actions" className="flex items-center gap-2"
                              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 rounded-lg text-xs gap-1"
                                onClick={() => handleExport(opp.id, opp.title)}
                              >
                                <Download className="h-3 w-3" /> Export Applicants
                              </Button>
                              {!isClosed && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 rounded-lg text-xs gap-1 border-destructive/30 text-destructive hover:bg-destructive/10"
                                  onClick={() => setClosingId(opp.id)}
                                >
                                  <Lock className="h-3 w-3" /> Close
                                </Button>
                              )}
                              <Link to={`/opportunities/${opp.id}`}>
                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground" aria-label="View">
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </Link>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
                                aria-label="Edit"
                                onClick={() => setEditingOpp(opp)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive"
                                aria-label="Delete"
                                onClick={() => setDeletingId(opp.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  </motion.div>
                )
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-muted-foreground">No opportunities posted yet.</p>
            </div>
          )}
        </div>
        <EditOpportunityDialog
          open={!!editingOpp}
          onOpenChange={(open) => { if (!open) setEditingOpp(null) }}
          opportunity={editingOpp}
        />
      </main>
    </div>
  )
}

export default CompanyOpportunities
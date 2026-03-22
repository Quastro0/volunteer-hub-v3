import { useState } from "react"
import { Navigate } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { useIsAdmin, useAdminStats, useAdminPendingVerifications, useAdminUpdateVerification, useAdminVerifiedOrgs } from "@/hooks/useAdmin"

import { useToast } from "@/hooks/use-toast"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import {
  Users, Building2, CalendarCheck, CalendarX, FileCheck, Clock, CheckCircle2, XCircle, ExternalLink, Mail, Phone, Globe, MapPin, Camera, Search
} from "lucide-react"
import { motion } from "framer-motion"

type Tab = "summary" | "verifications"

export default function AdminDashboard() {
  const { session, loading: authLoading } = useAuth()
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin()
  const { data: stats, isLoading: statsLoading } = useAdminStats()
  const { data: pending, isLoading: pendingLoading } = useAdminPendingVerifications()
  const { data: verifiedOrgs, isLoading: verifiedLoading } = useAdminVerifiedOrgs()
  const updateVerification = useAdminUpdateVerification()
  const { toast } = useToast()
  const [tab, setTab] = useState<Tab>("summary")
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [search, setSearch] = useState("")

  if (authLoading || adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!session || !isAdmin) {
    return <Navigate to="/" replace />
  }

  const handleVerification = async (userId: string, approve: boolean) => {
    try {
      await updateVerification.mutateAsync({
        userId,
        status: approve ? "verified" : "rejected",
        isVerified: approve,
      })
      toast({
        title: approve ? "Approved" : "Rejected",
        description: `Verification ${approve ? "approved" : "rejected"} successfully.`,
      })
      setSelectedUser(null)
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" })
    }
  }

  const filteredPending = pending?.filter((user: any) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      user.name?.toLowerCase().includes(q) ||
      user.email?.toLowerCase().includes(q) ||
      user.location?.toLowerCase().includes(q)
    )
  })

  const statCards = stats
    ? [
        { label: "Active Events", value: stats.active_opportunities, icon: CalendarCheck, color: "text-green-500", bg: "bg-green-500/10" },
        { label: "Closed Events", value: stats.closed_opportunities, icon: CalendarX, color: "text-muted-foreground", bg: "bg-muted/50" },
        { label: "Total Applications", value: stats.total_applications, icon: FileCheck, color: "text-blue-500", bg: "bg-blue-500/10" },
        { label: "Pending Verifications", value: stats.pending_verifications, icon: Clock, color: "text-yellow-500", bg: "bg-yellow-500/10" },
        { label: "Verified Orgs", value: stats.verified_orgs, icon: CheckCircle2, color: "text-green-500", bg: "bg-green-500/10" },
        { label: "Volunteers", value: stats.total_volunteers, icon: Users, color: "text-purple-500", bg: "bg-purple-500/10" },
        { label: "Organizations", value: stats.total_organizations, icon: Building2, color: "text-cyan-500", bg: "bg-cyan-500/10" },
      ]
    : []

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 pt-24 pb-12 max-w-5xl">
        <h1 className="text-2xl font-bold text-center mb-6">Admin Dashboard</h1>

        {/* Tabs */}
        <div className="flex justify-center gap-2 mb-8">
          <Button
            variant={tab === "summary" ? "default" : "outline"}
            size="sm"
            onClick={() => setTab("summary")}
          >
            Summary
          </Button>
          <Button
            variant={tab === "verifications" ? "default" : "outline"}
            size="sm"
            onClick={() => setTab("verifications")}
            className="gap-1.5"
          >
            Verification Requests
            {stats && stats.pending_verifications > 0 && (
              <Badge variant="destructive" className="ml-1 h-5 min-w-[20px] px-1.5 text-[10px]">
                {stats.pending_verifications}
              </Badge>
            )}
          </Button>
        </div>

        {tab === "summary" && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {statsLoading
              ? Array.from({ length: 7 }).map((_, i) => (
                  <Card key={i} className="animate-pulse"><CardContent className="p-4 h-24" /></Card>
                ))
              : statCards.map((s, i) => (
                  <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                    <Card className="overflow-hidden">
                      <CardContent className="p-4">
                        <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${s.bg} mb-3`}>
                          <s.icon className={`h-4.5 w-4.5 ${s.color}`} />
                        </div>
                        <p className="text-2xl font-bold">{s.value}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
          </div>
        )}

        {tab === "verifications" && (
          <>
            {/* Search */}
            <div className="relative mb-6 max-w-sm mx-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 rounded-xl"
              />
            </div>

            {pendingLoading ? (
              <div className="flex justify-center py-12">
                <div className="h-6 w-6 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : !filteredPending?.length ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  {search.trim() ? "No matching requests found." : "No pending verification requests."}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredPending.map((user: any, i: number) => (
                  <motion.div key={user.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                    <Card
                      className="cursor-pointer hover:border-primary/50 transition-colors"
                      onClick={() => setSelectedUser(user)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10 shrink-0">
                            <AvatarImage src={user.avatar_url} />
                            <AvatarFallback>{(user.name || "?")[0]}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold truncate text-sm">{user.name || "Unnamed"}</p>
                            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                          </div>
                          <Badge variant="outline" className="text-[10px] shrink-0">{user.id_type || "N/A"}</Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-2">
                          Requested {new Date(user.created_at).toLocaleDateString()}
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Recently Verified */}
            <div className="mt-10">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                Recently Verified Organizations
              </h2>
              {verifiedLoading ? (
                <div className="flex justify-center py-8">
                  <div className="h-6 w-6 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                </div>
              ) : !verifiedOrgs?.length ? (
                <Card>
                  <CardContent className="p-6 text-center text-muted-foreground text-sm">
                    No verified organizations yet.
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {verifiedOrgs.map((user: any, i: number) => (
                    <motion.div key={user.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                      <Card className="border-green-500/20">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10 shrink-0">
                              <AvatarImage src={user.avatar_url} />
                              <AvatarFallback>{(user.name || "?")[0]}</AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold truncate text-sm flex items-center gap-1.5">
                                {user.name || "Unnamed"}
                                <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" />
                              </p>
                              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                            </div>
                          </div>
                          {user.location && (
                            <p className="text-[11px] text-muted-foreground mt-2 flex items-center gap-1">
                              <MapPin className="h-3 w-3" /> {user.location}
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Detail Modal */}
      <Dialog open={!!selectedUser} onOpenChange={(v) => !v && setSelectedUser(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedUser && (
            <>
              <DialogHeader>
                <DialogTitle>Verification Details</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="flex items-center gap-3">
                  <Avatar className="h-14 w-14">
                    <AvatarImage src={selectedUser.avatar_url} />
                    <AvatarFallback>{(selectedUser.name || "?")[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{selectedUser.name || "Unnamed"}</p>
                    <p className="text-xs text-muted-foreground">
                      Requested {new Date(selectedUser.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  {selectedUser.email && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="h-3.5 w-3.5" /> {selectedUser.email}
                    </div>
                  )}
                  {selectedUser.whatsapp && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-3.5 w-3.5" /> {selectedUser.whatsapp}
                    </div>
                  )}
                  {selectedUser.location && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" /> {selectedUser.location}
                    </div>
                  )}
                  {selectedUser.website && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Globe className="h-3.5 w-3.5" /> {selectedUser.website}
                    </div>
                  )}
                </div>

                {selectedUser.bio && (
                  <p className="text-sm text-muted-foreground">{selectedUser.bio}</p>
                )}

                <div className="space-y-2">
                  <p className="text-sm font-medium">Documents</p>
                  <Badge variant="outline">{selectedUser.id_type || "No ID type"}</Badge>
                  {selectedUser.id_document_url && (
                    <a href={selectedUser.id_document_url} target="_blank" rel="noopener noreferrer"
                      className="text-sm text-primary flex items-center gap-1.5 hover:underline">
                      <ExternalLink className="h-3.5 w-3.5" /> View ID Document
                    </a>
                  )}
                  {selectedUser.selfie_url ? (
                    <a href={selectedUser.selfie_url} target="_blank" rel="noopener noreferrer"
                      className="text-sm text-primary flex items-center gap-1.5 hover:underline">
                      <Camera className="h-3.5 w-3.5" /> View Selfie with Document
                    </a>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">No selfie uploaded</p>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <Button size="sm" className="flex-1 gap-1"
                    onClick={() => handleVerification(selectedUser.id, true)}
                    disabled={updateVerification.isPending}>
                    <CheckCircle2 className="h-4 w-4" /> Approve
                  </Button>
                  <Button size="sm" variant="destructive" className="flex-1 gap-1"
                    onClick={() => handleVerification(selectedUser.id, false)}
                    disabled={updateVerification.isPending}>
                    <XCircle className="h-4 w-4" /> Reject
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  )
}

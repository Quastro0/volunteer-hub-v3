import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { supabase } from "@/integrations/supabase/client"
import { useParams, Link, Navigate } from "react-router-dom"
import { motion } from "framer-motion"
import {
  MapPin, Calendar, Users, Clock, Building2, ArrowLeft, Heart, Share2, CheckCircle2, Banknote, Loader2, Lock, Globe, BadgeCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { OpportunityCard } from "@/components/opportunity-card"
import { Textarea } from "@/components/ui/textarea"
import { categories } from "@/lib/data"
import { useOpportunity, useOpportunities } from "@/hooks/useOpportunities"
import { useApplyToOpportunity, useHasApplied, useOpportunityApplicantCount } from "@/hooks/useApplications"
import { useIsSaved, useToggleSave } from "@/hooks/useSavedOpportunities"
import { useAuth } from "@/contexts/AuthContext"
import { useToast } from "@/hooks/use-toast"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog"

const OpportunityDetailPage = () => {
  const { id } = useParams()
  const { session } = useAuth()
  const { data: opportunity, isLoading } = useOpportunity(id)
  const { data: allOpps = [] } = useOpportunities()
  const { data: hasApplied } = useHasApplied(id)
  const { data: isSaved } = useIsSaved(id)
  const applyMutation = useApplyToOpportunity()
  const saveMutation = useToggleSave()
  const { toast } = useToast()
  const { data: realApplicantCount = opportunity?.applicants || 0 } = useOpportunityApplicantCount(id)
  const applicantCount = Math.max(realApplicantCount, opportunity?.applicants || 0)

  const { data: orgProfile } = useQuery({
    queryKey: ["org-profile", opportunity?.organization_id],
    queryFn: async () => {
      const { data } = await supabase.from("users").select("website, is_verified").eq("id", opportunity!.organization_id!).single()
      return data
    },
    enabled: !!opportunity?.organization_id,
  })

  const [showApplyDialog, setShowApplyDialog] = useState(false)
  const [applyMessage, setApplyMessage] = useState("")

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center pt-40"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      </main>
    )
  }

  if (!opportunity) {
    return <Navigate to="/opportunities" replace />
  }

  const isClosed = opportunity.status === "closed" || (opportunity.date && new Date(opportunity.date) < new Date())
  const categoryInfo = categories.find((c) => c.id === opportunity.category)
  const related = allOpps.filter((o) => o.category === opportunity.category && o.id !== opportunity.id).slice(0, 3)

  const handleApplyClick = () => {
    if (!session) { toast({ title: "Please log in first", variant: "destructive" }); return }
    setShowApplyDialog(true)
  }

  const handleApplySubmit = async () => {
    try {
      await applyMutation.mutateAsync({ opportunityId: opportunity.id, message: applyMessage })
      toast({ title: "Applied successfully!" })
      setShowApplyDialog(false)
      setApplyMessage("")
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  }

  const handleSave = async () => {
    if (!session) { toast({ title: "Please log in first", variant: "destructive" }); return }
    try {
      await saveMutation.mutateAsync({ opportunityId: opportunity.id, isSaved: !!isSaved })
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  }

  const responsibilities = [
    "Assist with event setup and teardown",
    "Coordinate with team leads and fellow volunteers",
    "Ensure smooth operations during the event",
    "Help with guest and attendee management",
    "Support the logistics and equipment handling",
  ]

  const perks = [
    "Free meals and refreshments",
    "Volunteer certificate of participation",
    "Networking opportunities with industry professionals",
    opportunity.paid ? "Competitive compensation" : "Community service hours",
    "Access to the full event experience",
  ]

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-28 pb-16">
        <div className="mx-auto max-w-7xl px-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
            <Link to="/opportunities" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8">
              <ArrowLeft className="h-4 w-4" /> Back to Opportunities
            </Link>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative h-64 sm:h-80 md:h-96 rounded-2xl overflow-hidden mb-8">
                <img src={opportunity.image} alt={opportunity.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-card/60 to-transparent" />
                <div className="absolute bottom-4 left-4 flex gap-2">
                  <Badge className={`${opportunity.paid ? "bg-emerald-500/90 text-white hover:bg-emerald-500/90" : "bg-primary/90 text-primary-foreground hover:bg-primary/90"} rounded-lg text-sm font-medium backdrop-blur-sm`}>
                    {opportunity.paid ? `Paid ${opportunity.amount || ""}/day` : "Unpaid"}
                  </Badge>
                  <Badge variant="secondary" className="rounded-lg text-sm backdrop-blur-sm bg-card/70 text-card-foreground">
                    {categoryInfo?.name || opportunity.category}
                  </Badge>
                  {isClosed && (
                    <Badge className="bg-destructive/90 text-destructive-foreground rounded-lg text-sm backdrop-blur-sm">
                      <Lock className="h-3 w-3 mr-1" /> Closed
                    </Badge>
                  )}
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 text-balance">{opportunity.title}</h1>
                <div className="flex items-center gap-2 text-muted-foreground mb-6">
                  <Building2 className="h-4 w-4" /><span className="text-base">{opportunity.company}</span>{orgProfile?.is_verified && <BadgeCheck className="h-4 w-4 text-primary shrink-0" />}
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                {[
                  { icon: MapPin, label: "Location", value: opportunity.location },
                  { icon: Calendar, label: "Date", value: opportunity.date },
                  { icon: Users, label: "Slots", value: `${opportunity.slots} available` },
                  { icon: opportunity.paid ? Banknote : Clock, label: opportunity.paid ? "Pay" : "Type", value: opportunity.paid ? `${opportunity.amount || "Paid"}/day` : "Volunteer" },
                ].map((item) => (
                  <div key={item.label} className="flex flex-col gap-2 p-4 rounded-xl bg-muted/50 border border-border">
                    <item.icon className="h-4 w-4 text-primary" />
                    <div><p className="text-xs text-muted-foreground">{item.label}</p><p className="text-sm font-medium text-foreground">{item.value}</p></div>
                  </div>
                ))}
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }} className="mb-8">
                <h2 className="text-lg font-semibold text-foreground mb-3">About This Opportunity</h2>
                <p className="text-muted-foreground leading-relaxed">{opportunity.description}</p>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }} className="mb-8">
                <h2 className="text-lg font-semibold text-foreground mb-3">What You Will Do</h2>
                <ul className="flex flex-col gap-3">
                  {responsibilities.map((r) => (
                    <li key={r} className="flex items-start gap-3 text-muted-foreground"><CheckCircle2 className="h-5 w-5 text-primary mt-0.5 shrink-0" /><span>{r}</span></li>
                  ))}
                </ul>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.5 }}>
                <h2 className="text-lg font-semibold text-foreground mb-3">Perks & Benefits</h2>
                <ul className="flex flex-col gap-3">
                  {perks.map((p) => (
                    <li key={p} className="flex items-start gap-3 text-muted-foreground"><CheckCircle2 className="h-5 w-5 text-accent mt-0.5 shrink-0" /><span>{p}</span></li>
                  ))}
                </ul>
              </motion.div>
            </div>

            <div className="lg:col-span-1">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }} className="sticky top-28">
                <div className="rounded-2xl border border-border bg-card p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-1">
                    {isClosed ? "Applications Closed" : "Ready to Volunteer?"}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    {isClosed
                      ? "This opportunity is no longer accepting applications."
                      : `${applicantCount} people have already applied. ${opportunity.slots - Math.min(applicantCount, opportunity.slots)} spots may remain.`}
                  </p>

                  <div className="mb-6">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                      <span>{applicantCount} applicants</span><span>{opportunity.slots} slots</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min((applicantCount / opportunity.slots) * 100, 100)}%` }}
                        transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
                        className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <motion.div whileHover={{ scale: isClosed ? 1 : 1.02 }} whileTap={{ scale: isClosed ? 1 : 0.98 }}>
                      <Button
                        className={`w-full rounded-xl h-12 text-base font-medium ${hasApplied ? "bg-emerald-500 hover:bg-emerald-500/90 text-white" : isClosed ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground hover:bg-primary/90"}`}
                        onClick={handleApplyClick}
                        disabled={!!hasApplied || applyMutation.isPending || isClosed}
                      >
                        {applyMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : hasApplied ? (<><CheckCircle2 className="mr-2 h-5 w-5" />Applied</>) : isClosed ? (<><Lock className="mr-2 h-4 w-4" />Closed</>) : "Apply Now"}
                      </Button>
                    </motion.div>

                    <div className="flex gap-3">
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex-1">
                        <Button
                          variant="outline"
                          className={`w-full rounded-xl h-11 border-border ${isSaved ? "text-red-500 border-red-500/30" : "text-foreground"}`}
                          onClick={handleSave}
                          disabled={saveMutation.isPending}
                        >
                          <Heart className={`mr-2 h-4 w-4 ${isSaved ? "fill-red-500" : ""}`} />
                          {isSaved ? "Saved" : "Save"}
                        </Button>
                      </motion.div>
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button variant="outline" className="rounded-xl h-11 border-border text-foreground" aria-label="Share opportunity" onClick={() => { navigator.clipboard.writeText(window.location.href); toast({ title: "Link copied!", description: "Opportunity link copied to clipboard." }); }}>
                          <Share2 className="h-4 w-4" />
                        </Button>
                      </motion.div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-6 mt-4">
                  <h3 className="text-sm font-semibold text-foreground mb-3">About the Organization</h3>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center"><Building2 className="h-5 w-5 text-primary" /></div>
                    <div><p className="text-sm font-medium text-foreground flex items-center gap-1">{opportunity.company}{orgProfile?.is_verified && <BadgeCheck className="h-3.5 w-3.5 text-primary shrink-0" />}</p><p className="text-xs text-muted-foreground">{opportunity.location}</p></div>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-3">A trusted organization on VolunteerHub with a track record of providing excellent volunteer experiences.</p>
                  {orgProfile?.website && (
                    <a href={orgProfile.website.startsWith("http") ? orgProfile.website : `https://${orgProfile.website}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-primary hover:underline mb-3">
                      <Globe className="h-4 w-4" />
                      {orgProfile.website}
                    </a>
                  )}
                  {opportunity.organization_id && (
                    <Link to={`/company/${opportunity.organization_id}`}>
                      <Button variant="outline" size="sm" className="w-full">
                        View Public Profile
                      </Button>
                    </Link>
                  )}
                </div>
              </motion.div>
            </div>
          </div>

          {related.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="mt-20">
              <h2 className="text-2xl font-bold text-foreground mb-2">Similar Opportunities</h2>
              <p className="text-muted-foreground mb-8">More {categoryInfo?.name.toLowerCase() || opportunity.category} opportunities you might like.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {related.map((opp, i) => <OpportunityCard key={opp.id} opportunity={opp} index={i} />)}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Apply Dialog with Message */}
      <Dialog open={showApplyDialog} onOpenChange={setShowApplyDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Apply to {opportunity.title}</DialogTitle>
            <DialogDescription>Tell the organizer why you want to join this opportunity.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <Textarea
              placeholder="Why do you want to join? Share your motivation, relevant experience, or what excites you about this opportunity..."
              value={applyMessage}
              onChange={(e) => setApplyMessage(e.target.value)}
              rows={4}
              className="resize-none"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowApplyDialog(false)}>Cancel</Button>
              <Button onClick={handleApplySubmit} disabled={applyMutation.isPending}>
                {applyMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Submit Application
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </main>
  )
}

export default OpportunityDetailPage
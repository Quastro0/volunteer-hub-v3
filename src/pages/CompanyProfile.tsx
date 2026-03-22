import { useState, useEffect, useRef } from "react"
import { motion } from "framer-motion"
import { Building2, Mail, Globe, Loader2, Pencil, Camera, Phone, X, Share2, Upload, BadgeCheck, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { useAuth } from "@/contexts/AuthContext"
import { useUpdateProfile, useUploadAvatar } from "@/hooks/useProfile"
import { useMyOpportunities } from "@/hooks/useOpportunities"
import { useCompanyApplicants } from "@/hooks/useApplications"
import { useToast } from "@/hooks/use-toast"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { VerificationModal } from "@/components/verification-modal"

const CompanyProfile = () => {
  const { profile } = useAuth()
  const updateProfile = useUpdateProfile()
  const uploadAvatar = useUploadAvatar()
  const { data: opps } = useMyOpportunities()
  const { data: applicants } = useCompanyApplicants()
  const { toast } = useToast()

  const [editing, setEditing] = useState(false)
  const [verifyOpen, setVerifyOpen] = useState(false)
  const [name, setName] = useState("")
  const [website, setWebsite] = useState("")
  const [description, setDescription] = useState("")
  const [whatsapp, setWhatsapp] = useState("")
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (profile) {
      setName(profile.name || "")
      setWhatsapp(profile.whatsapp || "")
      setWebsite((profile as any).website || "")
      setAvatarPreview(profile.avatar_url || null)
    }
  }, [profile])

  const acceptedCount = applicants?.filter((a: any) => a.status === "accepted").length || 0

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 10MB", variant: "destructive" })
      return
    }
    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      let avatar_url = profile?.avatar_url || undefined
      if (avatarFile) {
        avatar_url = await uploadAvatar.mutateAsync(avatarFile)
      }
      await updateProfile.mutateAsync({ name, whatsapp, avatar_url, website } as any)
      toast({ title: "Profile updated!" })
      setEditing(false)
      setAvatarFile(null)
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  }

  const initials = (profile?.name || "O").slice(0, 2).toUpperCase()

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar type="company" />
      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8 max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-1">Organization Profile</h1>
            <p className="text-muted-foreground">Manage your organization details.</p>
          </motion.div>

          {/* Profile Card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-2xl bg-card border border-border p-6 mb-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-start gap-4">
                <div className="relative">
                  <Avatar className="h-16 w-16 rounded-2xl">
                    <AvatarImage src={avatarPreview || undefined} className="object-cover" />
                    <AvatarFallback className="rounded-2xl bg-primary/20 text-primary text-lg font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-lg font-semibold text-foreground">{profile?.name || "Organization"}</h2>
                    {(profile as any)?.is_verified && (
                      <BadgeCheck className="h-5 w-5 text-primary shrink-0" />
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 mt-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {profile?.email}</span>
                    {website && (
                      <a href={website.startsWith("http") ? website : `https://${website}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline">
                        <Globe className="h-3.5 w-3.5" /> {website}
                      </a>
                    )}
                  </div>
                </div>
              </div>
              {!editing && (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="rounded-xl border-border text-foreground gap-1.5" onClick={() => {
                    const url = `${window.location.origin}/company/${profile?.id}`
                    navigator.clipboard.writeText(url)
                    toast({ title: "Link copied!", description: "Public profile link copied to clipboard." })
                  }}>
                    <Share2 className="h-3.5 w-3.5" /> Share Public Profile
                  </Button>
                  <Button variant="outline" size="sm" className="rounded-xl border-border text-foreground gap-1.5" onClick={() => setEditing(true)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "Opportunities", value: String(opps?.length || 0) },
                { label: "Total Applicants", value: String(applicants?.length || 0) },
                { label: "Volunteers Selected", value: String(acceptedCount) },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl bg-muted p-4 text-center">
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Verification Status */}
          {(() => {
            const status = (profile as any)?.verification_status || "not_verified"
            if (status === "not_verified" && !(profile as any)?.is_verified) {
              return (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="rounded-2xl bg-card border border-border p-6 mb-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-foreground flex items-center gap-1.5">
                        <BadgeCheck className="h-5 w-5 text-muted-foreground" /> Get Verified
                      </h3>
                      <p className="text-sm text-muted-foreground mt-0.5">Show a verified badge on your profile to build trust.</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-xl border-border text-foreground gap-1.5"
                      onClick={() => setVerifyOpen(true)}
                    >
                      <BadgeCheck className="h-4 w-4" /> Get Verified
                    </Button>
                  </div>
                </motion.div>
              )
            }
            if (status === "pending") {
              return (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="rounded-2xl bg-card border border-primary/20 p-6 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Clock className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-foreground">Verification Pending</h3>
                      <p className="text-sm text-muted-foreground mt-0.5">Your verification request is under review. We'll update you soon.</p>
                    </div>
                  </div>
                </motion.div>
              )
            }
            // verified — badge is already shown in profile card header
            return null
          })()}

          <VerificationModal open={verifyOpen} onOpenChange={setVerifyOpen} />

          {/* Update Details */}
          {editing && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="rounded-2xl bg-card border border-border p-6">
              <h3 className="text-base font-semibold text-foreground mb-4">Update Details</h3>
              <form className="flex flex-col gap-4" onSubmit={handleSave}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="orgname" className="text-sm text-foreground">Organization Name</Label>
                    <Input id="orgname" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 rounded-xl h-10 bg-muted/50 border-border text-foreground" />
                  </div>
                  <div>
                    <Label htmlFor="whatsapp" className="text-sm text-foreground">WhatsApp Number (Private)</Label>
                    <Input id="whatsapp" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="+91 9876543210" className="mt-1 rounded-xl h-10 bg-muted/50 border-border text-foreground placeholder:text-muted-foreground" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="website" className="text-sm text-foreground">Website <span className="text-muted-foreground">(optional)</span></Label>
                  <Input id="website" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://yourorg.com" className="mt-1 rounded-xl h-10 bg-muted/50 border-border text-foreground placeholder:text-muted-foreground" />
                </div>
                <div>
                  <Label className="text-sm text-foreground">Profile Photo</Label>
                  {avatarPreview && avatarFile ? (
                    <div className="relative mt-1 rounded-xl overflow-hidden border border-border w-fit">
                      <img src={avatarPreview} alt="Preview" className="h-24 w-24 object-cover rounded-xl" />
                      <button type="button" onClick={() => { setAvatarFile(null); setAvatarPreview(profile?.avatar_url || null); if (fileRef.current) fileRef.current.value = ""; }} className="absolute top-1 right-1 h-6 w-6 rounded-full bg-background/80 flex items-center justify-center hover:bg-background transition-colors">
                        <X className="h-3 w-3 text-foreground" />
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileRef.current?.click()}
                      className="mt-1 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30 py-6 cursor-pointer hover:border-primary/50 transition-colors"
                    >
                      <Upload className="h-6 w-6 text-muted-foreground mb-1" />
                      <p className="text-sm text-muted-foreground">Click to upload logo</p>
                      <p className="text-xs text-muted-foreground mt-0.5">PNG, JPG up to 10MB</p>
                    </div>
                  )}
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                </div>
                <div className="flex gap-3 justify-end">
                  <Button type="button" variant="outline" className="rounded-xl border-border text-foreground" onClick={() => { setEditing(false); setAvatarFile(null); if (profile) { setName(profile.name || ""); setWhatsapp(profile.whatsapp || ""); setWebsite((profile as any).website || ""); setAvatarPreview(profile.avatar_url || null); } }}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={updateProfile.isPending || uploadAvatar.isPending} className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
                    {(updateProfile.isPending || uploadAvatar.isPending) ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
                  </Button>
                </div>
              </form>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  )
}

export default CompanyProfile

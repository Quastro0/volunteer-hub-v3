import { useState, useEffect, useRef } from "react"
import { motion } from "framer-motion"
import { UserCircle, Mail, MapPin, Calendar, Edit2, Loader2, Camera, Share2, Upload, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { useAuth } from "@/contexts/AuthContext"
import { useUpdateProfile, useUploadAvatar } from "@/hooks/useProfile"
import { useMyApplications } from "@/hooks/useApplications"
import { useSavedOpportunities } from "@/hooks/useSavedOpportunities"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"

const VolunteerProfile = () => {
  const { profile } = useAuth()
  const updateProfile = useUpdateProfile()
  const uploadAvatar = useUploadAvatar()
  const { data: applications } = useMyApplications()
  const { data: savedOpps } = useSavedOpportunities()
  const { toast } = useToast()
  const fileRef = useRef<HTMLInputElement>(null)

  const [editing, setEditing] = useState(false)
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [bio, setBio] = useState("")
  const [whatsapp, setWhatsapp] = useState("")
  const [availability, setAvailability] = useState("")
  const [experience, setExperience] = useState("")
  const [location, setLocation] = useState("")
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState("")

  useEffect(() => {
    if (profile) {
      setFirstName(profile.first_name || "")
      setLastName(profile.last_name || "")
      setBio(profile.bio || "")
      setWhatsapp(profile.whatsapp || "")
      setAvailability(profile.availability || "")
      setExperience(profile.experience || "")
      setLocation(profile.location || "")
      setAvatarPreview(profile.avatar_url || null)
      setSkills((profile as any).skills || [])
    }
  }, [profile])

  const acceptedCount = applications?.filter((a: any) => a.status === "accepted").length || 0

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
        setAvatarFile(null)
      }
      await updateProfile.mutateAsync({
        name: `${firstName} ${lastName}`.trim(),
        first_name: firstName,
        last_name: lastName,
        bio,
        whatsapp,
        availability,
        experience,
        location,
        avatar_url,
        skills,
      } as any)
      toast({ title: "Profile updated!" })
      setEditing(false)
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  }

  const joinedDate = profile?.created_at ? format(new Date(profile.created_at), "MMM yyyy") : ""
  const initials = `${(firstName || "V")[0]}${(lastName || "")[0] || ""}`.toUpperCase()

  const addSkill = () => {
    const trimmed = skillInput.trim()
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed])
    }
    setSkillInput("")
  }

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill))
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar type="volunteer" />
      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8 max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-1">Your Profile</h1>
            <p className="text-muted-foreground">Manage your volunteer profile information.</p>
          </motion.div>

          {/* Profile Card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-2xl bg-card border border-border p-6 mb-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="relative">
                <Avatar className="h-16 w-16 rounded-2xl">
                  {avatarPreview ? (
                    <AvatarImage src={avatarPreview} alt="Avatar" className="rounded-2xl object-cover" />
                  ) : null}
                  <AvatarFallback className="rounded-2xl bg-primary/20 text-primary text-lg font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-foreground">
                  {firstName || lastName ? `${firstName} ${lastName}`.trim() : profile?.name || "Volunteer"}
                </h2>
                <div className="flex flex-wrap gap-3 mt-1 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {profile?.email}</span>
                  {location && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {location}</span>}
                  {joinedDate && <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Joined {joinedDate}</span>}
                </div>
              </div>
              {!editing && (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="rounded-xl" onClick={() => {
                    const url = `${window.location.origin}/volunteer/${profile?.id}`
                    navigator.clipboard.writeText(url)
                    toast({ title: "Link copied!", description: "Public profile link copied to clipboard." })
                  }}>
                    <Share2 className="h-3.5 w-3.5 mr-1" /> Share Public Profile
                  </Button>
                  <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setEditing(true)}>
                    <Edit2 className="h-3.5 w-3.5 mr-1" /> Edit
                  </Button>
                </div>
              )}
            </div>

            {/* Skills */}
            <div className="mb-4">
              <p className="text-sm font-medium text-primary mb-2">Skills & Interests</p>
              <div className="flex flex-wrap gap-2">
                {skills.length > 0 ? skills.map((s) => (
                  <Badge key={s} variant="secondary" className="rounded-full text-xs">{s}</Badge>
                )) : (
                  <p className="text-sm text-muted-foreground">No skills added yet.</p>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "Applications", value: String(applications?.length || 0) },
                { label: "Events Participated", value: String(acceptedCount) },
                { label: "Saved", value: String(savedOpps?.length || 0) },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl bg-muted p-4 text-center">
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Update Form */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="rounded-2xl bg-card border border-border p-6">
            <h3 className="text-base font-semibold text-foreground mb-4">Update Information</h3>
            <form className="flex flex-col gap-4" onSubmit={handleSave}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="fname" className="text-sm text-foreground">First Name</Label>
                  <Input id="fname" value={firstName} onChange={(e) => setFirstName(e.target.value)} disabled={!editing} className="mt-1 rounded-xl h-10 bg-muted/50 border-border text-foreground" />
                </div>
                <div>
                  <Label htmlFor="lname" className="text-sm text-foreground">Last Name</Label>
                  <Input id="lname" value={lastName} onChange={(e) => setLastName(e.target.value)} disabled={!editing} className="mt-1 rounded-xl h-10 bg-muted/50 border-border text-foreground" />
                </div>
              </div>

              <div>
                <Label htmlFor="bio" className="text-sm text-foreground">Bio</Label>
                <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} disabled={!editing} placeholder="Tell us about yourself..." className="mt-1 rounded-xl bg-muted/50 border-border text-foreground min-h-[80px]" />
              </div>

              <div>
                <Label htmlFor="location" className="text-sm text-foreground">Location</Label>
                <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} disabled={!editing} placeholder="e.g. Mumbai, India" className="mt-1 rounded-xl h-10 bg-muted/50 border-border text-foreground" />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="whatsapp" className="text-sm text-foreground">WhatsApp Number <span className="text-muted-foreground">(private)</span></Label>
                  <Input id="whatsapp" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} disabled={!editing} placeholder="+91 9876543210" className="mt-1 rounded-xl h-10 bg-muted/50 border-border text-foreground" />
                </div>
                <div>
                  <Label htmlFor="availability" className="text-sm text-foreground">Availability</Label>
                  <Select value={availability} onValueChange={setAvailability} disabled={!editing}>
                    <SelectTrigger id="availability" className="mt-1 rounded-xl h-10 bg-muted/50 border-border text-foreground">
                      <SelectValue placeholder="Select availability" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekends">Weekends</SelectItem>
                      <SelectItem value="weekdays">Weekdays</SelectItem>
                      <SelectItem value="anytime">Anytime</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="experience" className="text-sm text-foreground">Experience</Label>
                <Input id="experience" value={experience} onChange={(e) => setExperience(e.target.value)} disabled={!editing} placeholder="e.g. 2 years of event volunteering" className="mt-1 rounded-xl h-10 bg-muted/50 border-border text-foreground" />
              </div>

              {editing && (
                <div>
                  <Label className="text-sm text-foreground">Skills & Interests</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }}
                      placeholder="Type a skill and press Enter (e.g. Event Management, First Aid, Photography, Teaching)"
                      className="rounded-xl h-10 bg-muted/50 border-border text-foreground"
                    />
                    <Button type="button" variant="outline" className="rounded-xl h-10 shrink-0" onClick={addSkill}>Add</Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {skills.map((s) => (
                      <Badge key={s} variant="secondary" className="rounded-full text-xs gap-1 pr-1">
                        {s}
                        <button type="button" onClick={() => removeSkill(s)} className="ml-1 h-4 w-4 rounded-full hover:bg-destructive/20 flex items-center justify-center">
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {editing && (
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
                      <p className="text-sm text-muted-foreground">Click to upload photo</p>
                      <p className="text-xs text-muted-foreground mt-0.5">PNG, JPG up to 10MB</p>
                    </div>
                  )}
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                </div>
              )}

              {editing && (
                <div className="flex gap-3 justify-end">
                  <Button type="button" variant="outline" className="rounded-xl" onClick={() => {
                    setEditing(false)
                    // Reset to profile values
                    if (profile) {
                      setFirstName(profile.first_name || "")
                      setLastName(profile.last_name || "")
                      setBio(profile.bio || "")
                      setWhatsapp(profile.whatsapp || "")
                      setAvailability(profile.availability || "")
                      setExperience(profile.experience || "")
                      setLocation(profile.location || "")
                      setAvatarPreview(profile.avatar_url || null)
                      setSkills((profile as any).skills || [])
                      setSkillInput("")
                      setAvatarFile(null)
                    }
                  }}>
                    Cancel
                  </Button>
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button type="submit" disabled={updateProfile.isPending || uploadAvatar.isPending} className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
                      {(updateProfile.isPending || uploadAvatar.isPending) ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                      Save Changes
                    </Button>
                  </motion.div>
                </div>
              )}
            </form>
          </motion.div>
        </div>
      </main>
    </div>
  )
}

export default VolunteerProfile

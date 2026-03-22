import { useParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { motion } from "framer-motion"
import { MapPin, Calendar, Loader2, UserCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { supabase } from "@/integrations/supabase/client"
import { format } from "date-fns"

function usePublicVolunteerProfile(id: string | undefined) {
  return useQuery({
    queryKey: ["public-volunteer", id],
    queryFn: async () => {
      if (!id) throw new Error("No id")
      const { data, error } = await supabase
        .from("users")
        .select("id, name, first_name, last_name, bio, avatar_url, location, availability, experience, created_at, role, skills")
        .eq("id", id)
        .eq("role", "volunteer")
        .single()
      if (error) throw error
      return data
    },
    enabled: !!id,
  })
}

function useVolunteerParticipatedEvents(id: string | undefined) {
  return useQuery({
    queryKey: ["public-volunteer-events-list", id],
    queryFn: async () => {
      if (!id) return []
      const { data, error } = await supabase
        .from("applications")
        .select("id, status, opportunities(id, title, date, company)")
        .eq("volunteer_id", id)
        .eq("status", "accepted")
      if (error) return []
      return data || []
    },
    enabled: !!id,
  })
}

const PublicVolunteerProfile = () => {
  const { id } = useParams()
  const { data: profile, isLoading, error } = usePublicVolunteerProfile(id)
  const { data: events } = useVolunteerParticipatedEvents(id)

  const skills: string[] = (profile as any)?.skills || []

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32">
          <UserCircle className="h-16 w-16 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold text-foreground">Profile not found</h2>
          <p className="text-muted-foreground mt-1">This volunteer profile doesn't exist.</p>
        </div>
        <Footer />
      </div>
    )
  }

  const displayName = profile.first_name || profile.last_name
    ? `${profile.first_name || ""} ${profile.last_name || ""}`.trim()
    : profile.name || "Volunteer"
  const initials = displayName.slice(0, 2).toUpperCase()
  const joinedDate = profile.created_at ? format(new Date(profile.created_at), "MMM yyyy") : ""

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-card border border-border p-8">
          <div className="flex flex-col items-center text-center mb-6">
            <Avatar className="h-24 w-24 rounded-2xl mb-4">
              {profile.avatar_url ? (
                <AvatarImage src={profile.avatar_url} alt={displayName} className="rounded-2xl object-cover" />
              ) : null}
              <AvatarFallback className="rounded-2xl bg-primary/20 text-primary text-2xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <h1 className="text-2xl font-bold text-foreground">{displayName}</h1>
            <div className="flex flex-wrap gap-3 mt-2 text-sm text-muted-foreground justify-center">
              {profile.location && (
                <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {profile.location}</span>
              )}
              {joinedDate && (
                <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Joined {joinedDate}</span>
              )}
            </div>
          </div>

          {profile.bio && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-primary mb-1">About</h3>
              <p className="text-sm text-muted-foreground">{profile.bio}</p>
            </div>
          )}

          {profile.availability && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-primary mb-1">Availability</h3>
              <p className="text-sm text-muted-foreground capitalize">{profile.availability}</p>
            </div>
          )}

          {profile.experience && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-primary mb-1">Experience</h3>
              <p className="text-sm text-muted-foreground">{profile.experience}</p>
            </div>
          )}

          <div className="mb-6">
            <h3 className="text-sm font-medium text-primary mb-2">Skills & Interests</h3>
            <div className="flex flex-wrap gap-2">
              {skills.length > 0 ? skills.map((s) => (
                <Badge key={s} variant="secondary" className="rounded-full text-xs">{s}</Badge>
              )) : (
                <p className="text-sm text-muted-foreground">No skills added yet.</p>
              )}
            </div>
          </div>

          {/* Events Participated */}
          {events && events.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-primary mb-2">Events Participated</h3>
              <div className="space-y-2">
                {events.map((app: any) => (
                  <div key={app.id} className="rounded-xl bg-muted p-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">{app.opportunities?.title || "Untitled Event"}</p>
                      <p className="text-xs text-muted-foreground">{app.opportunities?.company}</p>
                    </div>
                    {app.opportunities?.date && (
                      <span className="text-xs text-muted-foreground">{format(new Date(app.opportunities.date), "MMM dd, yyyy")}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-muted p-4 text-center">
              <p className="text-2xl font-bold text-foreground">{events?.length || 0}</p>
              <p className="text-xs text-muted-foreground">Events Participated</p>
            </div>
            <div className="rounded-xl bg-muted p-4 text-center">
              <p className="text-2xl font-bold text-foreground capitalize">{profile.availability || "—"}</p>
              <p className="text-xs text-muted-foreground">Availability</p>
            </div>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  )
}

export default PublicVolunteerProfile

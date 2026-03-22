import { useParams, Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { motion } from "framer-motion"
import { Building2, Loader2, BadgeCheck } from "lucide-react"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { supabase } from "@/integrations/supabase/client"
import { format } from "date-fns"

function usePublicCompanyProfile(id: string | undefined) {
  return useQuery({
    queryKey: ["public-company", id],
    queryFn: async () => {
      if (!id) throw new Error("No id")
      const { data, error } = await supabase
        .from("users")
        .select("id, name, avatar_url, bio, created_at, role, is_verified")
        .eq("id", id)
        .eq("role", "organization")
        .single()
      if (error) throw error
      return data
    },
    enabled: !!id,
  })
}

function useCompanyOpportunities(id: string | undefined) {
  return useQuery({
    queryKey: ["public-company-opps-list", id],
    queryFn: async () => {
      if (!id) return []
      const { data, error } = await supabase
        .from("opportunities")
        .select("id, title, date, location, category")
        .eq("organization_id", id)
        .order("created_at", { ascending: false })
      if (error) return []
      return data || []
    },
    enabled: !!id,
  })
}

const PublicCompanyProfile = () => {
  const { id } = useParams()
  const { data: profile, isLoading, error } = usePublicCompanyProfile(id)
  const { data: opportunities } = useCompanyOpportunities(id)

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
          <Building2 className="h-16 w-16 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold text-foreground">Organization not found</h2>
          <p className="text-muted-foreground mt-1">This organization profile doesn't exist.</p>
        </div>
        <Footer />
      </div>
    )
  }

  const initials = (profile.name || "O").slice(0, 2).toUpperCase()

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-card border border-border p-8">
          <div className="flex flex-col items-center text-center mb-6">
            <Avatar className="h-24 w-24 rounded-2xl mb-4">
              {profile.avatar_url ? (
                <AvatarImage src={profile.avatar_url} alt={profile.name || "Organization"} className="rounded-2xl object-cover" />
              ) : null}
              <AvatarFallback className="rounded-2xl bg-primary/20 text-primary text-2xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex items-center gap-1.5">
              <h1 className="text-2xl font-bold text-foreground">{profile.name || "Organization"}</h1>
              {profile.is_verified && (
                <BadgeCheck className="h-6 w-6 text-primary shrink-0" />
              )}
            </div>
          </div>

          {profile.bio && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-primary mb-1">About</h3>
              <p className="text-sm text-muted-foreground">{profile.bio}</p>
            </div>
          )}

          {/* Events Organized */}
          {opportunities && opportunities.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-primary mb-2">Events Organized</h3>
              <div className="space-y-2">
                {opportunities.map((opp: any) => (
                  <Link key={opp.id} to={`/opportunities/${opp.id}`} className="block">
                    <div className="rounded-xl bg-muted p-3 flex items-center justify-between hover:bg-muted/80 transition-colors">
                      <div>
                        <p className="text-sm font-medium text-foreground">{opp.title || "Untitled"}</p>
                        <p className="text-xs text-muted-foreground">{opp.location} · {opp.category}</p>
                      </div>
                      {opp.date && (
                        <span className="text-xs text-muted-foreground">{format(new Date(opp.date), "MMM dd, yyyy")}</span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-muted p-4 text-center">
              <p className="text-2xl font-bold text-foreground">{opportunities?.length || 0}</p>
              <p className="text-xs text-muted-foreground">Opportunities Posted</p>
            </div>
            <div className="rounded-xl bg-muted p-4 text-center">
              <p className="text-2xl font-bold text-foreground">Active</p>
              <p className="text-xs text-muted-foreground">Status</p>
            </div>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  )
}

export default PublicCompanyProfile

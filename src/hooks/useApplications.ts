import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { supabase } from "@/integrations/supabase/client"
import { useAuth } from "@/contexts/AuthContext"

export function useMyApplications() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ["my-applications", user?.id],
    queryFn: async () => {
      if (!user) throw new Error("Not auth")
      const { data, error } = await supabase
        .from("applications")
        .select("*, opportunities(*)")
        .eq("volunteer_id", user.id)
        .order("created_at", { ascending: false })
      if (error) throw error
      return data
    },
    enabled: !!user,
  })
}

export function useApplyToOpportunity() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async ({ opportunityId, message }: { opportunityId: string; message?: string }) => {
      if (!user) throw new Error("Not auth")
      const { error } = await supabase.from("applications").insert({
        opportunity_id: opportunityId,
        volunteer_id: user.id,
        status: "pending",
        message: message || null,
      })
      if (error) throw error
      // Applicant count is now auto-synced by database trigger
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-applications"] })
      queryClient.invalidateQueries({ queryKey: ["has-applied"] })
      queryClient.invalidateQueries({ queryKey: ["opportunities"] })
      queryClient.invalidateQueries({ queryKey: ["my-opportunities"] })
      queryClient.invalidateQueries({ queryKey: ["applicant-count"] })
      queryClient.invalidateQueries({ queryKey: ["opportunity"] })
    },
  })
}

export function useHasApplied(opportunityId: string | undefined) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ["has-applied", user?.id, opportunityId],
    queryFn: async () => {
      if (!user || !opportunityId) return false
      const { data } = await supabase
        .from("applications")
        .select("id")
        .eq("volunteer_id", user.id)
        .eq("opportunity_id", opportunityId)
        .maybeSingle()
      return !!data
    },
    enabled: !!user && !!opportunityId,
  })
}

// Company side: get applicants for all my opportunities
export function useCompanyApplicants() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ["company-applicants", user?.id],
    queryFn: async () => {
      if (!user) throw new Error("Not auth")
      // Get my opportunity IDs first
      const { data: opps } = await supabase
        .from("opportunities")
        .select("id")
        .eq("organization_id", user.id)
      if (!opps || opps.length === 0) return []
      const oppIds = opps.map((o) => o.id)
      const { data, error } = await supabase
        .from("applications")
        .select("*, opportunities(title), users!applications_volunteer_fkey(id, name, email, whatsapp, skills, avatar_url)")
        .in("opportunity_id", oppIds)
        .order("created_at", { ascending: false })
      if (error) throw error
      return data
    },
    enabled: !!user,
  })
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from("applications")
        .update({ status })
        .eq("id", id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["company-applicants"] })
    },
  })
}

// Count applicants for a specific opportunity
export function useOpportunityApplicantCount(opportunityId: string | undefined) {
  return useQuery({
    queryKey: ["applicant-count", opportunityId],
    queryFn: async () => {
      if (!opportunityId) return 0
      const { data, error } = await supabase.rpc("get_applicant_count", { opp_id: opportunityId })
      if (error) throw error
      return data || 0
    },
    enabled: !!opportunityId,
  })
}

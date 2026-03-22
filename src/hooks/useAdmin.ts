import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { supabase } from "@/integrations/supabase/client"
import { useAuth } from "@/contexts/AuthContext"

export function useIsAdmin() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ["is-admin", user?.id],
    queryFn: async () => {
      if (!user) return false
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle()
      return !!data
    },
    enabled: !!user,
  })
}

export function useAdminStats() {
  return useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_get_stats")
      if (error) throw error
      return data as {
        total_opportunities: number
        active_opportunities: number
        closed_opportunities: number
        total_applications: number
        pending_verifications: number
        verified_orgs: number
        total_volunteers: number
        total_organizations: number
      }
    },
  })
}

export function useAdminPendingVerifications() {
  return useQuery({
    queryKey: ["admin-pending-verifications"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_get_pending_verifications")
      if (error) throw error
      return (data as any[]) || []
    },
  })
}

export function useAdminVerifiedOrgs() {
  return useQuery({
    queryKey: ["admin-verified-orgs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("users")
        .select("id, name, email, avatar_url, location, is_verified, created_at")
        .eq("role", "organization")
        .eq("is_verified", true)
        .order("created_at", { ascending: false })
        .limit(10)
      if (error) throw error
      return data || []
    },
  })
}

export function useAdminUpdateVerification() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ userId, status, isVerified }: { userId: string; status: string; isVerified: boolean }) => {
      const { error } = await supabase.rpc("admin_update_verification", {
        _target_user_id: userId,
        _status: status,
        _is_verified: isVerified,
      })
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-pending-verifications"] })
      qc.invalidateQueries({ queryKey: ["admin-stats"] })
    },
  })
}

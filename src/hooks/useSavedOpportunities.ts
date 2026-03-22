import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { supabase } from "@/integrations/supabase/client"
import { useAuth } from "@/contexts/AuthContext"

export function useSavedOpportunities() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ["saved-opportunities", user?.id],
    queryFn: async () => {
      if (!user) throw new Error("Not auth")
      const { data, error } = await supabase
        .from("saved_opportunities")
        .select("*, opportunities(*)")
        .eq("volunteer_id", user.id)
        .order("created_at", { ascending: false })
      if (error) throw error
      return data
    },
    enabled: !!user,
  })
}

export function useIsSaved(opportunityId: string | undefined) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ["is-saved", user?.id, opportunityId],
    queryFn: async () => {
      if (!user || !opportunityId) return false
      const { data } = await supabase
        .from("saved_opportunities")
        .select("id")
        .eq("volunteer_id", user.id)
        .eq("opportunity_id", opportunityId)
        .maybeSingle()
      return !!data
    },
    enabled: !!user && !!opportunityId,
  })
}

export function useToggleSave() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async ({ opportunityId, isSaved }: { opportunityId: string; isSaved: boolean }) => {
      if (!user) throw new Error("Not auth")
      if (isSaved) {
        const { error } = await supabase
          .from("saved_opportunities")
          .delete()
          .eq("volunteer_id", user.id)
          .eq("opportunity_id", opportunityId)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from("saved_opportunities")
          .insert({ volunteer_id: user.id, opportunity_id: opportunityId })
        if (error) throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-opportunities"] })
      queryClient.invalidateQueries({ queryKey: ["is-saved"] })
    },
  })
}

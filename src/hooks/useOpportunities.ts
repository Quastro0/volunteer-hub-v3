import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { supabase } from "@/integrations/supabase/client"
import { useAuth } from "@/contexts/AuthContext"
import { getDefaultImage } from "@/lib/category-images"

export interface OpportunityRow {
  id: string
  title: string | null
  company: string | null
  description: string | null
  location: string | null
  date: string | null
  category: string | null
  amount: string | null
  image_url: string | null
  slots: number | null
  applicants: number | null
  organization_id: string | null
  created_at: string
  status: string
}

// Map DB row to UI-friendly format
export function mapOpportunity(row: OpportunityRow) {
  const category = (row.category || "community") as "concerts" | "festivals" | "ngos" | "corporate" | "community"
  return {
    id: row.id,
    title: row.title || "Untitled",
    company: row.company || "Unknown",
    description: row.description || "",
    location: row.location || "Remote",
    date: row.date ? new Date(row.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "",
    rawDate: row.date || "",
    category,
    paid: !!row.amount,
    amount: row.amount || undefined,
    image: row.image_url || getDefaultImage(category),
    slots: row.slots || 0,
    applicants: row.applicants || 0,
    organization_id: row.organization_id,
    status: row.status === "closed" || (row.date && new Date(row.date) < new Date(new Date().toDateString())) ? "closed" : "active",
  }
}

export function useCloseOpportunity() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("opportunities")
        .update({ status: "closed" })
        .eq("id", id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] })
      queryClient.invalidateQueries({ queryKey: ["my-opportunities"] })
      queryClient.invalidateQueries({ queryKey: ["opportunity"] })
    },
  })
}

export function useOpportunities() {
  return useQuery({
    queryKey: ["opportunities"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("opportunities")
        .select("*, applications(count), users!opportunities_org_fkey(is_verified)")
        .order("created_at", { ascending: false })
      if (error) throw error
      return (data as any[]).map((row) => {
        const mapped = mapOpportunity(row as OpportunityRow)
        const liveCount = row.applications?.[0]?.count ?? row.applicants ?? 0
        const isVerified = row.users?.is_verified ?? false
        return { ...mapped, applicants: liveCount, is_verified: isVerified }
      })
    },
  })
}

export function useOpportunity(id: string | undefined) {
  return useQuery({
    queryKey: ["opportunity", id],
    queryFn: async () => {
      if (!id) throw new Error("No id")
      const { data, error } = await supabase
        .from("opportunities")
        .select("*")
        .eq("id", id)
        .single()
      if (error) throw error
      return mapOpportunity(data as OpportunityRow)
    },
    enabled: !!id,
  })
}

export function useMyOpportunities() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ["my-opportunities", user?.id],
    queryFn: async () => {
      if (!user) throw new Error("Not authenticated")
      const { data, error } = await supabase
        .from("opportunities")
        .select("*, applications(count), users!opportunities_org_fkey(is_verified)")
        .eq("organization_id", user.id)
        .order("created_at", { ascending: false })
      if (error) throw error
      return (data as any[]).map((row) => {
        const mapped = mapOpportunity(row as OpportunityRow)
        const liveCount = row.applications?.[0]?.count ?? row.applicants ?? 0
        const isVerified = row.users?.is_verified ?? false
        return { ...mapped, applicants: liveCount, is_verified: isVerified }
      })
    },
    enabled: !!user,
  })
}

export function useCreateOpportunity() {
  const queryClient = useQueryClient()
  const { user, profile } = useAuth()

  return useMutation({
    mutationFn: async (opp: {
      title: string
      description: string
      location: string
      date: string
      amount: string | null
      slots: number
      category: string
      image_url?: string
    }) => {
      if (!user) throw new Error("Not authenticated")
      const { error } = await supabase.from("opportunities").insert({
        ...opp,
        organization_id: user.id,
        company: profile?.name || "My Organization",
        applicants: 0,
      })
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] })
      queryClient.invalidateQueries({ queryKey: ["my-opportunities"] })
    },
  })
}

export function useUpdateOpportunity() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...updates }: {
      id: string
      title?: string
      description?: string
      location?: string
      date?: string
      amount?: string | null
      slots?: number
      category?: string
    }) => {
      const { error } = await supabase.from("opportunities").update(updates).eq("id", id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] })
      queryClient.invalidateQueries({ queryKey: ["my-opportunities"] })
      queryClient.invalidateQueries({ queryKey: ["opportunity"] })
    },
  })
}

export function useDeleteOpportunity() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("opportunities").delete().eq("id", id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] })
      queryClient.invalidateQueries({ queryKey: ["my-opportunities"] })
    },
  })
}

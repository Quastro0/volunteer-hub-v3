import { useMutation, useQueryClient } from "@tanstack/react-query"
import { supabase } from "@/integrations/supabase/client"
import { useAuth } from "@/contexts/AuthContext"

export function useUpdateProfile() {
  const { user, refreshProfile } = useAuth()
  return useMutation({
    mutationFn: async (updates: {
      name?: string
      first_name?: string
      last_name?: string
      bio?: string
      whatsapp?: string
      availability?: string
      experience?: string
      avatar_url?: string
      location?: string
      website?: string
      skills?: string[]
    }) => {
      if (!user) throw new Error("Not auth")
      const { error } = await supabase
        .from("users")
        .update(updates)
        .eq("id", user.id)
      if (error) throw error
    },
    onSuccess: () => {
      refreshProfile()
    },
  })
}

export function useUploadAvatar() {
  const { user } = useAuth()
  return useMutation({
    mutationFn: async (file: File) => {
      if (!user) throw new Error("Not auth")
      const ext = file.name.split(".").pop()
      const path = `${user.id}/avatar.${ext}`
      const { error } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true })
      if (error) throw error
      const { data } = supabase.storage.from("avatars").getPublicUrl(path)
      return data.publicUrl
    },
  })
}

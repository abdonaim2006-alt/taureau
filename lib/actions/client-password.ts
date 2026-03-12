"use server"

import { createClient } from "@supabase/supabase-js"

// Use service role key for admin operations
const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

export async function getClients() {
  try {
    const { data: clients, error } = await supabaseAdmin
      .from("profiles")
      .select("id, email, nom, created_at")
      .eq("role", "client")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching clients:", error)
      return { error: error.message }
    }

    return {
      success: true,
      clients: clients || [],
    }
  } catch (error: any) {
    console.error("Error fetching clients:", error)
    return { error: error.message || "Une erreur est survenue" }
  }
}

export async function regenerateClientPassword(clientId: string, newPassword: string) {
  try {
    // Get the client's email first
    const { data: client, error: clientError } = await supabaseAdmin
      .from("profiles")
      .select("email")
      .eq("id", clientId)
      .single()

    if (clientError || !client) {
      return { error: "Client non trouvé" }
    }

    // Update the password in Supabase Auth
    const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(clientId, { password: newPassword })

    if (authError) {
      console.error("Auth error:", authError)
      return { error: authError.message }
    }

    return {
      success: true,
      message: "Mot de passe mis à jour avec succès",
      newPassword: newPassword,
      clientEmail: client.email,
    }
  } catch (error: any) {
    console.error("Error updating client password:", error)
    return { error: error.message || "Une erreur est survenue" }
  }
}

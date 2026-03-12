"use server"

import { createClient } from "@supabase/supabase-js"

// Use service role key for admin operations
const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

export async function setupAdminUser() {
  try {
    // First, clean up any existing orphaned profile
    await supabaseAdmin.from("profiles").delete().eq("email", "admin@taureau.com")

    // Create the admin user using the admin client
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: "admin@taureau.com",
      password: "admin123",
      email_confirm: true,
      user_metadata: {
        nom: "Administrateur Taureau",
        role: "admin",
      },
    })

    if (authError) {
      console.error("Auth error:", authError)
      return { error: authError.message }
    }

    // Create the profile record
    const { error: profileError } = await supabaseAdmin.from("profiles").insert({
      id: authData.user.id,
      email: "admin@taureau.com",
      nom: "Administrateur Taureau",
      role: "admin",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })

    if (profileError) {
      console.error("Profile error:", profileError)
      return { error: profileError.message }
    }

    return {
      success: true,
      message: "Admin user created successfully",
      credentials: {
        email: "admin@taureau.com",
        password: "admin123",
        userId: authData.user.id,
      },
    }
  } catch (error: any) {
    console.error("Error setting up admin user:", error)
    return { error: error.message || "An error occurred" }
  }
}

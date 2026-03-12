"use server"

import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

export async function createAdminUser() {
  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options)
            })
          } catch {
            // Cookies can throw in edge environments
          }
        },
      },
    }
  )

  try {
    // First, delete the existing profile if it exists
    await supabase.from("profiles").delete().eq("email", "admin@taureau.com")

    // Create the user in auth.users with the specific ID
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: "admin@taureau.com",
      password: "admin123", // You can change this password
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

    // Create the profile with the correct user ID
    const { error: profileError } = await supabase.from("profiles").insert({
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
      message: "Compte administrateur créé avec succès",
      credentials: {
        email: "admin@taureau.com",
        password: "admin123",
        userId: authData.user.id,
      },
    }
  } catch (error: any) {
    console.error("Error creating admin user:", error)
    return { error: error.message || "Une erreur est survenue" }
  }
}

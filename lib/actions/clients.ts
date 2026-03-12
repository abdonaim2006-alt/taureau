"use server"

import { createClient } from "@supabase/supabase-js"
import { revalidatePath } from "next/cache"

// Use service role key for admin operations
const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

export async function createClientAccount(formData: FormData) {
  const email = formData.get("email") as string
  const nom = formData.get("nom") as string
  const telephone = formData.get("telephone") as string
  const password = (formData.get("password") as string) || generateRandomPassword()

  try {
    console.log("Creating user with email:", email)

    // Create the user in auth.users using admin client
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { nom, telephone },
    })

    if (authError) {
      console.error("Auth error:", authError)
      return { error: authError.message }
    }

    console.log("User created with ID:", authData.user.id)

    // Check if profile already exists
    const { data: existingProfile } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("id", authData.user.id)
      .single()

    console.log("Existing profile:", existingProfile)

    // Create or update the profile in public.profiles using admin client
    const { error: profileError } = await supabaseAdmin.from("profiles").upsert(
      {
        id: authData.user.id,
        email,
        nom,
        role: "client",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "id",
      },
    )

    if (profileError) {
      console.error("Profile error:", profileError)
      return { error: profileError.message }
    }

    console.log("Profile created/updated successfully")

    revalidatePath("/clients")
    return {
      success: true,
      message: "Compte client créé avec succès",
      user: {
        id: authData.user.id,
        email,
        nom,
        password: password,
      },
    }
  } catch (error: any) {
    console.error("Error creating client account:", error)
    return { error: error.message || "Une erreur est survenue lors de la création du compte" }
  }
}

// Helper function to generate a random password
function generateRandomPassword() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*"
  let password = ""
  for (let i = 0; i < 10; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return password
}

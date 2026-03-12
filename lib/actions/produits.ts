"use server"

import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { revalidatePath } from "next/cache"
import { createServerActionClient } from "@supabase/ssr" // Declaring the variable before using it

export async function createProduit(formData: FormData) {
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

  const nom = formData.get("nom") as string
  const description = formData.get("description") as string
  const imagesJson = formData.get("images") as string

  const images = imagesJson ? JSON.parse(imagesJson) : []

  const slug = nom
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove accents
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")

  const { error } = await supabase.from("produits").insert({
    nom,
    slug,
    description,
    images,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/produits")
  return { success: true }
}

export async function updateProduit(id: number, formData: FormData) {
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

  const nom = formData.get("nom") as string
  const description = formData.get("description") as string
  const imagesJson = formData.get("images") as string

  const images = imagesJson ? JSON.parse(imagesJson) : []

  const slug = nom
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove accents
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")

  const { error } = await supabase
    .from("produits")
    .update({
      nom,
      slug,
      description,
      images,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/produits")
  return { success: true }
}

export async function deleteProduit(id: number) {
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

  const { error } = await supabase.from("produits").delete().eq("id", id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/produits")
  return { success: true }
}

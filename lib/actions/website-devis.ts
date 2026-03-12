"use server"

import { createClient } from "@supabase/supabase-js"
import { revalidatePath } from "next/cache"

const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

export async function getWebsiteDevis() {
  try {
    const { data, error } = await supabaseAdmin
      .from("devis")
      .select(
        `
        id,
        tracking_number,
        name,
        email,
        telephone,
        nom,
        quantite,
        dimensions,
        description,
        pelliculage,
        statut,
        date_creation,
        is_confirmed,
        produit_id,
        produits:produit_id (
          id,
          nom
        )
      `,
      )
      .eq("is_devis", 1)
      .eq("is_confirmed", 0)
      .order("date_creation", { ascending: false })

    if (error) throw error

    return { data: data || [] }
  } catch (error) {
    console.error("Error fetching website devis:", error)
    return { data: [], error: "Erreur lors de la récupération des devis" }
  }
}

export async function confirmWebsiteDevis(devisId: number) {
  try {
    const { error } = await supabaseAdmin
      .from("devis")
      .update({
        is_confirmed: 1,
        statut: "Nouveau",
        updated_at: new Date().toISOString(),
      })
      .eq("id", devisId)

    if (error) throw error

    revalidatePath("/admin/website-devis")

    return { success: true, message: "Devis confirmé avec succès" }
  } catch (error) {
    console.error("Error confirming devis:", error)
    return { success: false, error: "Erreur lors de la confirmation du devis" }
  }
}

export async function rejectWebsiteDevis(devisId: number) {
  try {
    const { error } = await supabaseAdmin
      .from("devis")
      .update({
        is_not_confirmed: 1,
        updated_at: new Date().toISOString(),
      })
      .eq("id", devisId)

    if (error) throw error

    revalidatePath("/admin/website-devis")

    return { success: true, message: "Devis rejeté avec succès" }
  } catch (error) {
    console.error("Error rejecting devis:", error)
    return { success: false, error: "Erreur lors du rejet du devis" }
  }
}

export async function getWebsiteDevisPaginated(page = 1, limit = 10, search = "") {
  try {
    const offset = (page - 1) * limit

    let query = supabaseAdmin
      .from("devis")
      .select(
        `
        id,
        tracking_number,
        name,
        email,
        telephone,
        nom,
        quantite,
        dimensions,
        description,
        pelliculage,
        statut,
        date_creation,
        is_confirmed,
        is_not_confirmed,
        produit_id,
        produits:produit_id (
          id,
          nom
        )
      `,
        { count: "exact" },
      )
      .eq("is_devis", 1)
      .eq("is_confirmed", 0)
      .eq("is_not_confirmed", 0)
      .order("date_creation", { ascending: false })

    if (search) {
      query = query.or(
        `tracking_number.ilike.%${search}%,name.ilike.%${search}%,email.ilike.%${search}%,nom.ilike.%${search}%`,
      )
    }

    const { data, error, count } = await query.range(offset, offset + limit - 1)

    if (error) throw error

    return {
      data: data || [],
      count: count || 0,
      page,
      limit,
      totalPages: Math.ceil((count || 0) / limit),
    }
  } catch (error) {
    console.error("Error fetching paginated website devis:", error)
    return { data: [], count: 0, page: 1, limit, totalPages: 0, error: "Erreur lors de la récupération" }
  }
}

export async function getWebsiteDevisDetail(devisId: number) {
  try {
    const { data, error } = await supabaseAdmin
      .from("devis")
      .select(
        `
        id,
        tracking_number,
        name,
        email,
        telephone,
        nom,
        quantite,
        dimensions,
        description,
        pelliculage,
        statut,
        date_creation,
        is_confirmed,
        is_not_confirmed,
        is_devis,
        produit_id,
        images,
        produits:produit_id (
          id,
          nom
        )
      `,
      )
      .eq("id", devisId)
      .single()

    if (error) throw error

    return { data }
  } catch (error) {
    console.error("Error fetching devis detail:", error)
    return { data: null, error: "Erreur lors de la récupération du devis" }
  }
}

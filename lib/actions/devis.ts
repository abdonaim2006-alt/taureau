"use server"

import { createClient } from "@supabase/supabase-js"
import { revalidatePath } from "next/cache"
import { DEVIS_STATUSES } from "@/lib/types"

// Use service role key for admin operations
const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

// Function to get product info based on product name and ID
const getProductInfo = async (productId: number) => {
  const { data: product } = await supabaseAdmin.from("produits").select("nom").eq("id", productId).single()

  if (product) {
    const name = product.nom.toLowerCase()

    if (name.includes("boîte") || name.includes("boite") || name.includes("luxe")) {
      return { min: 50, requiresPelliculage: false, displayName: "boîtes de luxe" }
    } else if (name.includes("étui") || name.includes("etui")) {
      return { min: 50, requiresPelliculage: true, displayName: "étuis" }
    } else if (name.includes("étiquette") || name.includes("etiquette")) {
      return { min: 10000, requiresPelliculage: false, displayName: "étiquettes" }
    }
  }

  // Fallback to ID-based mapping
  switch (productId) {
    case 1:
      return { min: 50, requiresPelliculage: false, displayName: "boîtes de luxe" }
    case 2:
      return { min: 50, requiresPelliculage: true, displayName: "étuis" }
    case 3:
      return { min: 10000, requiresPelliculage: false, displayName: "étiquettes" }
    default:
      return { min: 1, requiresPelliculage: false, displayName: "produit" }
  }
}

export async function createDevis(formData: FormData) {
  const userId = formData.get("userId") as string
  const produitId = Number.parseInt(formData.get("produitId") as string)
  const dimensions = formData.get("dimensions") as string
  const quantite = Number.parseInt(formData.get("quantite") as string)
  const description = formData.get("description") as string
  const statut = (formData.get("statut") as string) || "Nouveau"
  const pelliculage = formData.get("pelliculage") as string
  const name = formData.get("name") as string
  const imagesFormValue = formData.get("images")
  const imagesJson = imagesFormValue ? String(imagesFormValue) : null

  console.log("[v0] Form data received:")
  console.log("[v0] name:", name)
  console.log("[v0] imagesJson type:", typeof imagesJson)
  console.log("[v0] imagesJson value:", imagesJson)

  // Get product info
  const productInfo = await getProductInfo(produitId)

  // Validate minimum quantities
  if (quantite < productInfo.min) {
    return { error: `La quantité minimale pour les ${productInfo.displayName} est de ${productInfo.min}` }
  }

  // Validate pelliculage for products that require it
  if (productInfo.requiresPelliculage && !pelliculage) {
    return { error: `Le pelliculage est requis pour les ${productInfo.displayName}` }
  }

  try {
    // Get client information
    const { data: clientData, error: clientError } = await supabaseAdmin
      .from("profiles")
      .select("nom, email")
      .eq("id", userId)
      .single()

    if (clientError) {
      console.error("Client error:", clientError)
      return { error: clientError.message }
    }

    // Prepare devis data
    const devisData: any = {
      user_id: userId,
      produit_id: produitId,
      dimensions,
      quantite,
      description,
      statut,
      date_creation: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    if (name && name.trim()) {
      devisData.name = name.trim()
      console.log("[v0] Added name to devis data:", devisData.name)
    }

    if (
      imagesJson &&
      imagesJson.trim() &&
      imagesJson !== "null" &&
      imagesJson !== "undefined" &&
      imagesJson !== "[object File]" &&
      !imagesJson.includes("[object File]")
    ) {
      try {
        console.log("[v0] Attempting to parse images JSON...")
        const images = JSON.parse(imagesJson)
        console.log("[v0] Parsed images:", images)

        if (Array.isArray(images) && images.length > 0) {
          devisData.images = images
          console.log("[v0] Added images to devis data:", devisData.images)
        }
      } catch (error) {
        console.error("[v0] Error parsing images JSON:", error)
        console.error("[v0] Raw imagesJson value:", imagesJson)
        // Don't return error, just continue without images
      }
    } else if (imagesJson && (imagesJson === "[object File]" || imagesJson.includes("[object File]"))) {
      console.log("[v0] Detected [object File] - skipping image processing")
    }

    // Add pelliculage if provided and required
    if (productInfo.requiresPelliculage && pelliculage) {
      devisData.pelliculage = pelliculage
    }

    // Create the devis
    const { data: devisResult, error: devisError } = await supabaseAdmin.from("devis").insert(devisData).select()

    if (devisError) {
      console.error("Devis error:", devisError)
      return { error: devisError.message }
    }

    revalidatePath("/devis")
    return {
      success: true,
      message: "Devis créé avec succès",
      devisId: devisResult[0].id,
    }
  } catch (error: any) {
    console.error("Error creating devis:", error)
    return { error: error.message || "Une erreur est survenue lors de la création du devis" }
  }
}

export async function updateDevisStatus(devisId: number, status: string) {
  try {
    const { data: currentDevis, error: fetchError } = await supabaseAdmin
      .from("devis")
      .select("statut")
      .eq("id", devisId)
      .single()

    if (fetchError) throw fetchError

    const currentStatus = currentDevis.statut || "Nouveau"

    const currentIndex = DEVIS_STATUSES.indexOf(currentStatus as any)
    const targetIndex = DEVIS_STATUSES.indexOf(status as any)

    // Check if status exists in valid statuses
    if (targetIndex === -1) {
      return {
        success: false,
        error: "Statut invalide",
      }
    }

    // Prevent backwards progression
    if (targetIndex < currentIndex) {
      return {
        success: false,
        error: `Impossible de revenir en arrière. Le statut actuel est "${currentStatus}" et ne peut pas être changé vers "${status}".`,
      }
    }

    // Prevent skipping statuses (must go in order)
    if (targetIndex > currentIndex + 1) {
      const nextStatus = DEVIS_STATUSES[currentIndex + 1]
      return {
        success: false,
        error: `Vous devez d'abord passer par le statut "${nextStatus}" avant de pouvoir marquer comme "${status}".`,
      }
    }

    // Allow same status (no change)
    if (targetIndex === currentIndex) {
      return { success: true, message: "Aucun changement de statut" }
    }

    const { error } = await supabaseAdmin
      .from("devis")
      .update({
        statut: status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", devisId)

    if (error) throw error

    revalidatePath(`/devis/${devisId}`)
    revalidatePath("/devis")

    return { success: true }
  } catch (error) {
    console.error("Error updating devis status:", error)
    return { success: false, error: "Une erreur est survenue lors de la mise à jour du statut" }
  }
}

export async function updateDevisField(devisId: string, field: string, value: string) {
  try {
    // Validate allowed fields for security
    const allowedFields = ["quantite", "dimensions", "description", "pelliculage", "name"]
    if (!allowedFields.includes(field)) {
      return { success: false, error: "Champ non autorisé pour la modification" }
    }

    // Convert value to appropriate type and validate
    let processedValue: any = value
    if (field === "quantite") {
      processedValue = Number.parseInt(value)
      if (isNaN(processedValue) || processedValue < 50) {
        return { success: false, error: "La quantité doit être un nombre supérieur ou égal à 50" }
      }
    }

    if (field === "dimensions") {
      const dimensionsRegex = /^\d+x\d+x\d+$/
      if (value.trim() && !dimensionsRegex.test(value.trim())) {
        return {
          success: false,
          error: "Les dimensions doivent être au format 10x20x30 (trois nombres séparés par 'x')",
        }
      }
      processedValue = value.trim()
    }

    const updateData: any = {
      [field]: processedValue,
      updated_at: new Date().toISOString(),
    }

    const { error } = await supabaseAdmin.from("devis").update(updateData).eq("id", Number.parseInt(devisId))

    if (error) throw error

    revalidatePath(`/devis/${devisId}`)
    revalidatePath("/devis")

    return { success: true }
  } catch (error) {
    console.error("Error updating devis field:", error)
    return { success: false, error: error instanceof Error ? error.message : "Une erreur est survenue" }
  }
}

export async function updateDevisClientField(devisId: string, field: string, value: string) {
  try {
    const fieldMapping: { [key: string]: string } = {
      client_nom: "nom",
      client_email: "email",
      client_telephone: "telephone",
    }

    // Validate allowed client fields for security
    const allowedClientFields = ["client_nom", "client_email", "client_telephone"]
    if (!allowedClientFields.includes(field)) {
      return { success: false, error: "Champ client non autorisé pour la modification" }
    }

    // Basic validation for email
    if (field === "client_email" && value.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(value.trim())) {
        return { success: false, error: "Format d'email invalide" }
      }
    }

    const dbField = fieldMapping[field]
    const updateData: any = {
      [dbField]: value.trim(),
      updated_at: new Date().toISOString(),
    }

    const { error } = await supabaseAdmin.from("devis").update(updateData).eq("id", Number.parseInt(devisId))

    if (error) throw error

    revalidatePath(`/devis/${devisId}`)
    revalidatePath("/devis")

    return { success: true }
  } catch (error) {
    console.error("Error updating devis client field:", error)
    return { success: false, error: error instanceof Error ? error.message : "Une erreur est survenue" }
  }
}

export async function updateDevisImages(devisId: string, images: string[]) {
  try {
    const updateData = {
      images,
      updated_at: new Date().toISOString(),
    }

    const { error } = await supabaseAdmin.from("devis").update(updateData).eq("id", Number.parseInt(devisId))

    if (error) throw error

    revalidatePath(`/devis/${devisId}`)
    revalidatePath("/devis")

    return { success: true }
  } catch (error) {
    console.error("Error updating devis images:", error)
    return { success: false, error: error instanceof Error ? error.message : "Une erreur est survenue" }
  }
}

export async function deleteDevis(devisId: string, password: string) {
  try {
    // Verify admin password
    if (password !== "youss57") {
      return { success: false, error: "Mot de passe administrateur incorrect" }
    }

    const { error } = await supabaseAdmin.from("devis").delete().eq("id", Number.parseInt(devisId))

    if (error) throw error

    revalidatePath("/devis")

    return { success: true }
  } catch (error) {
    console.error("Error deleting devis:", error)
    return { success: false, error: error instanceof Error ? error.message : "Une erreur est survenue" }
  }
}

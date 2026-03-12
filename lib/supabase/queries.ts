import { createClient } from "./server"

export async function getProduits() {
  const supabase = createClient()
  const { data, error } = await supabase.from("produits").select("*").order("created_at", { ascending: false })

  if (error) throw error
  return data
}

// Updated getDevis function to handle both guest and connected users
export async function getDevis() {
  const supabase = createClient()
  try {
    // First, get all devis with products
    const { data: devisData, error: devisError } = await supabase
      .from("devis")
      .select(`
        *,
        produits (nom)
      `)
      .order("date_creation", { ascending: false })

    if (devisError) throw devisError

    if (!devisData || devisData.length === 0) {
      return []
    }

    // Get unique user_ids that are not null
    const userIds = [...new Set(devisData.filter((d) => d.user_id).map((d) => d.user_id))]

    let profilesData: any[] = []
    if (userIds.length > 0) {
      // Fetch profiles for connected users
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, nom, email")
        .in("id", userIds)

      if (profilesError) {
        console.error("Error fetching profiles:", profilesError)
      } else {
        profilesData = profiles || []
      }
    }

    // Create a map of profiles by user_id for quick lookup
    const profilesMap = profilesData.reduce(
      (acc, profile) => {
        acc[profile.id] = profile
        return acc
      },
      {} as Record<string, any>,
    )

    // Merge client information
    const enrichedData = devisData.map((devis) => {
      const profile = devis.user_id ? profilesMap[devis.user_id] : null

      return {
        ...devis,
        client_nom: devis.nom || profile?.nom || "N/A",
        client_email: devis.email || profile?.email || "N/A",
        client_telephone: devis.telephone || "N/A",
        is_guest: !devis.user_id,
      }
    })

    return enrichedData
  } catch (error) {
    console.error("Error fetching devis:", error)
    return []
  }
}

export async function getDevisById(id: string) {
  const supabase = createClient()
  try {
    // First, get the devis with product info
    const { data: devisData, error: devisError } = await supabase
      .from("devis")
      .select(`
        *,
        produits (nom, description)
      `)
      .eq("id", id)
      .single()

    if (devisError) throw devisError

    let profile = null
    if (devisData.user_id) {
      // Fetch profile for connected user
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("nom, email")
        .eq("id", devisData.user_id)
        .single()

      if (profileError) {
        console.error("Error fetching profile:", profileError)
      } else {
        profile = profileData
      }
    }

    // Merge client information
    const enrichedData = {
      ...devisData,
      client_nom: devisData.nom || profile?.nom || "N/A",
      client_email: devisData.email || profile?.email || "N/A",
      client_telephone: devisData.telephone || "N/A",
      is_guest: !devisData.user_id,
    }

    return enrichedData
  } catch (error) {
    console.error(`Error fetching devis #${id}:`, error)
    return null
  }
}

export async function getProfiles() {
  const supabase = createClient()
  const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false })

  if (error) throw error
  return data
}

// New functions for contacts management
export async function getContacts() {
  const supabase = createClient()
  try {
    const { data, error } = await supabase.from("contacts").select("*").order("date_creation", { ascending: false })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Error fetching contacts:", error)
    return []
  }
}

export async function getContactById(id: string) {
  const supabase = createClient()
  try {
    const { data, error } = await supabase.from("contacts").select("*").eq("id", id).single()

    if (error) throw error
    return data
  } catch (error) {
    console.error(`Error fetching contact #${id}:`, error)
    return null
  }
}

export async function getAnalytics() {
  const supabase = createClient()

  try {
    // Get total counts and data in separate queries
    const [
      { count: totalDevis },
      { count: totalProduits },
      { count: totalClients },
      { count: totalContacts },
      { data: devisByStatus },
      { data: recentDevisData },
      { data: newContactsData },
    ] = await Promise.all([
      supabase.from("devis").select("*", { count: "exact", head: true }),
      supabase.from("produits").select("*", { count: "exact", head: true }),
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("contacts").select("*", { count: "exact", head: true }),
      supabase.from("devis").select("statut").order("statut"),
      supabase
        .from("devis")
        .select(`
          *,
          produits (nom)
        `)
        .order("date_creation", { ascending: false })
        .limit(5),
      supabase.from("contacts").select("*").eq("statut", "nouveau"),
    ])

    // Group devis by status
    const statusCounts =
      devisByStatus?.reduce((acc: Record<string, number>, devis) => {
        const status = devis.statut || "Nouveau"
        acc[status] = (acc[status] || 0) + 1
        return acc
      }, {}) || {}

    // Calculate average quantity per devis
    const totalQuantity = devisByStatus?.reduce((sum, devis) => sum + (devis.quantite || 0), 0) || 0
    const avgQuantity = totalDevis > 0 ? Math.round(totalQuantity / totalDevis) : 0

    // Get most requested product
    const productCounts: Record<string, number> = {}
    devisByStatus?.forEach((devis) => {
      if (devis.produit_id) {
        productCounts[devis.produit_id] = (productCounts[devis.produit_id] || 0) + 1
      }
    })

    const mostRequestedProductId = Object.entries(productCounts).sort(([, a], [, b]) => b - a)[0]?.[0]

    // Enrich recent devis with client information
    let enrichedRecentDevis: any[] = []
    if (recentDevisData && recentDevisData.length > 0) {
      // Get profiles for recent devis
      const userIds = [...new Set(recentDevisData.filter((d) => d.user_id).map((d) => d.user_id))]
      let profilesData: any[] = []

      if (userIds.length > 0) {
        const { data: profiles } = await supabase.from("profiles").select("id, nom, email").in("id", userIds)
        profilesData = profiles || []
      }

      const profilesMap = profilesData.reduce(
        (acc, profile) => {
          acc[profile.id] = profile
          return acc
        },
        {} as Record<string, any>,
      )

      enrichedRecentDevis = recentDevisData.map((devis) => {
        const profile = devis.user_id ? profilesMap[devis.user_id] : null
        return {
          ...devis,
          client_nom: devis.nom || profile?.nom || "Client anonyme",
          client_email: devis.email || profile?.email || "N/A",
          is_guest: !devis.user_id,
        }
      })
    }

    return {
      totalDevis: totalDevis || 0,
      totalProduits: totalProduits || 0,
      totalClients: totalClients || 0,
      totalContacts: totalContacts || 0,
      newContacts: newContactsData?.length || 0,
      statusCounts,
      recentDevis: enrichedRecentDevis,
      avgQuantity,
      mostRequestedProductId,
    }
  } catch (error) {
    console.error("Error fetching analytics:", error)
    return {
      totalDevis: 0,
      totalProduits: 0,
      totalClients: 0,
      totalContacts: 0,
      newContacts: 0,
      statusCounts: {},
      recentDevis: [],
      avgQuantity: 0,
      mostRequestedProductId: null,
    }
  }
}

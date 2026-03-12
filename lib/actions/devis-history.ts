"use server"

import { createClient } from "@/lib/supabase/server"

export interface DevisHistoryEntry {
  id: number
  devis_id: number
  statut: string
  changed_by: string | null
  changed_at: string
  notes: string | null
  profile?: {
    nom: string
    email: string
  }
}

/**
 * Get the complete history of status changes for a devis
 */
export async function getDevisHistory(devisId: number): Promise<DevisHistoryEntry[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("devis_history")
    .select(`
      *,
      profile:profiles(nom, email)
    `)
    .eq("devis_id", devisId)
    .order("changed_at", { ascending: false })

  if (error) {
    console.error("Error fetching devis history:", error)
    throw new Error("Erreur lors de la récupération de l'historique")
  }

  return data || []
}

/**
 * Add a manual history entry (for admin notes or special events)
 */
export async function addDevisHistoryEntry(devisId: number, statut: string, notes?: string): Promise<void> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { error } = await supabase.from("devis_history").insert({
    devis_id: devisId,
    statut,
    changed_by: user?.id,
    notes,
  })

  if (error) {
    console.error("Error adding history entry:", error)
    throw new Error("Erreur lors de l'ajout de l'entrée d'historique")
  }
}

/**
 * Get the latest tracking number to display the next one that will be generated
 */
export async function getLatestTrackingNumber(): Promise<string | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("devis")
    .select("tracking_number")
    .order("id", { ascending: false })
    .limit(1)
    .single()

  if (error || !data) {
    return null
  }

  return data.tracking_number
}

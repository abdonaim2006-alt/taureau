export interface Produit {
  id: number
  nom: string
  slug: string
  description: string | null
  images: string[] | null
  created_at: string
  updated_at: string
}

export interface Devis {
  id: number
  user_id: string | null
  produit_id: number | null
  dimensions: string | null
  quantite: number
  description: string | null
  nom: string | null
  email: string | null
  telephone: string | null
  statut: string | null
  images: string[] | null
  pelliculage: string | null
  name: string | null
  date_creation: string | null
  updated_at: string | null
  produits?: Produit
  profiles?: Profile
  // Enriched client information
  client_nom?: string
  client_email?: string
  client_telephone?: string
  is_guest?: boolean
}

export interface Profile {
  id: string
  email: string | null
  nom: string | null
  role: string | null
  created_at: string
  updated_at: string
}

export interface Contact {
  id: number
  nom: string
  email: string
  telephone: string | null
  sujet: string
  message: string
  statut: ContactStatus
  date_creation: string
  date_reponse: string | null
  notes_admin: string | null
}

export const DEVIS_STATUSES = ["Nouveau", "Conception", "En cours", "En production", "Prêt", "Expédié", "Livré"] as const

export type DevisStatus = (typeof DEVIS_STATUSES)[number]

export const CONTACT_STATUSES = ["nouveau", "en_cours", "traité", "archivé"] as const

export type ContactStatus = (typeof CONTACT_STATUSES)[number]

"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { ContactStatus } from "@/lib/types"

export async function updateContactStatus(contactId: number, status: ContactStatus) {
  const supabase = createClient()

  try {
    const updates = {
      statut: status,
      ...(status === "traité" ? { date_reponse: new Date().toISOString() } : {}),
    }

    const { error } = await supabase.from("contacts").update(updates).eq("id", contactId)

    if (error) throw error

    revalidatePath(`/contacts/${contactId}`)
    revalidatePath("/contacts")

    return { success: true }
  } catch (error) {
    console.error("Error updating contact status:", error)
    return { success: false, error }
  }
}

export async function updateContactNotes(contactId: number, notes: string) {
  const supabase = createClient()

  try {
    const { error } = await supabase.from("contacts").update({ notes_admin: notes }).eq("id", contactId)

    if (error) throw error

    revalidatePath(`/contacts/${contactId}`)

    return { success: true }
  } catch (error) {
    console.error("Error updating contact notes:", error)
    return { success: false, error }
  }
}

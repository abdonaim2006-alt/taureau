"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { updateContactNotes } from "@/lib/actions/contacts"
import { Loader2 } from "lucide-react"

interface ContactNotesFormProps {
  contactId: number
  initialNotes: string | null
}

export function ContactNotesForm({ contactId, initialNotes }: ContactNotesFormProps) {
  const [notes, setNotes] = useState(initialNotes || "")
  const [isLoading, setIsLoading] = useState(false)
  const [isSaved, setIsSaved] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setIsSaved(false)

    try {
      const result = await updateContactNotes(contactId, notes)
      if (result.success) {
        setIsSaved(true)
        setTimeout(() => setIsSaved(false), 3000)
      }
    } catch (error) {
      console.error("Failed to update notes:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-gray-500">Notes administratives</h3>
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Ajouter des notes concernant ce contact..."
          className="min-h-[120px]"
        />
      </div>
      <Button type="submit" disabled={isLoading} className="bg-red-600 hover:bg-red-700">
        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        {isSaved ? "Enregistré" : "Enregistrer les notes"}
      </Button>
    </form>
  )
}

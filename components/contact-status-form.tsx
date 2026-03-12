"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { type ContactStatus, CONTACT_STATUSES } from "@/lib/types"
import { updateContactStatus } from "@/lib/actions/contacts"
import { Loader2 } from "lucide-react"

interface ContactStatusFormProps {
  contactId: number
  currentStatus: ContactStatus
}

export function ContactStatusForm({ contactId, currentStatus }: ContactStatusFormProps) {
  const [status, setStatus] = useState<ContactStatus>(currentStatus)
  const [isLoading, setIsLoading] = useState(false)

  const handleStatusChange = async (newStatus: ContactStatus) => {
    if (newStatus === status) return

    setIsLoading(true)
    try {
      const result = await updateContactStatus(contactId, newStatus)
      if (result.success) {
        setStatus(newStatus)
      }
    } catch (error) {
      console.error("Failed to update status:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-gray-500">Changer le statut</h3>
      <div className="flex flex-wrap gap-2">
        {CONTACT_STATUSES.map((statusOption) => (
          <Button
            key={statusOption}
            size="sm"
            variant={statusOption === status ? "default" : "outline"}
            className={
              statusOption === status
                ? "bg-red-600 hover:bg-red-700"
                : "text-gray-700 hover:text-red-600 hover:border-red-600"
            }
            disabled={isLoading}
            onClick={() => handleStatusChange(statusOption)}
          >
            {isLoading && status === statusOption ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {statusOption === "nouveau"
              ? "Nouveau"
              : statusOption === "en_cours"
                ? "En cours"
                : statusOption === "traité"
                  ? "Traité"
                  : "Archivé"}
          </Button>
        ))}
      </div>
    </div>
  )
}

"use client"

import { DEVIS_STATUSES } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Check, Clock, X } from "lucide-react"

interface StatusTimelineProps {
  currentStatus: string
  className?: string
}

export default function StatusTimeline({ currentStatus, className }: StatusTimelineProps) {
  const currentIndex = DEVIS_STATUSES.indexOf(currentStatus as any)

  const getStatusIcon = (status: string, index: number) => {
    if (status === "Refusé" || status === "Expiré") {
      return <X className="h-4 w-4 text-red-600" />
    }

    if (index < currentIndex) {
      return <Check className="h-4 w-4 text-green-600" />
    }

    if (index === currentIndex) {
      return <Clock className="h-4 w-4 text-red-600" />
    }

    return <div className="h-4 w-4 rounded-full border-2 border-gray-300" />
  }

  const getStatusColor = (status: string, index: number) => {
    if (status === "Refusé" || status === "Expiré") {
      return "text-red-600"
    }

    if (index < currentIndex) {
      return "text-green-600"
    }

    if (index === currentIndex) {
      return "text-red-600 font-semibold"
    }

    return "text-gray-400"
  }

  return (
    <div className={cn("space-y-4", className)}>
      <h3 className="text-lg font-semibold text-black mb-4">Suivi du Statut</h3>
      <div className="space-y-3">
        {DEVIS_STATUSES.map((status, index) => (
          <div key={status} className="flex items-center space-x-3">
            <div className="flex-shrink-0">{getStatusIcon(status, index)}</div>
            <span className={cn("text-sm", getStatusColor(status, index))}>{status}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

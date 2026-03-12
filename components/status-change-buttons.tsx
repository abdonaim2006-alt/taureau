"use client"

import { Button } from "@/components/ui/button"
import { DEVIS_STATUSES } from "@/lib/types"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { updateDevisStatus } from "@/lib/actions/devis"
import { Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface StatusChangeButtonsProps {
  devisId: number
  currentStatus: string
}

export default function StatusChangeButtons({ devisId, currentStatus }: StatusChangeButtonsProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isUpdating, setIsUpdating] = useState(false)
  const [activeStatus, setActiveStatus] = useState(currentStatus)

  const currentIndex = DEVIS_STATUSES.indexOf(activeStatus as any)
  const nextStatus =
    currentIndex >= 0 && currentIndex < DEVIS_STATUSES.length - 1 ? DEVIS_STATUSES[currentIndex + 1] : null

  async function handleStatusChange(status: string) {
    if (status === activeStatus) return

    setIsUpdating(true)
    const result = await updateDevisStatus(devisId, status)

    if (result.success) {
      setActiveStatus(status)
      toast({
        title: "Statut mis à jour",
        description: `Le statut a été changé vers "${status}"`,
      })
      router.refresh()
    } else {
      toast({
        title: "Erreur",
        description: result.error || "Impossible de mettre à jour le statut",
        variant: "destructive",
      })
    }

    setIsUpdating(false)
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-500 mb-2">Changer le Statut</h3>
      <div className="flex flex-wrap gap-2 relative">
        {isUpdating && (
          <div className="absolute inset-0 bg-white/50 flex items-center justify-center rounded-md z-10">
            <Loader2 className="h-6 w-6 text-red-600 animate-spin" />
          </div>
        )}
        {DEVIS_STATUSES.map((status) => {
          const isCurrent = activeStatus === status
          const isNext = status === nextStatus
          const isDisabled = !isCurrent && !isNext

          return (
            <Button
              key={status}
              onClick={() => handleStatusChange(status)}
              size="sm"
              variant={isCurrent ? "default" : "outline"}
              className={
                isCurrent
                  ? "bg-red-600 hover:bg-red-700 text-white"
                  : isDisabled
                    ? "text-gray-400 cursor-not-allowed opacity-50"
                    : "text-gray-700 hover:text-red-600 hover:border-red-600"
              }
              disabled={isUpdating || isDisabled}
              title={
                isDisabled
                  ? `Vous devez d'abord passer par les statuts précédents`
                  : isCurrent
                    ? "Statut actuel"
                    : "Passer à ce statut"
              }
            >
              {status}
            </Button>
          )
        })}
      </div>
      {nextStatus && (
        <p className="text-xs text-gray-500 mt-2">
          Prochain statut disponible : <span className="font-medium text-red-600">{nextStatus}</span>
        </p>
      )}
    </div>
  )
}

"use client"

import type { DevisHistoryEntry } from "@/lib/actions/devis-history"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock } from "lucide-react"

interface DevisHistoryTimelineProps {
  history: DevisHistoryEntry[]
}

const statusLabels: Record<string, string> = {
  Nouveau: "Nouvelle commande",
  Conception: "En phase de conception",
  "En cours": "En cours de traitement",
  "En production": "En production",
  Prêt: "Prêt pour expédition",
  Expédié: "Expédié",
  Livré: "Livré",
}

const statusColors: Record<string, string> = {
  Nouveau: "bg-blue-500",
  Conception: "bg-orange-500",
  "En cours": "bg-yellow-500",
  "En production": "bg-purple-500",
  Prêt: "bg-indigo-500",
  Expédié: "bg-blue-600",
  Livré: "bg-green-500",
}

const statusDescriptions: Record<string, string> = {
  Nouveau: "La commande a été créée et est en attente de traitement",
  Conception: "La commande est en phase de conception et de validation",
  "En cours": "La commande est actuellement en cours de préparation",
  "En production": "La commande est en cours de fabrication",
  Prêt: "La commande est prête et en attente d'expédition",
  Expédié: "La commande a été expédiée et est en route vers sa destination",
  Livré: "La commande a été livrée avec succès au client",
}

export function DevisHistoryTimeline({ history }: DevisHistoryTimelineProps) {
  if (!history || history.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Historique des changements</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">Aucun historique disponible</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Historique des changements</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative space-y-4">
          {/* Timeline line */}
          <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-border" />

          {history.map((entry, index) => (
            <div key={entry.id} className="relative flex gap-4">
              {/* Timeline dot */}
              <div
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  statusColors[entry.statut] || "bg-gray-500"
                }`}
              >
                <div className="h-3 w-3 rounded-full bg-white" />
              </div>

              {/* Content */}
              <div className="flex-1 space-y-1 pb-4">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-medium">
                    {statusLabels[entry.statut] || entry.statut}
                  </Badge>
                  {index === 0 && (
                    <Badge variant="secondary" className="text-xs">
                      Actuel
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>
                      {new Date(entry.changed_at).toLocaleDateString("fr-FR", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  {/* {entry.profile && (
                    <div className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      <span>{entry.profile.nom}</span>
                    </div>
                  )} */}
                </div>

                <p className="text-sm text-muted-foreground mt-1">
                  {statusDescriptions[entry.statut] || "Statut mis à jour"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

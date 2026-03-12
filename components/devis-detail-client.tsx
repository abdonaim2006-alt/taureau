"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Phone, Mail, Ruler, Hash, User, UserCheck, Package } from "lucide-react"
import StatusChangeButtons from "@/components/status-change-buttons"
import { InlineEditField } from "@/components/inline-edit-field"
import { ImageManager } from "@/components/image-manager"
import { DeleteOrderDialog } from "@/components/delete-order-dialog"
import { DevisHistoryTimeline } from "@/components/devis-history-timeline"
import type { DevisHistoryEntry } from "@/lib/actions/devis-history"

const getStatusColor = (status: string) => {
  switch (status) {
    case "Nouveau":
      return "bg-blue-100 text-blue-800"
    case "En cours":
      return "bg-yellow-100 text-yellow-800"
    case "Confirmé":
      return "bg-green-100 text-green-800"
    case "Payé":
      return "bg-green-100 text-green-800"
    case "En production":
      return "bg-purple-100 text-purple-800"
    case "Prêt":
      return "bg-indigo-100 text-indigo-800"
    case "Expédié":
      return "bg-blue-100 text-blue-800"
    case "Livré":
      return "bg-green-100 text-green-800"
    case "Refusé":
      return "bg-red-100 text-red-800"
    case "Expiré":
      return "bg-gray-100 text-gray-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

interface DevisDetailClientProps {
  initialDevis: any
  history?: DevisHistoryEntry[]
}

export default function DevisDetailClient({ initialDevis, history = [] }: DevisDetailClientProps) {
  const [devis, setDevis] = useState(initialDevis)

  const handleFieldUpdate = (field: string, newValue: string | number | string[]) => {
    setDevis((prev: any) => ({
      ...prev,
      [field]: newValue,
    }))
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
      <div className="xl:col-span-2 space-y-4 lg:space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
              <CardTitle className="text-black">Détails de la Commande</CardTitle>
              <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
                <Badge className={getStatusColor(devis.statut || "Nouveau")}>{devis.statut || "Nouveau"}</Badge>
                <div className="flex items-center space-x-1 px-2 py-1 bg-gray-100 rounded-md">
                  {devis.is_guest ? (
                    <User className="h-4 w-4 text-gray-600" />
                  ) : (
                    <UserCheck className="h-4 w-4 text-green-600" />
                  )}
                  <span className="text-xs text-gray-600">{devis.is_guest ? "Client invité" : "Client connecté"}</span>
                </div>
                <DeleteOrderDialog devisId={devis.id} orderName={devis.name} />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {devis.tracking_number && (
              <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <Package className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-xs text-blue-600 font-medium">Numéro de suivi</p>
                  <p className="text-lg font-bold text-blue-900">{devis.tracking_number}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">
                    Client {devis.is_guest ? "(Invité)" : "(Connecté)"}
                  </h3>
                  <InlineEditField
                    devisId={devis.id}
                    field="nom"
                    value={devis.nom || ""}
                    type="text"
                    label="Nom du client"
                    onUpdate={handleFieldUpdate}
                    actionType="client"
                  />
                </div>
                <InlineEditField
                  devisId={devis.id}
                  field="email"
                  value={devis.email || ""}
                  type="text"
                  label="Email"
                  icon={<Mail className="h-4 w-4 mr-2 text-gray-400 flex-shrink-0" />}
                  onUpdate={handleFieldUpdate}
                  actionType="client"
                />
                <InlineEditField
                  devisId={devis.id}
                  field="telephone"
                  value={devis.telephone || ""}
                  type="text"
                  label="Téléphone"
                  icon={<Phone className="h-4 w-4 mr-2 text-gray-400 flex-shrink-0" />}
                  onUpdate={handleFieldUpdate}
                  actionType="client"
                />
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Produit</h3>
                  <p className="text-black font-medium">{devis.produits?.nom || "N/A"}</p>
                </div>
                <InlineEditField
                  devisId={devis.id}
                  field="quantite"
                  value={devis.quantite}
                  type="number"
                  label="Quantité"
                  icon={<Hash className="h-4 w-4 text-gray-400 flex-shrink-0" />}
                  onUpdate={handleFieldUpdate}
                />
                <InlineEditField
                  devisId={devis.id}
                  field="dimensions"
                  value={devis.dimensions || ""}
                  type="text"
                  label="Dimensions"
                  icon={<Ruler className="h-4 w-4 text-gray-400 flex-shrink-0" />}
                  onUpdate={handleFieldUpdate}
                />
                {devis.pelliculage && (
                  <InlineEditField
                    devisId={devis.id}
                    field="pelliculage"
                    value={devis.pelliculage}
                    type="text"
                    label="Pelliculage"
                    icon={<span className="h-4 w-4 mr-2 text-gray-400 flex-shrink-0">🎨</span>}
                    onUpdate={handleFieldUpdate}
                  />
                )}
              </div>
            </div>

            <div>
              <InlineEditField
                devisId={devis.id}
                field="description"
                value={typeof devis.description === "string" ? devis.description : ""}
                type="textarea"
                label="Description"
                onUpdate={handleFieldUpdate}
              />
            </div>

            <StatusChangeButtons devisId={devis.id} currentStatus={devis.statut || "Nouveau"} />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <ImageManager
              devisId={devis.id}
              images={Array.isArray(devis.images) ? devis.images : []}
              onUpdate={handleFieldUpdate}
            />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4 lg:space-y-6">
        <DevisHistoryTimeline history={history} />
      </div>
    </div>
  )
}

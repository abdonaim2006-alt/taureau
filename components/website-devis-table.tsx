"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { confirmWebsiteDevis, rejectWebsiteDevis } from "@/lib/actions/website-devis"
import { Check, X, AlertCircle, Eye } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface WebsiteDevisProps {
  devis: any[]
  count: number
  page: number
  limit: number
  totalPages: number
  search?: string
}

export default function WebsiteDevisTable({
  devis: initialDevis,
  count,
  page,
  limit,
  totalPages,
  search = "",
}: WebsiteDevisProps) {
  const [devis, setDevis] = useState(initialDevis)
  const [loading, setLoading] = useState<number | null>(null)

  const handleConfirm = async (devisId: number) => {
    setLoading(devisId)
    const result = await confirmWebsiteDevis(devisId)
    if (result.success) {
      setDevis(devis.filter((d) => d.id !== devisId))
    }
    setLoading(null)
  }

  const handleReject = async (devisId: number) => {
    setLoading(devisId)
    const result = await rejectWebsiteDevis(devisId)
    if (result.success) {
      setDevis(devis.filter((d) => d.id !== devisId))
    }
    setLoading(null)
  }

  if (devis.length === 0 && count === 0) {
    return (
      <div className="border rounded-lg p-8 flex flex-col items-center justify-center">
        <AlertCircle className="h-12 w-12 text-gray-300 mb-4" />
        <p className="text-gray-500 text-center">Aucune demande de devis en attente</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Table */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader className="bg-gray-50">
            <TableRow>
              <TableHead>Numéro de suivi</TableHead>
              <TableHead>Commande</TableHead>
              <TableHead>Produit</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Quantité</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {devis.map((item) => (
              <TableRow key={item.id} className="hover:bg-gray-50">
                <TableCell className="font-medium text-blue-600">{item.tracking_number}</TableCell>
                <TableCell>{item.name || "Sans titre"}</TableCell>
                <TableCell>{item.produits?.nom || "N/A"}</TableCell>
                <TableCell>
                  <div className="text-sm">
                    <p className="font-medium text-black">{item.nom || "N/A"}</p>
                    <p className="text-gray-500">{item.email}</p>
                  </div>
                </TableCell>
                <TableCell>{item.quantite}</TableCell>
                <TableCell className="text-sm text-gray-500">
                  {item.date_creation ? new Date(item.date_creation).toLocaleDateString("fr-FR") : "N/A"}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Link href={`/admin/website-devis/${item.id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      onClick={() => handleConfirm(item.id)}
                      disabled={loading === item.id}
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      onClick={() => handleReject(item.id)}
                      disabled={loading === item.id}
                      size="sm"
                      variant="destructive"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <div className="text-sm text-gray-600">
            Affichage {(page - 1) * limit + 1} à {Math.min(page * limit, count)} sur {count}
          </div>
          <div className="flex gap-2">
            <Link href={`/admin/website-devis?page=${page - 1}${search ? `&search=${search}` : ""}`}>
              <Button disabled={page === 1} variant="outline">
                Précédent
              </Button>
            </Link>
            <Link href={`/admin/website-devis?page=${page + 1}${search ? `&search=${search}` : ""}`}>
              <Button disabled={page === totalPages} variant="outline">
                Suivant
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

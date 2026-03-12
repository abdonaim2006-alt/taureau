"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { User, Mail, Calendar, Plus, FileText, Package, Eye } from "lucide-react"
import { supabase } from "@/lib/supabase/client"
import { ClientDevisForm } from "@/components/client-devis-form"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface Client {
  id: string
  nom: string
  email: string
  role: string
  created_at: string
}

interface Devis {
  id: number
  nom: string
  email: string
  telephone: string
  statut: string
  quantite: number
  dimensions: string
  description: string
  date_creation: string
  produit_id: number
  pelliculage: string
  produits?: {
    nom: string
  }
  name?: string // Added for name property
}

interface ClientDetailsProps {
  client: Client
}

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

export function ClientDetails({ client }: ClientDetailsProps) {
  const [devis, setDevis] = useState<Devis[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetchClientDevis()
  }, [client.id])

  const fetchClientDevis = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from("devis")
        .select(`
          *,
          produits (
            nom
          )
        `)
        .eq("user_id", client.id)
        .order("date_creation", { ascending: false })

      if (error) throw error
      setDevis(data || [])
    } catch (error) {
      console.error("Error fetching client devis:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDevisCreated = () => {
    setIsModalOpen(false)
    fetchClientDevis() // Refresh the devis list
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <Link href="/clients">
          <Button variant="outline" className="mb-4 bg-transparent">
            ← Retour aux clients
          </Button>
        </Link>
      </div>

      {/* Client Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-black flex items-center gap-2">
            <User className="h-5 w-5" />
            Informations du Client
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Nom</label>
                <p className="text-lg font-semibold text-black">{client.nom || "Non défini"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Email</label>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <p className="text-gray-900">{client.email || "N/A"}</p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Rôle</label>
                <div className="mt-1">
                  <Badge variant={client.role === "admin" ? "default" : "secondary"}>{client.role || "client"}</Badge>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Date d'inscription</label>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <p className="text-gray-900">
                    {new Date(client.created_at).toLocaleDateString("fr-FR", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Client Orders/Devis */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle className="text-black flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Commandes du Client ({devis.length})
            </CardTitle>
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <DialogTrigger asChild>
                <Button className="bg-red-600 hover:bg-red-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter une commande
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Nouvelle commande pour {client.nom}</DialogTitle>
                </DialogHeader>
                <ClientDevisForm clientId={client.id} onSuccess={handleDevisCreated} />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
            </div>
          ) : devis.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Produit</TableHead>
                    <TableHead>Quantité</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {devis.map((devisItem) => (
                    <TableRow
                      key={devisItem.id}
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => router.push(`/devis/${devisItem.id}`)}
                    >
                      <TableCell className="font-medium">
                        #{devisItem.id}
                        {devisItem.name ? ` - ${devisItem.name}` : ""}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-gray-400" />
                          {devisItem.produits?.nom || "Produit non spécifié"}
                        </div>
                      </TableCell>
                      <TableCell>{devisItem.quantite}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(devisItem.statut || "Nouveau")}>
                          {devisItem.statut || "Nouveau"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-gray-600">
                        {new Date(devisItem.date_creation).toLocaleDateString("fr-FR")}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="hover:bg-red-50 hover:border-red-300 bg-transparent pointer-events-none"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Voir
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune commande</h3>
              <p className="text-gray-500 mb-4">Ce client n'a pas encore de commandes</p>
              <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-red-600 hover:bg-red-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Créer la première commande
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Nouvelle commande pour {client.nom}</DialogTitle>
                  </DialogHeader>
                  <ClientDevisForm clientId={client.id} onSuccess={handleDevisCreated} />
                </DialogContent>
              </Dialog>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

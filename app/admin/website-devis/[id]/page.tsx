import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import Sidebar from "@/components/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getWebsiteDevisDetail, confirmWebsiteDevis, rejectWebsiteDevis } from "@/lib/actions/website-devis"
import { ArrowLeft, Check, X, Package } from "lucide-react"

export default async function WebsiteDevisDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: devis, error } = await getWebsiteDevisDetail(Number.parseInt(params.id))

  if (!devis || error) {
    redirect("/admin/website-devis")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="md:ml-64">
        <div className="p-4 sm:p-6 lg:p-8">
          {/* Back Button */}
          <Link href="/admin/website-devis" className="mb-6 inline-block">
            <Button variant="outline" className="gap-2 bg-transparent">
              <ArrowLeft className="h-4 w-4" />
              Retour
            </Button>
          </Link>

          {/* Header */}
          <div className="mb-6 lg:mb-8">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-black">Demande de Devis</h1>
              <Badge className="bg-orange-100 text-orange-800">{devis.tracking_number}</Badge>
            </div>
            <p className="text-gray-600">Créée le {new Date(devis.date_creation).toLocaleDateString("fr-FR")}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Client Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Informations Client</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Nom</p>
                      <p className="text-black font-medium">{devis.nom || "Non fourni"}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Email</p>
                      <a href={`mailto:${devis.email}`} className="text-blue-600 hover:underline break-all">
                        {devis.email || "Non fourni"}
                      </a>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Téléphone</p>
                      <a href={`tel:${devis.telephone}`} className="text-blue-600 hover:underline">
                        {devis.telephone || "Non fourni"}
                      </a>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Nom de la Commande</p>
                      <p className="text-black font-medium">{devis.name || "Sans titre"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Product Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Détails du Produit
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Produit</p>
                      <p className="text-black font-medium">{devis.produits?.nom || "Non spécifié"}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Quantité</p>
                      <p className="text-black font-medium">{devis.quantite}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Dimensions</p>
                      <p className="text-black font-medium">{devis.dimensions || "N/A"}</p>
                    </div>
                    {devis.pelliculage && (
                      <div>
                        <p className="text-sm font-medium text-gray-500">Pelliculage</p>
                        <Badge className="bg-blue-100 text-blue-800">{devis.pelliculage}</Badge>
                      </div>
                    )}
                  </div>

                  {devis.description && (
                    <div>
                      <p className="text-sm font-medium text-gray-500">Description</p>
                      <p className="text-black mt-2">{devis.description}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Images */}
              {devis.images && devis.images.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Images jointes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {devis.images.map((image: string, index: number) => (
                        <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                          <img
                            src={image || "/placeholder.svg"}
                            alt={`Image ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar - Actions */}
            <div className="space-y-4">
              <Card className="border-l-4 border-l-orange-600">
                <CardHeader>
                  <CardTitle>Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <form
                    action={async () => {
                      "use server"
                      await confirmWebsiteDevis(devis.id)
                      redirect("/admin/website-devis")
                    }}
                  >
                    <Button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white gap-2">
                      <Check className="h-4 w-4" />
                      Confirmer
                    </Button>
                  </form>

                  <form
                    action={async () => {
                      "use server"
                      await rejectWebsiteDevis(devis.id)
                      redirect("/admin/website-devis")
                    }}
                  >
                    <Button type="submit" variant="destructive" className="w-full gap-2">
                      <X className="h-4 w-4" />
                      Rejeter
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Info Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Information</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-gray-600 space-y-2">
                  <p>
                    Numéro de suivi: <span className="font-medium text-black">{devis.tracking_number}</span>
                  </p>
                  <p>
                    ID Devis: <span className="font-medium text-black">{devis.id}</span>
                  </p>
                  <p>
                    Statut: <span className="font-medium text-black">{devis.statut || "Nouveau"}</span>
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

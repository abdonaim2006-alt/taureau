import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Sidebar from "@/components/sidebar"
import { getProduits } from "@/lib/supabase/queries"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Edit, Trash2, Package } from "lucide-react"
import Link from "next/link"
import { deleteProduit } from "@/lib/actions/produits"
import ProductImage from "@/components/product-image"

export default async function ProduitsPage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const produits = await getProduits()

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="md:ml-64">
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 lg:mb-8 gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-black">Gestion des Produits</h1>
              <p className="text-gray-600 mt-2">Gérez votre catalogue de produits</p>
            </div>
            <Link href="/produits/nouveau">
              <Button className="bg-red-600 hover:bg-red-700 text-white w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Nouveau Produit
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
            {produits?.map((produit) => (
              <Card key={produit.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-black text-lg">{produit.nom}</CardTitle>
                </CardHeader>
                <CardContent>
                  {produit.images && produit.images.length > 0 ? (
                    <div className="mb-4">
                      <ProductImage
                        src={produit.images[0]}
                        alt={produit.nom}
                        className="w-full h-32 object-cover rounded-md"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-32 bg-gray-100 rounded-md mb-4 flex items-center justify-center">
                      <Package className="h-8 w-8 text-gray-400" />
                    </div>
                  )}

                  <p className="text-gray-600 mb-4 line-clamp-3 text-sm">
                    {produit.description || "Aucune description"}
                  </p>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">{produit.images?.length || 0} image(s)</span>
                    <div className="flex space-x-2">
                      <Link href={`/produits/${produit.id}/modifier`}>
                        <Button size="sm" variant="outline" className="text-red-600 border-red-600 hover:bg-red-50">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <form action={deleteProduit.bind(null, produit.id)}>
                        <Button size="sm" variant="outline" className="text-red-600 border-red-600 hover:bg-red-50">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </form>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {produits?.length === 0 && (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun produit</h3>
              <p className="text-gray-500 mb-4">Commencez par ajouter votre premier produit</p>
              <Link href="/produits/nouveau">
                <Button className="bg-red-600 hover:bg-red-700 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un Produit
                </Button>
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

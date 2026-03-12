import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Sidebar from "@/components/sidebar"
import { getAnalytics } from "@/lib/supabase/queries"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, FileText, Users, TrendingUp, Clock, Target, User, UserCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"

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

export default async function Home() {
  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <h1 className="text-2xl font-bold mb-4 text-black">Connecter Supabase pour commencer</h1>
      </div>
    )
  }

  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const analytics = await getAnalytics()

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="md:ml-64">
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="mb-6 lg:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-black">Tableau de Bord</h1>
            <p className="text-gray-600 mt-2">Vue d'ensemble de votre activité</p>
          </div>

          {/* Stats Cards - Responsive Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6 mb-6 lg:mb-8">
            <Card className="border-l-4 border-l-red-600">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total Commandes</CardTitle>
                <FileText className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-black">{analytics.totalDevis}</div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-600">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total Produits</CardTitle>
                <Package className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-black">{analytics.totalProduits}</div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-600">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total Clients</CardTitle>
                <Users className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-black">{analytics.totalClients}</div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-600">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Commandes Actives</CardTitle>
                <TrendingUp className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-black">
                  {(analytics.statusCounts["Nouveau"] || 0) + (analytics.statusCounts["En cours"] || 0)}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Section - Responsive Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 mb-6 lg:mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="text-black">Répartition des Statuts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(analytics.statusCounts).map(([status, count]) => (
                    <div key={status} className="flex justify-between items-center">
                      <span className="text-gray-700">{status}</span>
                      <span className="font-semibold text-red-600">{count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-black">Métriques Clés</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <div className="flex items-center space-x-2">
                      <Target className="h-4 w-4 text-red-600" />
                      <span className="text-gray-600 text-sm sm:text-base">Quantité moyenne/devis</span>
                    </div>
                    <span className="font-semibold text-black">{analytics.avgQuantity}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="h-4 w-4 text-red-600" />
                      <span className="text-gray-600 text-sm sm:text-base">Taux de conversion</span>
                    </div>
                    <span className="font-semibold text-black">
                      {analytics.totalDevis > 0
                        ? Math.round(((analytics.statusCounts["Confirmé"] || 0) / analytics.totalDevis) * 100)
                        : 0}
                      %
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-red-600" />
                      <span className="text-gray-600 text-sm sm:text-base">Commandes en attente</span>
                    </div>
                    <span className="font-semibold text-black">
                      {(analytics.statusCounts["Nouveau"] || 0) + (analytics.statusCounts["En cours"] || 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center space-x-2">
                      <Package className="h-4 w-4 text-red-600" />
                      <span className="text-gray-600 text-sm sm:text-base">Commandes livrées</span>
                    </div>
                    <span className="font-semibold text-black">{analytics.statusCounts["Livré"] || 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="text-black">Commandes Récentes</CardTitle>
            </CardHeader>
            <CardContent>
              {analytics.recentDevis.length > 0 ? (
                <div className="space-y-3">
                  {analytics.recentDevis.map((devis) => (
                    <div
                      key={devis.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-gray-100 last:border-b-0 gap-2 sm:gap-0"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-3">
                        <span className="font-medium text-black">Commande #{devis.id}</span>
                        <span className="hidden sm:inline text-gray-600">-</span>
                        <span className="text-gray-600 text-sm sm:text-base">
                          {devis.client_nom || "Client anonyme"}
                        </span>
                        <span className="hidden sm:inline text-gray-600">-</span>
                        <span className="text-gray-600 text-sm sm:text-base">
                          {devis.produits?.nom || "Produit non spécifié"}
                        </span>
                        {/* Client type indicator */}
                        <div className="flex items-center space-x-1">
                          {devis.is_guest ? (
                            <User className="h-3 w-3 text-gray-400" title="Client invité" />
                          ) : (
                            <UserCheck className="h-3 w-3 text-green-600" title="Client connecté" />
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(devis.statut || "Nouveau")}>{devis.statut || "Nouveau"}</Badge>
                        <span className="text-sm text-gray-500">
                          {devis.date_creation ? new Date(devis.date_creation).toLocaleDateString("fr-FR") : "N/A"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">Aucune commande récente</p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

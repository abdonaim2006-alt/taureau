import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Sidebar from "@/components/sidebar"
import { getAnalytics } from "@/lib/supabase/queries"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3, TrendingUp, TrendingDown, Activity } from "lucide-react"

export default async function AnalyticsPage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const analytics = await getAnalytics()

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 overflow-y-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-black">Analytics</h1>
            <p className="text-gray-600 mt-2">Analysez les performances de votre activité</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="border-l-4 border-l-red-600">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Taux de Conversion</CardTitle>
                <TrendingUp className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-black">
                  {analytics.totalDevis > 0
                    ? Math.round(((analytics.statusCounts["Confirmé"] || 0) / analytics.totalDevis) * 100)
                    : 0}
                  %
                </div>
                <p className="text-xs text-gray-500">Commandes confirmées</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-600">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Commandes en Attente</CardTitle>
                <Activity className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-black">
                  {(analytics.statusCounts["Nouveau"] || 0) + (analytics.statusCounts["En cours"] || 0)}
                </div>
                <p className="text-xs text-gray-500">À traiter</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-600">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Commandes Refusées</CardTitle>
                <TrendingDown className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-black">
                  {(analytics.statusCounts["Refusé"] || 0) + (analytics.statusCounts["Expiré"] || 0)}
                </div>
                <p className="text-xs text-gray-500">Non aboutis</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-600">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Commandes Livrées</CardTitle>
                <TrendingUp className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-black">{analytics.statusCounts["Livré"] || 0}</div>
                <p className="text-xs text-gray-500">Complétés</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-black flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2 text-red-600" />
                  Répartition Détaillée des Statuts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(analytics.statusCounts)
                    .sort(([, a], [, b]) => b - a)
                    .map(([status, count]) => (
                      <div key={status} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                          <span className="text-gray-700">{status}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-black">{count}</span>
                          <span className="text-xs text-gray-500">
                            ({analytics.totalDevis > 0 ? Math.round((count / analytics.totalDevis) * 100) : 0}%)
                          </span>
                        </div>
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
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600">Moyenne commandes/client</span>
                    <span className="font-semibold text-black">
                      {analytics.totalClients > 0 ? (analytics.totalDevis / analytics.totalClients).toFixed(1) : "0"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600">Produits les plus demandés</span>
                    <span className="font-semibold text-black">À venir</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600">Temps moyen de traitement</span>
                    <span className="font-semibold text-black">À venir</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-600">Satisfaction client</span>
                    <span className="font-semibold text-black">À venir</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

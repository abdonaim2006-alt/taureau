"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase/client"
import Sidebar from "@/components/sidebar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Eye, Calendar, FileText, User, UserCheck, Loader2, AlertCircle } from "lucide-react"
import Link from "next/link"
import { DevisFilters } from "@/components/devis-filters"
import { Pagination } from "@/components/pagination"
import type { Devis } from "@/lib/types"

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

export default function DevisPage() {
  const router = useRouter()
  const [devis, setDevis] = useState<Devis[]>([])
  const [filteredDevis, setFilteredDevis] = useState<Devis[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isDevisFilter, setIsDevisFilter] = useState("internal")
  const [sortBy, setSortBy] = useState("date_creation")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  useEffect(() => {
    checkAuthAndFetchDevis()
  }, [])

  useEffect(() => {
    filterAndSortDevis()
  }, [devis, searchTerm, statusFilter, isDevisFilter, sortBy, sortOrder])

  const checkAuthAndFetchDevis = async () => {
    try {
      setError(null)

      // Check authentication first
      const {
        data: { session },
        error: authError,
      } = await supabase.auth.getSession()

      if (authError) {
        console.error("Auth error:", authError)
        if (
          authError.message.includes("refresh_token_not_found") ||
          authError.message.includes("Invalid Refresh Token")
        ) {
          // Clear the session and redirect to login
          await supabase.auth.signOut()
          router.push("/auth/login")
          return
        }
        throw authError
      }

      if (!session) {
        router.push("/auth/login")
        return
      }

      await fetchDevis()
    } catch (error) {
      console.error("Error in checkAuthAndFetchDevis:", error)
      setError("Erreur de connexion. Veuillez vous reconnecter.")
      setLoading(false)
    }
  }

  const fetchDevis = async () => {
    try {
      setError(null)

      // First, get all devis with products
      const { data: devisData, error: devisError } = await supabase
        .from("devis")
        .select(`
          *,
          produits (nom)
        `)
        .order("date_creation", { ascending: false })

      if (devisError) {
        console.error("Devis fetch error:", devisError)
        throw devisError
      }

      if (!devisData || devisData.length === 0) {
        setDevis([])
        setLoading(false)
        return
      }

      // Get unique user_ids that are not null
      const userIds = [...new Set(devisData.filter((d) => d.user_id).map((d) => d.user_id))]

      let profilesData: any[] = []
      if (userIds.length > 0) {
        // Fetch profiles for connected users
        const { data: profiles, error: profilesError } = await supabase
          .from("profiles")
          .select("id, nom, email")
          .in("id", userIds)

        if (profilesError) {
          console.error("Error fetching profiles:", profilesError)
          // Don't throw here, just log the error and continue without profiles
        } else {
          profilesData = profiles || []
        }
      }

      // Create a map of profiles by user_id for quick lookup
      const profilesMap = profilesData.reduce(
        (acc, profile) => {
          acc[profile.id] = profile
          return acc
        },
        {} as Record<string, any>,
      )

      // Merge client information
      const enrichedData = devisData.map((devis) => {
        const profile = devis.user_id ? profilesMap[devis.user_id] : null

        return {
          ...devis,
          client_nom: devis.nom || profile?.nom || "N/A",
          client_email: devis.email || profile?.email || "N/A",
          client_telephone: devis.telephone || "N/A",
          is_guest: !devis.user_id,
        }
      })

      setDevis(enrichedData)
    } catch (error: any) {
      console.error("Error fetching devis:", error)

      // Handle specific auth errors
      if (error?.message?.includes("JWT") || error?.message?.includes("refresh_token") || error?.code === "PGRST301") {
        await supabase.auth.signOut()
        router.push("/auth/login")
        return
      }

      setError("Erreur lors du chargement des devis. Veuillez réessayer.")
      setDevis([])
    } finally {
      setLoading(false)
    }
  }

  const filterAndSortDevis = () => {
    let filtered = [...devis]

    if (isDevisFilter === "internal") {
      filtered = filtered.filter((item) => item.is_devis === 0 || item.is_devis === null)
    } else if (isDevisFilter === "website") {
      filtered = filtered.filter((item) => item.is_devis === 1)
    }

    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter(
        (item) =>
          item.client_nom?.toLowerCase().includes(searchLower) ||
          item.client_email?.toLowerCase().includes(searchLower) ||
          item.produits?.nom?.toLowerCase().includes(searchLower) ||
          item.id.toString().includes(searchLower),
      )
    }

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((item) => item.statut === statusFilter)
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any
      let bValue: any

      switch (sortBy) {
        case "date_creation":
          aValue = new Date(a.date_creation || "")
          bValue = new Date(b.date_creation || "")
          break
        case "client_nom":
          aValue = a.client_nom || ""
          bValue = b.client_nom || ""
          break
        case "statut":
          aValue = a.statut || ""
          bValue = b.statut || ""
          break
        case "quantite":
          aValue = a.quantite || 0
          bValue = b.quantite || 0
          break
        default:
          aValue = a.date_creation || ""
          bValue = b.date_creation || ""
      }

      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

    setFilteredDevis(filtered)
    setCurrentPage(1) // Reset to first page when filters change
  }

  const handleClearFilters = () => {
    setSearchTerm("")
    setStatusFilter("all")
    setIsDevisFilter("internal")
    setSortBy("date_creation")
    setSortOrder("desc")
  }

  const handleRetry = () => {
    setLoading(true)
    setError(null)
    checkAuthAndFetchDevis()
  }

  useEffect(() => {
    console.log("[v0] Current page changed to:", currentPage)
  }, [currentPage])

  // Pagination
  const totalPages = Math.ceil(filteredDevis.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentDevis = filteredDevis.slice(startIndex, endIndex)

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Sidebar />
        <main className="md:ml-64">
          <div className="p-4 sm:p-6 lg:p-8">
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-red-600" />
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Sidebar />
        <main className="md:ml-64">
          <div className="p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <AlertCircle className="h-12 w-12 text-red-500" />
              <h3 className="text-lg font-medium text-gray-900">Erreur de chargement</h3>
              <p className="text-gray-500 text-center max-w-md">{error}</p>
              <Button onClick={handleRetry} className="bg-red-600 hover:bg-red-700">
                Réessayer
              </Button>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="md:ml-64">
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="mb-6 lg:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-black">Gestion des Commandes</h1>
            <p className="text-gray-600 mt-2">Suivez et gérez toutes vos commandes</p>
          </div>

          {/* Filters */}
          <div className="mb-6">
            <DevisFilters
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              isDevisFilter={isDevisFilter}
              onIsDevisFilterChange={setIsDevisFilter}
              sortBy={sortBy}
              onSortChange={setSortBy}
              sortOrder={sortOrder}
              onSortOrderChange={setSortOrder}
              onClearFilters={handleClearFilters}
            />
          </div>

          {/* Results count */}
          <div className="mb-4">
            <p className="text-sm text-gray-600">
              {filteredDevis.length} commande{filteredDevis.length !== 1 ? "s" : ""} trouvée
              {filteredDevis.length !== 1 ? "s" : ""}
              {searchTerm && ` pour "${searchTerm}"`}
            </p>
          </div>

          {/* Devis Grid - 2 columns on desktop, 1 on mobile */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 mb-6">
            {currentDevis.map((devisItem) => (
              <Card key={devisItem.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4 sm:p-6">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-semibold text-black">
                          Commande : {devisItem.name || devisItem.id}
                        </h3>
                        <Badge className={getStatusColor(devisItem.statut || "Nouveau")}>
                          {devisItem.statut || "Nouveau"}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-2">
                        {devisItem.is_guest ? (
                          <User className="h-4 w-4 text-gray-400" title="Client invité" />
                        ) : (
                          <UserCheck className="h-4 w-4 text-green-600" title="Client connecté" />
                        )}
                        <span className="text-xs text-gray-500">{devisItem.is_guest ? "Invité" : "Connecté"}</span>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="space-y-2 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Client:</span> {devisItem.client_nom || "N/A"}
                      </div>
                      <div className="break-all">
                        <span className="font-medium">Email:</span> {devisItem.client_email || "N/A"}
                      </div>
                      {devisItem.tracking_number && (
                        <div>
                          <span className="font-medium">Numéro de suivi:</span> {devisItem.tracking_number}
                        </div>
                      )}
                      <div>
                        <span className="font-medium">Produit:</span> {devisItem.produits?.nom || "N/A"}
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-medium">Quantité:</span> {devisItem.quantite}
                        </div>
                        <div className="flex items-center text-gray-500">
                          <Calendar className="h-4 w-4 mr-1" />
                          {devisItem.date_creation
                            ? new Date(devisItem.date_creation).toLocaleDateString("fr-FR")
                            : "N/A"}
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    {typeof devisItem.description === "string" && devisItem.description && (
                      <p className="text-gray-700 line-clamp-2 text-sm">{devisItem.description}</p>
                    )}

                    {/* Action */}
                    <div className="pt-2">
                      <Link href={`/devis/${devisItem.id}`}>
                        <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white w-full">
                          <Eye className="h-4 w-4 mr-2" />
                          Voir les détails
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Empty State */}
          {filteredDevis.length === 0 && !loading && !error && (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm || statusFilter !== "all" || isDevisFilter !== "internal"
                  ? "Aucune commande trouvée"
                  : "Aucune commande"}
              </h3>
              <p className="text-gray-500">
                {searchTerm || statusFilter !== "all" || isDevisFilter !== "internal"
                  ? "Essayez de modifier vos critères de recherche"
                  : "Les commandes apparaîtront ici une fois créées"}
              </p>
            </div>
          )}

          {/* Pagination */}
          {filteredDevis.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              itemsPerPage={itemsPerPage}
              totalItems={filteredDevis.length}
            />
          )}
        </div>
      </main>
    </div>
  )
}

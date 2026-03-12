import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Sidebar from "@/components/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import WebsiteDevisTable from "@/components/website-devis-table"
import { getWebsiteDevisPaginated } from "@/lib/actions/website-devis"
import { AlertCircle, FileText } from "lucide-react"

export default async function WebsiteDevisPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string }>
}) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const params = await searchParams
  const page = Number.parseInt(params.page || "1")
  const search = params.search || ""

  console.log("[v0] WebsiteDevisPage - page:", page, "search:", search)

  const { data: devis, count, limit, totalPages } = await getWebsiteDevisPaginated(page, 10, search)

  console.log("[v0] Fetched devis count:", devis.length, "total pages:", totalPages)

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="md:ml-64">
        <div className="p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <div className="mb-6 lg:mb-8">
            <div className="flex items-center gap-3 mb-2">
              <FileText className="h-8 w-8 text-red-600" />
              <h1 className="text-2xl sm:text-3xl font-bold text-black">Demandes de Devis Site Web</h1>
            </div>
            <p className="text-gray-600">Gérer les devis provenant du site web - Confirmer ou rejeter les demandes</p>
          </div>

          {/* Stats Card */}
          {count > 0 && (
            <Card className="mb-6 lg:mb-8 border-l-4 border-l-orange-600">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Demandes en attente</CardTitle>
                <AlertCircle className="h-5 w-5 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-black">{count}</div>
                <p className="text-sm text-gray-500 mt-1">À traiter</p>
              </CardContent>
            </Card>
          )}

          {/* Devis Table */}
          <WebsiteDevisTable
            devis={devis}
            count={count}
            page={page}
            limit={10}
            totalPages={totalPages}
            search={search}
          />
        </div>
      </main>
    </div>
  )
}

import { redirect } from "next/navigation"
import Sidebar from "@/components/sidebar"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { getDevisById } from "@/lib/supabase/queries"
import { createServerClient } from "@/lib/supabase/server"
import DevisDetailClient from "@/components/devis-detail-client"
import { getDevisHistory } from "@/lib/actions/devis-history"

export default async function DevisDetailPage({ params }: { params: { id: string } }) {
  const supabase = createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const devis = await getDevisById(params.id)

  if (!devis) {
    redirect("/devis")
  }

  const history = await getDevisHistory(Number.parseInt(params.id))

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="md:ml-64">
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="flex items-center mb-6 lg:mb-8">
            <Link href="/devis">
              <Button variant="ghost" className="mr-4 text-gray-600 hover:text-red-600">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-black">Commande {devis.name || `#${devis.id}`}</h1>
              <p className="text-gray-600 mt-2">
                Créé le {new Date(devis.date_creation || "").toLocaleDateString("fr-FR")}
              </p>
            </div>
          </div>

          <DevisDetailClient initialDevis={devis} history={history} />
        </div>
      </main>
    </div>
  )
}

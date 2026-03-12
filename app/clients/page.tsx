import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Sidebar from "@/components/sidebar"
import { ClientsTable } from "@/components/clients-table"

export default async function ClientsPage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="md:ml-64">
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="mb-6 lg:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-black">Gestion des Clients</h1>
            <p className="text-gray-600 mt-2">Gérez vos clients et leurs informations</p>
          </div>

          <ClientsTable />
        </div>
      </main>
    </div>
  )
}

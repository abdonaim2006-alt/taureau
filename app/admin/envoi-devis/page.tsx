import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Sidebar from "@/components/sidebar"
import { EnvoiDevisForm } from "@/components/envoi-devis-form"

export default async function EnvoiDevisPage() {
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
            <h1 className="text-2xl sm:text-3xl font-bold text-black">Envoi de Devis</h1>
            <p className="text-gray-600 mt-2">Envoyez les devis finalisés à vos clients par email</p>
          </div>

          <div className="max-w-2xl">
            <EnvoiDevisForm />
          </div>
        </div>
      </main>
    </div>
  )
}

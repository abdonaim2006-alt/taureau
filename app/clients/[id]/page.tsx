import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import Sidebar from "@/components/sidebar"
import { ClientDetails } from "@/components/client-details"

interface PageProps {
  params: {
    id: string
  }
}

export default async function ClientDetailPage({ params }: PageProps) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch client data
  const { data: client, error } = await supabase.from("profiles").select("*").eq("id", params.id).single()

  if (error || !client) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="md:ml-64">
        <div className="p-4 sm:p-6 lg:p-8">
          <ClientDetails client={client} />
        </div>
      </main>
    </div>
  )
}

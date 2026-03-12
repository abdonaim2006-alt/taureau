import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Sidebar from "@/components/sidebar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ClientAccountForm } from "@/components/client-account-form"
import { DevisCreationForm } from "@/components/devis-creation-form"
import { ClientPasswordManager } from "@/components/client-password-manager"

export default async function AdminCreationPage() {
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
            <h1 className="text-2xl sm:text-3xl font-bold text-black">Création Administrative</h1>
            <p className="text-gray-600 mt-2">Créez des comptes clients et des commandes manuellement</p>
          </div>

          <Tabs defaultValue="clients" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="clients">Création de Comptes Clients</TabsTrigger>
              <TabsTrigger value="devis">Création de Commandes</TabsTrigger>
              <TabsTrigger value="passwords">Gestion des Mots de Passe</TabsTrigger>
            </TabsList>

            <TabsContent value="clients" className="max-w-2xl">
              <ClientAccountForm />
            </TabsContent>

            <TabsContent value="devis" className="max-w-2xl">
              <DevisCreationForm />
            </TabsContent>

            <TabsContent value="passwords" className="w-full">
              <ClientPasswordManager />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}

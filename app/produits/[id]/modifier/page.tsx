import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Sidebar from "@/components/sidebar"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import ProductForm from "@/components/product-form"

export default async function ModifierProduitPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: produit } = await supabase.from("produits").select("*").eq("id", params.id).single()

  if (!produit) {
    redirect("/produits")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="md:ml-64">
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="flex items-center mb-6 lg:mb-8">
            <Link href="/produits">
              <Button variant="ghost" className="mr-4 text-gray-600 hover:text-red-600">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-black">Modifier Produit</h1>
              <p className="text-gray-600 mt-2">Modifiez les informations du produit</p>
            </div>
          </div>

          <div className="max-w-4xl">
            <ProductForm produit={produit} isEditing={true} />
          </div>
        </div>
      </main>
    </div>
  )
}

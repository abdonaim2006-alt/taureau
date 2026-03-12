"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Check, AlertCircle } from "lucide-react"
import { createDevis } from "@/lib/actions/devis"
import { supabase } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

const PELLICULAGE_OPTIONS = ["soft touch", "mat", "brillant"]

// Function to get product info based on product name
const getProductInfo = (productName: string, productId: number) => {
  const name = productName.toLowerCase()

  if (name.includes("boîte") || name.includes("boite") || name.includes("luxe")) {
    return { min: 50, showPelliculage: false, displayName: "boîtes de luxe" }
  } else if (name.includes("étui") || name.includes("etui")) {
    return { min: 50, showPelliculage: true, displayName: "étuis" }
  } else if (name.includes("étiquette") || name.includes("etiquette")) {
    return { min: 10000, showPelliculage: false, displayName: "étiquettes" }
  }

  // Fallback to ID-based mapping if name doesn't match
  switch (productId) {
    case 1:
      return { min: 50, showPelliculage: false, displayName: "boîtes de luxe" }
    case 2:
      return { min: 50, showPelliculage: true, displayName: "étuis" }
    case 3:
      return { min: 10000, showPelliculage: false, displayName: "étiquettes" }
    default:
      return { min: 1, showPelliculage: false, displayName: "produit" }
  }
}

export function DevisCreationForm() {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [clients, setClients] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [selectedProduct, setSelectedProduct] = useState<string>("")
  const [selectedProductInfo, setSelectedProductInfo] = useState<any>(null)
  const [quantite, setQuantite] = useState<string>("")
  const [pelliculage, setPelliculage] = useState<string>("")
  const [createdDevis, setCreatedDevis] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchClientsAndProducts()
  }, [])

  const fetchClientsAndProducts = async () => {
    setLoading(true)
    setError(null)
    try {
      // Fetch clients
      const { data: clientsData, error: clientsError } = await supabase
        .from("profiles")
        .select("id, nom, email")
        .eq("role", "client")
        .order("nom")

      if (clientsError) throw clientsError

      // Fetch products
      const { data: productsData, error: productsError } = await supabase
        .from("produits")
        .select("id, nom")
        .order("nom")

      if (productsError) throw productsError

      setClients(clientsData || [])
      setProducts(productsData || [])
    } catch (error: any) {
      console.error("Error fetching data:", error)
      setError("Erreur lors du chargement des données. Veuillez réessayer.")
    } finally {
      setLoading(false)
    }
  }

  const handleProductChange = (value: string) => {
    setSelectedProduct(value)
    setPelliculage("") // Reset pelliculage when product changes

    // Find the selected product and get its info
    const product = products.find((p) => p.id.toString() === value)
    if (product) {
      const productInfo = getProductInfo(product.nom, product.id)
      setSelectedProductInfo(productInfo)
      setQuantite(productInfo.min.toString())
    }
  }

  const handleSubmit = async (formData: FormData) => {
    setIsSubmitting(true)
    try {
      // Add pelliculage to form data if it's required for this product
      if (selectedProductInfo?.showPelliculage && pelliculage) {
        formData.append("pelliculage", pelliculage)
      }

      const result = await createDevis(formData)

      if (result.error) {
        toast({
          title: "Erreur",
          description: result.error,
          variant: "destructive",
        })
      } else if (result.success) {
        toast({
          title: "Succès",
          description: result.message,
          variant: "default",
        })
        setCreatedDevis(result)
        // Reset form
        document.getElementById("devis-form")?.reset()
        setSelectedProduct("")
        setSelectedProductInfo(null)
        setQuantite("")
        setPelliculage("")
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Une erreur inattendue s'est produite",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-red-600" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <AlertCircle className="h-12 w-12 text-red-500" />
            <p className="text-gray-700 text-center">{error}</p>
            <Button onClick={fetchClientsAndProducts} className="bg-red-600 hover:bg-red-700">
              Réessayer
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-black">Créer une commande pour un client existant</CardTitle>
      </CardHeader>
      <CardContent>
        {createdDevis ? (
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-md p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Check className="h-5 w-5 text-green-600" />
                <h3 className="font-medium text-green-800">Commande créée avec succès</h3>
              </div>
              <p className="text-sm text-gray-700 mb-4">La commande a été créée et associée au client sélectionné.</p>
              <div className="flex space-x-3">
                <Link href={`/devis/${createdDevis.devisId}`}>
                  <Button className="bg-red-600 hover:bg-red-700">Voir la commande</Button>
                </Link>
                <Button variant="outline" onClick={() => setCreatedDevis(null)}>
                  Créer une autre commande
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <form id="devis-form" action={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="userId" className="block text-sm font-medium text-gray-700">
                Client *
              </label>
              <Select name="userId" required>
                <SelectTrigger className="border-gray-300 focus:border-red-500 focus:ring-red-500">
                  <SelectValue placeholder="Sélectionner un client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.nom} ({client.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="produitId" className="block text-sm font-medium text-gray-700">
                Produit *
              </label>
              <Select name="produitId" required value={selectedProduct} onValueChange={handleProductChange}>
                <SelectTrigger className="border-gray-300 focus:border-red-500 focus:ring-red-500">
                  <SelectValue placeholder="Sélectionner un produit" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((product) => {
                    const productInfo = getProductInfo(product.nom, product.id)
                    return (
                      <SelectItem key={product.id} value={product.id.toString()}>
                        {product.nom} (Min: {productInfo.min})
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="quantite" className="block text-sm font-medium text-gray-700">
                Quantité *
              </label>
              <Input
                id="quantite"
                name="quantite"
                type="number"
                value={quantite}
                onChange={(e) => setQuantite(e.target.value)}
                required
                min={selectedProductInfo?.min || 1}
                className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                placeholder="Quantité"
              />
              {selectedProductInfo && (
                <p className="text-xs text-gray-500">
                  Quantité minimale: {selectedProductInfo.min} pour les {selectedProductInfo.displayName}
                </p>
              )}
            </div>

            {/* Pelliculage field - only show when required */}
            {selectedProductInfo?.showPelliculage && (
              <div className="space-y-2">
                <label htmlFor="pelliculage" className="block text-sm font-medium text-gray-700">
                  Pelliculage *
                </label>
                <Select name="pelliculage" required value={pelliculage} onValueChange={setPelliculage}>
                  <SelectTrigger className="border-gray-300 focus:border-red-500 focus:ring-red-500">
                    <SelectValue placeholder="Sélectionner le type de pelliculage" />
                  </SelectTrigger>
                  <SelectContent>
                    {PELLICULAGE_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option.charAt(0).toUpperCase() + option.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="dimensions" className="block text-sm font-medium text-gray-700">
                Dimensions
              </label>
              <Input
                id="dimensions"
                name="dimensions"
                className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                placeholder="ex: 10x15cm"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <Textarea
                id="description"
                name="description"
                rows={3}
                className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                placeholder="Détails supplémentaires sur la commande"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="statut" className="block text-sm font-medium text-gray-700">
                Statut initial
              </label>
              <Select name="statut" defaultValue="Nouveau">
                <SelectTrigger className="border-gray-300 focus:border-red-500 focus:ring-red-500">
                  <SelectValue placeholder="Statut de la commande" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Nouveau">Nouveau</SelectItem>
                  <SelectItem value="En cours">En cours</SelectItem>
                  <SelectItem value="Confirmé">Confirmé</SelectItem>
                  <SelectItem value="Payé">Payé</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" className="w-full bg-red-600 hover:bg-red-700" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Création en cours...
                </>
              ) : (
                "Créer la commande"
              )}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  )
}

"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, AlertCircle, Upload, X } from "lucide-react"
import { createDevis } from "@/lib/actions/devis"
import { supabase } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"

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

interface ClientDevisFormProps {
  clientId: string
  onSuccess: () => void
}

export function ClientDevisForm({ clientId, onSuccess }: ClientDevisFormProps) {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [products, setProducts] = useState<any[]>([])
  const [selectedProduct, setSelectedProduct] = useState<string>("")
  const [selectedProductInfo, setSelectedProductInfo] = useState<any>(null)
  const [quantite, setQuantite] = useState<string>("50") // Set default quantity to 50
  const [pelliculage, setPelliculage] = useState<string>("")
  const [name, setName] = useState<string>("")
  const [uploadedImages, setUploadedImages] = useState<string[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dimensions, setDimensions] = useState<string>("")
  const [dimensionsError, setDimensionsError] = useState<string>("")

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    setLoading(true)
    setError(null)
    try {
      const { data: productsData, error: productsError } = await supabase
        .from("produits")
        .select("id, nom")
        .order("nom")

      if (productsError) throw productsError

      setProducts(productsData || [])
    } catch (error: any) {
      console.error("Error fetching products:", error)
      setError("Erreur lors du chargement des produits. Veuillez réessayer.")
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
      setQuantite(Math.max(50, productInfo.min).toString())
    }
  }

  const handleDimensionsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value

    // Only allow digits, 'x', and spaces
    value = value.replace(/[^0-9x\s]/g, "")

    // Replace spaces with 'x' for auto-formatting
    value = value.replace(/\s+/g, "x")

    // Prevent more than 2 'x' characters (for 3 dimensions)
    const xCount = (value.match(/x/g) || []).length
    if (xCount > 2) {
      return // Don't update if more than 2 'x' characters
    }

    setDimensions(value)

    // Validate format in real-time
    validateDimensions(value)
  }

  const validateDimensions = (value: string) => {
    if (!value.trim()) {
      setDimensionsError("Les dimensions sont obligatoires")
      return false
    }

    // Check for exact format: number x number x number
    const dimensionRegex = /^\d+x\d+x\d+$/
    if (!dimensionRegex.test(value)) {
      setDimensionsError("Format requis: 10x20x30 (trois nombres séparés par 'x')")
      return false
    }

    setDimensionsError("")
    return true
  }

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)
    try {
      const uploadPromises = Array.from(files).map(async (file) => {
        const fileExt = file.name.split(".").pop()
        const fileName = `${Math.random()}.${fileExt}`
        const filePath = `devis-images/${fileName}`

        const { error: uploadError } = await supabase.storage.from("images").upload(filePath, file)

        if (uploadError) throw uploadError

        const { data } = supabase.storage.from("images").getPublicUrl(filePath)

        return data.publicUrl
      })

      const imageUrls = await Promise.all(uploadPromises)
      setUploadedImages((prev) => [...prev, ...imageUrls])

      toast({
        title: "Succès",
        description: `${imageUrls.length} image(s) téléchargée(s)`,
        variant: "default",
      })
    } catch (error) {
      console.error("Error uploading images:", error)
      toast({
        title: "Erreur",
        description: "Erreur lors du téléchargement des images",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
    }
  }

  const removeImage = (indexToRemove: number) => {
    setUploadedImages((prev) => prev.filter((_, index) => index !== indexToRemove))
  }

  const handleSubmit = async (formData: FormData) => {
    if (!validateDimensions(dimensions)) {
      toast({
        title: "Erreur de validation",
        description: "Veuillez corriger le format des dimensions",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    try {
      // Add the client ID to the form data
      formData.append("userId", clientId)

      if (name.trim()) {
        formData.append("name", name.trim())
      }

      formData.append("dimensions", dimensions)

      if (uploadedImages.length > 0) {
        formData.append("images", JSON.stringify(uploadedImages))
      }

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
        onSuccess()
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
      <div className="flex justify-center items-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-8 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-gray-700 text-center">{error}</p>
        <Button onClick={fetchProducts} className="bg-red-600 hover:bg-red-700">
          Réessayer
        </Button>
      </div>
    )
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
          Nom (optionnel)
        </label>
        <Input
          id="name"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border-gray-300 focus:border-red-500 focus:ring-red-500"
          placeholder="Nom pour cette commande"
        />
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
          min={Math.max(50, selectedProductInfo?.min || 50)} // Ensure minimum is at least 50
          className="border-gray-300 focus:border-red-500 focus:ring-red-500"
          placeholder="Quantité (minimum 50)"
        />
        {selectedProductInfo && (
          <p className="text-xs text-gray-500">
            Quantité minimale: {Math.max(50, selectedProductInfo.min)} pour les {selectedProductInfo.displayName}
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
          Dimensions *
        </label>
        <Input
          id="dimensions"
          name="dimensions"
          value={dimensions}
          onChange={handleDimensionsChange}
          required
          className={`border-gray-300 focus:border-red-500 focus:ring-red-500 ${
            dimensionsError ? "border-red-500" : ""
          }`}
          placeholder="Exemple: 12x4x4"
        />
        {dimensionsError && (
          <p className="text-xs text-red-500 flex items-center">
            <AlertCircle className="h-3 w-3 mr-1" />
            {dimensionsError}
          </p>
        )}
        <p className="text-xs text-gray-500">Format requis: trois dimensions séparées par 'x' (ex: 12x4x4)</p>
      </div>

      {/* Image upload section */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Images (optionnel)</label>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
          <div className="text-center">
            <Upload className="mx-auto h-8 w-8 text-gray-400" />
            <div className="mt-2">
              <label htmlFor="images" className="cursor-pointer">
                <span className="text-sm text-gray-600">Cliquez pour télécharger des images ou glissez-déposez</span>
                <input
                  id="images"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={isUploading}
                />
              </label>
            </div>
            <p className="text-xs text-gray-500 mt-1">PNG, JPG, GIF jusqu'à 10MB chacune</p>
          </div>
        </div>

        {/* Display uploaded images */}
        {uploadedImages.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
            {uploadedImages.map((imageUrl, index) => (
              <div key={index} className="relative group">
                <img
                  src={imageUrl || "/placeholder.svg"}
                  alt={`Upload ${index + 1}`}
                  className="w-full h-20 object-cover rounded border"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {isUploading && (
          <div className="flex items-center justify-center py-2">
            <Loader2 className="h-4 w-4 animate-spin text-red-600 mr-2" />
            <span className="text-sm text-gray-600">Téléchargement en cours...</span>
          </div>
        )}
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
          placeholder="Détails supplémentaires sur le devis"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="statut" className="block text-sm font-medium text-gray-700">
          Statut initial
        </label>
        <Select name="statut" defaultValue="Nouveau">
          <SelectTrigger className="border-gray-300 focus:border-red-500 focus:ring-red-500">
            <SelectValue placeholder="Statut du devis" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Nouveau">Nouveau</SelectItem>
            <SelectItem value="En cours">En cours</SelectItem>
            <SelectItem value="Confirmé">Confirmé</SelectItem>
            <SelectItem value="Payé">Payé</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button type="submit" className="w-full bg-red-600 hover:bg-red-700" disabled={isSubmitting || isUploading}>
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
  )
}

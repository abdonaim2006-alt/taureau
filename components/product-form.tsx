"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import ImageUpload from "./image-upload"
import { createProduit, updateProduit } from "@/lib/actions/produits"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import type { Produit } from "@/lib/types"

interface ProductFormProps {
  produit?: Produit
  isEditing?: boolean
}

export default function ProductForm({ produit, isEditing = false }: ProductFormProps) {
  const router = useRouter()
  const [images, setImages] = useState<string[]>(produit?.images || [])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (formData: FormData) => {
    setIsSubmitting(true)

    // Add images to form data
    formData.append("images", JSON.stringify(images))

    try {
      const result = isEditing && produit ? await updateProduit(produit.id, formData) : await createProduit(formData)

      if (result.success) {
        router.push("/produits")
      } else if (result.error) {
        alert(`Erreur: ${result.error}`)
      }
    } catch (error) {
      alert("Une erreur est survenue")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="text-black">{isEditing ? "Modifier le Produit" : "Nouveau Produit"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-2">
              Nom du Produit *
            </label>
            <Input
              id="nom"
              name="nom"
              defaultValue={produit?.nom}
              required
              className="border-gray-300 focus:border-red-500 focus:ring-red-500"
              placeholder="Entrez le nom du produit"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <Textarea
              id="description"
              name="description"
              defaultValue={produit?.description || ""}
              rows={4}
              className="border-gray-300 focus:border-red-500 focus:ring-red-500"
              placeholder="Décrivez votre produit..."
            />
          </div>

          <ImageUpload images={images} onImagesChange={setImages} maxImages={5} />

          <div className="flex justify-end space-x-4 pt-4">
            <Button type="button" variant="outline" onClick={() => router.push("/produits")} disabled={isSubmitting}>
              Annuler
            </Button>
            <Button type="submit" className="bg-red-600 hover:bg-red-700 text-white" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? "Modification..." : "Création..."}
                </>
              ) : isEditing ? (
                "Mettre à jour"
              ) : (
                "Créer le Produit"
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

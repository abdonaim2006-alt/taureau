"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Upload, X, Plus, Loader2 } from "lucide-react"
import ProductImage from "@/components/product-image"
import { updateDevisImages } from "@/lib/actions/devis"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"

interface ImageManagerProps {
  devisId: string
  images: string[]
  onUpdate: (field: string, newValue: string[]) => void
}

export function ImageManager({ devisId, images, onUpdate }: ImageManagerProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const supabase = createClient()

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)
    const newImageUrls: string[] = []

    try {
      for (const file of Array.from(files)) {
        const fileExt = file.name.split(".").pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
        const filePath = `devis-images/${fileName}`

        const { error: uploadError } = await supabase.storage.from("images").upload(filePath, file)

        if (uploadError) {
          console.error("Upload error:", uploadError)
          toast.error(`Erreur lors du téléchargement de ${file.name}`)
          continue
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("images").getPublicUrl(filePath)

        newImageUrls.push(publicUrl)
      }

      if (newImageUrls.length > 0) {
        const updatedImages = [...images, ...newImageUrls]
        await updateImages(updatedImages)
        toast.success(`${newImageUrls.length} image(s) ajoutée(s)`)
      }
    } catch (error) {
      console.error("Error uploading images:", error)
      toast.error("Erreur lors du téléchargement")
    } finally {
      setIsUploading(false)
      // Reset the input
      event.target.value = ""
    }
  }

  const handleRemoveImage = async (indexToRemove: number) => {
    const updatedImages = images.filter((_, index) => index !== indexToRemove)
    await updateImages(updatedImages)
    toast.success("Image supprimée")
  }

  const updateImages = async (newImages: string[]) => {
    setIsUpdating(true)
    try {
      const result = await updateDevisImages(devisId, newImages)
      if (result.success) {
        onUpdate("images", newImages)
      } else {
        toast.error(result.error || "Erreur lors de la mise à jour")
      }
    } catch (error) {
      toast.error("Erreur lors de la mise à jour")
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Images</h3>
        <div className="flex items-center gap-2">
          <Input
            id="image-upload"
            type="file"
            multiple
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
            disabled={isUploading || isUpdating}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => document.getElementById("image-upload")?.click()}
            disabled={isUploading || isUpdating}
            className="gap-2"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Téléchargement...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Ajouter
              </>
            )}
          </Button>
        </div>
      </div>

      {Array.isArray(images) && images.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((image, index) => (
            <div key={index} className="relative group aspect-square bg-gray-100 rounded-md overflow-hidden">
              <ProductImage src={image} alt={`Image ${index + 1}`} className="w-full h-full object-cover" />
              <Button
                variant="destructive"
                size="sm"
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 h-auto"
                onClick={() => handleRemoveImage(index)}
                disabled={isUpdating}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
          <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 mb-2">Aucune image disponible</p>
          <Button
            variant="outline"
            onClick={() => document.getElementById("image-upload")?.click()}
            disabled={isUploading}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Ajouter des images
          </Button>
        </div>
      )}
    </div>
  )
}

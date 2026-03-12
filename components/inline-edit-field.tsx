"use client"

import type React from "react"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Pencil, Check, X } from "lucide-react"
import { updateDevisField, updateDevisClientField } from "@/lib/actions/devis"
import { useToast } from "@/hooks/use-toast"

interface InlineEditFieldProps {
  devisId: string
  field: string
  value: string | number
  type?: "text" | "number" | "textarea"
  label: string
  icon?: React.ReactNode
  onUpdate?: (field: string, newValue: string | number) => void
  actionType?: "devis" | "client" // Added actionType to determine which update function to use
}

export function InlineEditField({
  devisId,
  field,
  value,
  type = "text",
  label,
  icon,
  onUpdate,
  actionType = "devis", // Default to devis action
}: InlineEditFieldProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(String(value || ""))
  const [isLoading, setIsLoading] = useState(false)
  const [currentValue, setCurrentValue] = useState(value)
  const { toast } = useToast()

  const handleSave = async () => {
    if (editValue === String(currentValue)) {
      setIsEditing(false)
      return
    }

    setIsLoading(true)
    try {
      const newValue = type === "number" ? Number(editValue) : editValue
      setCurrentValue(newValue)
      onUpdate?.(field, newValue)
      setIsEditing(false)

      const result =
        actionType === "client"
          ? await updateDevisClientField(devisId, field, editValue)
          : await updateDevisField(devisId, field, editValue)

      if (result.success) {
        toast({
          title: "Succès",
          description: `${label} mis à jour avec succès`,
          variant: "default",
        })
      } else {
        setCurrentValue(value)
        onUpdate?.(field, value)
        setEditValue(String(value || ""))
        toast({
          title: "Erreur",
          description: result.error || "Erreur lors de la mise à jour",
          variant: "destructive",
        })
      }
    } catch (error) {
      setCurrentValue(value)
      onUpdate?.(field, value)
      setEditValue(String(value || ""))
      toast({
        title: "Erreur",
        description: "Une erreur inattendue s'est produite",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    setEditValue(String(currentValue || ""))
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          {icon}
          <span className="text-sm font-medium text-gray-500">{label}:</span>
        </div>
        <div className="flex items-center space-x-2">
          {type === "textarea" ? (
            <Textarea
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              className="flex-1 text-sm"
              rows={3}
            />
          ) : (
            <Input
              type={type}
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              className="flex-1 text-sm"
            />
          )}
          <Button size="sm" onClick={handleSave} disabled={isLoading} className="bg-green-600 hover:bg-green-700">
            <Check className="h-3 w-3" />
          </Button>
          <Button size="sm" variant="outline" onClick={handleCancel} disabled={isLoading}>
            <X className="h-3 w-3" />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="group flex items-center space-x-2 hover:bg-gray-50 p-2 rounded cursor-pointer"
      onClick={() => setIsEditing(true)}
    >
      {icon}
      <span className="text-sm">
        {label}: {currentValue || "N/A"}
      </span>
      <Pencil className="h-3 w-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity ml-auto" />
    </div>
  )
}

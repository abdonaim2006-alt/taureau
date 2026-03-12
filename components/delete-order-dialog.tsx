"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Trash2, Loader2 } from "lucide-react"
import { deleteDevis } from "@/lib/actions/devis"
import { toast } from "sonner"

interface DeleteOrderDialogProps {
  devisId: string
  orderName?: string
}

export function DeleteOrderDialog({ devisId, orderName }: DeleteOrderDialogProps) {
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState("")
  const [isDeleting, setIsDeleting] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    if (!password.trim()) {
      toast.error("Veuillez entrer le mot de passe")
      return
    }

    setIsDeleting(true)
    try {
      const result = await deleteDevis(devisId, password)

      if (result.success) {
        toast.success("Commande supprimée avec succès")
        setOpen(false)
        router.push("/devis")
      } else {
        toast.error(result.error || "Erreur lors de la suppression")
      }
    } catch (error) {
      toast.error("Erreur lors de la suppression")
    } finally {
      setIsDeleting(false)
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    if (!isDeleting) {
      setOpen(newOpen)
      if (!newOpen) {
        setPassword("")
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="destructive" size="sm" className="gap-2">
          <Trash2 className="h-4 w-4" />
          Supprimer
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-red-600">Supprimer la commande</DialogTitle>
          <DialogDescription>
            Êtes-vous sûr de vouloir supprimer la commande{" "}
            <span className="font-semibold">#{orderName || devisId}</span> ? Cette action est irréversible.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="password">Mot de passe administrateur</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Entrez le mot de passe"
              disabled={isDeleting}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !isDeleting) {
                  handleDelete()
                }
              }}
            />
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isDeleting}>
            Annuler
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={isDeleting || !password.trim()}>
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Suppression...
              </>
            ) : (
              "Supprimer"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

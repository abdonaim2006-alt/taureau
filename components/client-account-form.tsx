"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Check, Copy } from "lucide-react"
import { createClientAccount } from "@/lib/actions/clients"
import { useToast } from "@/hooks/use-toast"

export function ClientAccountForm() {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null)
  const [createdUser, setCreatedUser] = useState<any>(null)

  const handleSubmit = async (formData: FormData) => {
    setIsSubmitting(true)
    try {
      const result = await createClientAccount(formData)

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
        setCreatedUser(result.user)
        setGeneratedPassword(result.user.password)
        // Reset form
        document.getElementById("client-form")?.reset()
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

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copié",
      description: "Informations copiées dans le presse-papier",
      variant: "default",
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-black">Créer un compte client</CardTitle>
      </CardHeader>
      <CardContent>
        {createdUser ? (
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-md p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Check className="h-5 w-5 text-green-600" />
                <h3 className="font-medium text-green-800">Compte créé avec succès</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Nom:</span>
                  <div className="flex items-center">
                    <span className="font-medium">{createdUser.nom}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-2 h-6 w-6 p-0"
                      onClick={() => copyToClipboard(createdUser.nom)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Email:</span>
                  <div className="flex items-center">
                    <span className="font-medium">{createdUser.email}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-2 h-6 w-6 p-0"
                      onClick={() => copyToClipboard(createdUser.email)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Mot de passe:</span>
                  <div className="flex items-center">
                    <span className="font-medium">{generatedPassword}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-2 h-6 w-6 p-0"
                      onClick={() => copyToClipboard(generatedPassword || "")}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
              <Button
                className="w-full mt-4 bg-red-600 hover:bg-red-700"
                onClick={() => {
                  setCreatedUser(null)
                  setGeneratedPassword(null)
                }}
              >
                Créer un autre compte
              </Button>
            </div>
          </div>
        ) : (
          <form id="client-form" action={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="nom" className="block text-sm font-medium text-gray-700">
                Nom du client *
              </label>
              <Input
                id="nom"
                name="nom"
                required
                className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                placeholder="Nom complet du client"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email *
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                placeholder="email@exemple.com"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="telephone" className="block text-sm font-medium text-gray-700">
                Téléphone
              </label>
              <Input
                id="telephone"
                name="telephone"
                className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                placeholder="Numéro de téléphone"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Mot de passe (optionnel)
              </label>
              <Input
                id="password"
                name="password"
                type="password"
                className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                placeholder="Laisser vide pour générer automatiquement"
              />
              <p className="text-xs text-gray-500">Si laissé vide, un mot de passe aléatoire sera généré</p>
            </div>

            <Button type="submit" className="w-full bg-red-600 hover:bg-red-700" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Création en cours...
                </>
              ) : (
                "Créer le compte client"
              )}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  )
}

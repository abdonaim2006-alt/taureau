"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Check, AlertCircle, Copy } from "lucide-react"
import { setupAdminUser } from "@/lib/actions/setup-admin"

export default function PublicSetupPage() {
  const [isCreating, setIsCreating] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleSetupAdmin = async () => {
    setIsCreating(true)
    try {
      const response = await setupAdminUser()
      setResult(response)
    } catch (error) {
      setResult({ error: "Une erreur inattendue s'est produite" })
    } finally {
      setIsCreating(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center text-black">Configuration Administrateur</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!result ? (
            <>
              <p className="text-gray-600 text-center">
                Créer le compte administrateur principal avec les bonnes références d'authentification.
              </p>
              <Button onClick={handleSetupAdmin} disabled={isCreating} className="w-full bg-red-600 hover:bg-red-700">
                {isCreating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Configuration en cours...
                  </>
                ) : (
                  "Configurer l'administrateur"
                )}
              </Button>
            </>
          ) : result.success ? (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-md p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Check className="h-5 w-5 text-green-600" />
                  <h3 className="font-medium text-green-800">Administrateur configuré!</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Email:</span>
                    <div className="flex items-center">
                      <span className="font-medium">{result.credentials.email}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="ml-2 h-6 w-6 p-0"
                        onClick={() => copyToClipboard(result.credentials.email)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Mot de passe:</span>
                    <div className="flex items-center">
                      <span className="font-medium">{result.credentials.password}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="ml-2 h-6 w-6 p-0"
                        onClick={() => copyToClipboard(result.credentials.password)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              <Button
                onClick={() => (window.location.href = "/auth/login")}
                className="w-full bg-red-600 hover:bg-red-700"
              >
                Aller à la connexion
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  <h3 className="font-medium text-red-800">Erreur</h3>
                </div>
                <p className="text-sm text-red-700">{result.error}</p>
              </div>
              <Button onClick={() => setResult(null)} variant="outline" className="w-full">
                Réessayer
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

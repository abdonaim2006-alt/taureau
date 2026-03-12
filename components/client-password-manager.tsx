"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Key, Copy, RefreshCw, Loader2, Check, AlertCircle } from "lucide-react"
import { getClients, regenerateClientPassword } from "@/lib/actions/client-password"
import { useToast } from "@/hooks/use-toast"

interface Client {
  id: string
  email: string
  nom: string
  created_at: string
}

export function ClientPasswordManager() {
  const [clients, setClients] = useState<Client[]>([])
  const [filteredClients, setFilteredClients] = useState<Client[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [passwordMode, setPasswordMode] = useState<"custom" | "generate">("generate")
  const [customPassword, setCustomPassword] = useState("")
  const [generatedPassword, setGeneratedPassword] = useState("")
  const [isUpdating, setIsUpdating] = useState(false)
  const [updateResult, setUpdateResult] = useState<any>(null)
  const { toast } = useToast()

  useEffect(() => {
    loadClients()
  }, [])

  useEffect(() => {
    const filtered = clients.filter(
      (client) =>
        client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.nom.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    setFilteredClients(filtered)
  }, [clients, searchTerm])

  const loadClients = async () => {
    try {
      const response = await getClients()
      if (response.success) {
        setClients(response.clients)
      }
    } catch (error) {
      console.error("Error loading clients:", error)
    } finally {
      setLoading(false)
    }
  }

  const generateStrongPassword = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*"
    let password = ""
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setGeneratedPassword(password)
  }

  const handleClientClick = (client: Client) => {
    setSelectedClient(client)
    setIsDialogOpen(true)
    setUpdateResult(null)
    setCustomPassword("")
    generateStrongPassword()
  }

  const handlePasswordUpdate = async () => {
    if (!selectedClient) return

    const password = passwordMode === "custom" ? customPassword : generatedPassword
    if (!password) return

    setIsUpdating(true)
    try {
      const response = await regenerateClientPassword(selectedClient.id, password)
      setUpdateResult(response)
    } catch (error) {
      setUpdateResult({ error: "Une erreur inattendue s'est produite" })
    } finally {
      setIsUpdating(false)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast({
        description: "Copié dans le presse-papiers",
        duration: 2000,
      })
    } catch (error) {
      toast({
        variant: "destructive",
        description: "Erreur lors de la copie",
        duration: 2000,
      })
    }
  }

  const resetDialog = () => {
    setIsDialogOpen(false)
    setSelectedClient(null)
    setUpdateResult(null)
    setCustomPassword("")
    setGeneratedPassword("")
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Chargement des clients...</span>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Key className="h-5 w-5" />
          Gestion des mots de passe clients
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Rechercher un client..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Clients Table */}
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Date création</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients.map((client) => (
                <TableRow key={client.id} className="cursor-pointer hover:bg-gray-50">
                  <TableCell className="font-medium">{client.nom}</TableCell>
                  <TableCell>{client.email}</TableCell>
                  <TableCell>{new Date(client.created_at).toLocaleDateString("fr-FR")}</TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleClientClick(client)}
                      className="flex items-center gap-2"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Régénérer
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {filteredClients.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            {searchTerm ? "Aucun client trouvé" : "Aucun client enregistré"}
          </div>
        )}

        {/* Password Update Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={resetDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Régénérer le mot de passe - {selectedClient?.nom}</DialogTitle>
            </DialogHeader>

            {!updateResult ? (
              <div className="space-y-4">
                <Tabs value={passwordMode} onValueChange={(value) => setPasswordMode(value as "custom" | "generate")}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="generate">Générer automatiquement</TabsTrigger>
                    <TabsTrigger value="custom">Choisir le mot de passe</TabsTrigger>
                  </TabsList>

                  <TabsContent value="generate" className="space-y-4">
                    <div className="space-y-2">
                      <Label>Mot de passe généré</Label>
                      <div className="flex items-center gap-2">
                        <Input value={generatedPassword} readOnly className="font-mono" />
                        <Button variant="outline" size="sm" onClick={() => copyToClipboard(generatedPassword)}>
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={generateStrongPassword}>
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="custom" className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="custom-password">Nouveau mot de passe</Label>
                      <Input
                        id="custom-password"
                        type="password"
                        value={customPassword}
                        onChange={(e) => setCustomPassword(e.target.value)}
                        placeholder="Entrez le nouveau mot de passe"
                      />
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="flex gap-2 pt-4">
                  <Button
                    onClick={handlePasswordUpdate}
                    disabled={isUpdating || (passwordMode === "custom" && !customPassword)}
                    className="flex-1 bg-red-600 hover:bg-red-700"
                  >
                    {isUpdating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Mise à jour...
                      </>
                    ) : (
                      "Mettre à jour le mot de passe"
                    )}
                  </Button>
                  <Button variant="outline" onClick={resetDialog}>
                    Annuler
                  </Button>
                </div>
              </div>
            ) : updateResult.success ? (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-md p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Check className="h-5 w-5 text-green-600" />
                    <h3 className="font-medium text-green-800">Mot de passe mis à jour!</h3>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700">Email:</span>
                      <div className="flex items-center">
                        <span className="font-medium">{selectedClient?.email}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="ml-2 h-6 w-6 p-0"
                          onClick={() => copyToClipboard(selectedClient?.email || "")}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700">Nouveau mot de passe:</span>
                      <div className="flex items-center">
                        <span className="font-mono text-sm">{updateResult.newPassword}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="ml-2 h-6 w-6 p-0"
                          onClick={() => copyToClipboard(updateResult.newPassword)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
                <Button onClick={resetDialog} className="w-full">
                  Fermer
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <AlertCircle className="h-5 w-5 text-red-600" />
                    <h3 className="font-medium text-red-800">Erreur</h3>
                  </div>
                  <p className="text-sm text-red-700">{updateResult.error}</p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => setUpdateResult(null)} variant="outline" className="flex-1">
                    Réessayer
                  </Button>
                  <Button onClick={resetDialog} variant="outline">
                    Fermer
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}

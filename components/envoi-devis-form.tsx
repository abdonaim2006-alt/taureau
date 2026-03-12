"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
// import { Textarea } from "@/components/ui/textarea"; // Removed
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Loader2, Check, AlertCircle, Mail, FileText, User, UserCheck } from "lucide-react"
import { supabase } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"

const getStatusColor = (status: string) => {
  switch (status) {
    case "Nouveau":
      return "bg-blue-100 text-blue-800"
    case "En cours":
      return "bg-yellow-100 text-yellow-800"
    case "Confirmé":
      return "bg-green-100 text-green-800"
    case "Payé":
      return "bg-green-100 text-green-800"
    case "En production":
      return "bg-purple-100 text-purple-800"
    case "Prêt":
      return "bg-indigo-100 text-indigo-800"
    case "Expédié":
      return "bg-blue-100 text-blue-800"
    case "Livré":
      return "bg-green-100 text-green-800"
    case "Envoyé":
      return "bg-cyan-100 text-cyan-800"
    case "Refusé":
      return "bg-red-100 text-red-800"
    case "Expiré":
      return "bg-gray-100 text-gray-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

export function EnvoiDevisForm() {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [devisList, setDevisList] = useState<any[]>([])
  const [selectedDevis, setSelectedDevis] = useState<string>("")
  const [selectedDevisInfo, setSelectedDevisInfo] = useState<any>(null)
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  // const [customMessage, setCustomMessage] = useState(""); // Removed
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [emailSent, setEmailSent] = useState(false)

  useEffect(() => {
    fetchDevis()
  }, [])

  const fetchDevis = async () => {
    setLoading(true)
    setError(null)
    try {
      // Fetch devis with product and client information
      const { data: devisData, error: devisError } = await supabase
        .from("devis")
        .select(`
          *,
          produits (nom)
        `)
        .order("date_creation", { ascending: false })

      if (devisError) throw devisError

      if (!devisData || devisData.length === 0) {
        setDevisList([])
        setLoading(false)
        return
      }

      // Get unique user_ids that are not null
      const userIds = [...new Set(devisData.filter((d) => d.user_id).map((d) => d.user_id))]

      let profilesData: any[] = []
      if (userIds.length > 0) {
        // Fetch profiles for connected users
        const { data: profiles, error: profilesError } = await supabase
          .from("profiles")
          .select("id, nom, email")
          .in("id", userIds)

        if (profilesError) {
          console.error("Error fetching profiles:", profilesError)
        } else {
          profilesData = profiles || []
        }
      }

      // Create a map of profiles by user_id for quick lookup
      const profilesMap = profilesData.reduce(
        (acc, profile) => {
          acc[profile.id] = profile
          return acc
        },
        {} as Record<string, any>,
      )

      // Merge client information
      const enrichedData = devisData.map((devis) => {
        const profile = devis.user_id ? profilesMap[devis.user_id] : null

        return {
          ...devis,
          client_nom: devis.nom || profile?.nom || "N/A",
          client_email: devis.email || profile?.email || "N/A",
          is_guest: !devis.user_id,
        }
      })

      setDevisList(enrichedData)
    } catch (error: any) {
      console.error("Error fetching devis:", error)
      setError("Erreur lors du chargement des devis. Veuillez réessayer.")
    } finally {
      setLoading(false)
    }
  }

  const handleDevisChange = (value: string) => {
    setSelectedDevis(value)
    const devis = devisList.find((d) => d.id.toString() === value)
    setSelectedDevisInfo(devis)
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (file.type !== "application/pdf") {
        toast({
          title: "Erreur",
          description: "Veuillez sélectionner un fichier PDF",
          variant: "destructive",
        })
        return
      }
      if (file.size > 10 * 1024 * 1024) {
        // 10MB limit
        toast({
          title: "Erreur",
          description: "Le fichier ne doit pas dépasser 10MB",
          variant: "destructive",
        })
        return
      }
      setPdfFile(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedDevis || !pdfFile) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un devis et un fichier PDF",
        variant: "destructive",
      })
      return
    }

    if (!selectedDevisInfo?.client_email || selectedDevisInfo.client_email === "N/A") {
      toast({
        title: "Erreur",
        description: "Email client non disponible pour ce devis",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    try {
      const formData = new FormData()
      formData.append("devisId", selectedDevis)
      formData.append("pdfFile", pdfFile)
      // formData.append("customMessage", customMessage); // Removed

      const response = await fetch("/api/send-devis", {
        method: "POST",
        body: formData,
      })

      const result = await response.json()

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
        setEmailSent(true)
        // Reset form
        setSelectedDevis("")
        setSelectedDevisInfo(null)
        setPdfFile(null)
        // setCustomMessage(""); // Removed
        // Refresh devis list to show updated status
        fetchDevis()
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
            <Button onClick={fetchDevis} className="bg-red-600 hover:bg-red-700">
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
        <CardTitle className="text-black flex items-center">
          <Mail className="h-5 w-5 mr-2 text-red-600" />
          Envoyer un Devis par Email
        </CardTitle>
      </CardHeader>
      <CardContent>
        {emailSent ? (
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-md p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Check className="h-5 w-5 text-green-600" />
                <h3 className="font-medium text-green-800">Email envoyé avec succès!</h3>
              </div>
              <p className="text-sm text-gray-700 mb-4">
                Le devis a été envoyé au client et le statut a été mis à jour.
              </p>
              <Button variant="outline" onClick={() => setEmailSent(false)}>
                Envoyer un autre devis
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="devis" className="block text-sm font-medium text-gray-700">
                Sélectionner un Devis *
              </label>
              <Select value={selectedDevis} onValueChange={handleDevisChange} required>
                <SelectTrigger className="border-gray-300 focus:border-red-500 focus:ring-red-500">
                  <SelectValue placeholder="Choisir un devis à envoyer" />
                </SelectTrigger>
                <SelectContent>
                  {devisList.map((devis) => (
                    <SelectItem key={devis.id} value={devis.id.toString()}>
                      <div className="flex items-center justify-between w-full">
                        <span>
                          Devis #{devis.id} - {devis.client_nom} ({devis.produits?.nom})
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Devis Information Display */}
            {selectedDevisInfo && (
              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                <h3 className="font-medium text-gray-900">Informations du Devis</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Client:</span>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{selectedDevisInfo.client_nom}</span>
                      {selectedDevisInfo.is_guest ? (
                        <User className="h-4 w-4 text-gray-400" title="Client invité" />
                      ) : (
                        <UserCheck className="h-4 w-4 text-green-600" title="Client connecté" />
                      )}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Email:</span>
                    <p className="font-medium break-all">{selectedDevisInfo.client_email}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Produit:</span>
                    <p className="font-medium">{selectedDevisInfo.produits?.nom}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Statut:</span>
                    <Badge className={getStatusColor(selectedDevisInfo.statut || "Nouveau")}>
                      {selectedDevisInfo.statut || "Nouveau"}
                    </Badge>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="pdf" className="block text-sm font-medium text-gray-700">
                Fichier PDF du Devis *
              </label>
              <div className="flex items-center space-x-4">
                <Input
                  id="pdf"
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  required
                  className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                />
                {pdfFile && (
                  <div className="flex items-center space-x-2 text-sm text-green-600">
                    <FileText className="h-4 w-4" />
                    <span>{pdfFile.name}</span>
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-500">Fichier PDF uniquement, taille maximale: 10MB</p>
            </div>

            {/* Removed custom message/notes input field */}

            <Button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700"
              disabled={isSubmitting || !selectedDevis || !pdfFile}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <Mail className="mr-2 h-4 w-4" />
                  Envoyer le Devis par Email
                </>
              )}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  )
}

import { getContactById } from "@/lib/supabase/queries"
import { ContactStatusBadge } from "@/components/contact-status-badge"
import { ContactStatusForm } from "@/components/contact-status-form"
import { ContactNotesForm } from "@/components/contact-notes-form"
import Sidebar from "@/components/sidebar"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Mail, Phone, Calendar, Clock } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { notFound } from "next/navigation"

export default async function ContactDetailPage({ params }: { params: { id: string } }) {
  const contact = await getContactById(params.id)

  if (!contact) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="md:ml-64">
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="mb-6">
            <Link href="/contacts">
              <Button variant="outline" size="sm" className="mb-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour aux contacts
              </Button>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-black">Détails du contact #{contact.id}</h1>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
            {/* Contact Information */}
            <div className="xl:col-span-2">
              <div className="bg-white shadow-md rounded-lg p-4 sm:p-6">
                <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start mb-6 gap-4">
                  <div>
                    <h2 className="text-xl font-semibold">{contact.sujet}</h2>
                    <div className="mt-2">
                      <ContactStatusBadge status={contact.statut} />
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {format(new Date(contact.date_creation), "dd MMMM yyyy", { locale: fr })}
                    </div>
                    <div className="flex items-center mt-1">
                      <Clock className="h-4 w-4 mr-1" />
                      {format(new Date(contact.date_creation), "HH:mm", { locale: fr })}
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4 mb-6">
                  <h3 className="text-lg font-medium mb-2">Informations de contact</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Nom</p>
                      <p className="font-medium">{contact.nom}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <div className="flex items-center break-all">
                        <Mail className="h-4 w-4 mr-1 text-gray-400 flex-shrink-0" />
                        <a href={`mailto:${contact.email}`} className="text-blue-600 hover:underline text-sm">
                          {contact.email}
                        </a>
                      </div>
                    </div>
                    {contact.telephone && (
                      <div>
                        <p className="text-sm text-gray-500">Téléphone</p>
                        <div className="flex items-center">
                          <Phone className="h-4 w-4 mr-1 text-gray-400 flex-shrink-0" />
                          <a href={`tel:${contact.telephone}`} className="text-blue-600 hover:underline text-sm">
                            {contact.telephone}
                          </a>
                        </div>
                      </div>
                    )}
                    {contact.date_reponse && (
                      <div>
                        <p className="text-sm text-gray-500">Date de réponse</p>
                        <p className="text-sm">
                          {format(new Date(contact.date_reponse), "dd MMMM yyyy à HH:mm", {
                            locale: fr,
                          })}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <h3 className="text-lg font-medium mb-2">Message</h3>
                  <div className="bg-gray-50 p-4 rounded-md whitespace-pre-wrap text-sm">{contact.message}</div>
                </div>
              </div>
            </div>

            {/* Admin Actions */}
            <div className="space-y-4 lg:space-y-6">
              <div className="bg-white shadow-md rounded-lg p-4 sm:p-6">
                <ContactStatusForm contactId={contact.id} currentStatus={contact.statut} />
              </div>

              <div className="bg-white shadow-md rounded-lg p-4 sm:p-6">
                <ContactNotesForm contactId={contact.id} initialNotes={contact.notes_admin} />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

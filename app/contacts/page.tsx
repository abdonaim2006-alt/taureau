import { getContacts } from "@/lib/supabase/queries"
import { ContactStatusBadge } from "@/components/contact-status-badge"
import Sidebar from "@/components/sidebar"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Eye } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { fr } from "date-fns/locale"

export default async function ContactsPage() {
  const contacts = await getContacts()

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="md:ml-64">
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="mb-6 lg:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-black">Gestion des Contacts</h1>
            <p className="text-gray-600 mt-2">Gérez vos demandes de contact</p>
          </div>

          <div className="bg-white shadow-md rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 text-xs uppercase text-gray-700">
                  <tr>
                    <th className="px-3 sm:px-6 py-3 text-left">ID</th>
                    <th className="px-3 sm:px-6 py-3 text-left">Nom</th>
                    <th className="px-3 sm:px-6 py-3 text-left hidden sm:table-cell">Email</th>
                    <th className="px-3 sm:px-6 py-3 text-left">Sujet</th>
                    <th className="px-3 sm:px-6 py-3 text-left hidden md:table-cell">Date</th>
                    <th className="px-3 sm:px-6 py-3 text-left">Statut</th>
                    <th className="px-3 sm:px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {contacts.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                        Aucun contact trouvé
                      </td>
                    </tr>
                  ) : (
                    contacts.map((contact) => (
                      <tr key={contact.id} className="hover:bg-gray-50">
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm">{contact.id}</td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap font-medium text-sm">{contact.nom}</td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm hidden sm:table-cell">
                          {contact.email}
                        </td>
                        <td className="px-3 sm:px-6 py-4 text-sm">
                          <div className="max-w-xs truncate">{contact.sujet}</div>
                        </td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm hidden md:table-cell">
                          {formatDistanceToNow(new Date(contact.date_creation), {
                            addSuffix: true,
                            locale: fr,
                          })}
                        </td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                          <ContactStatusBadge status={contact.statut} />
                        </td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-right">
                          <Link href={`/contacts/${contact.id}`}>
                            <Button size="sm" variant="outline" className="text-gray-700">
                              <Eye className="h-4 w-4 sm:mr-1" />
                              <span className="hidden sm:inline">Voir</span>
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

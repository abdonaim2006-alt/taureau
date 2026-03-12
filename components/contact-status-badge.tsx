import type { ContactStatus } from "@/lib/types"
import { Badge } from "@/components/ui/badge"

interface ContactStatusBadgeProps {
  status: ContactStatus
}

export function ContactStatusBadge({ status }: ContactStatusBadgeProps) {
  switch (status) {
    case "nouveau":
      return <Badge className="bg-blue-500 hover:bg-blue-600">Nouveau</Badge>
    case "en_cours":
      return <Badge className="bg-amber-500 hover:bg-amber-600">En cours</Badge>
    case "traité":
      return <Badge className="bg-green-500 hover:bg-green-600">Traité</Badge>
    case "archivé":
      return <Badge className="bg-gray-500 hover:bg-gray-600">Archivé</Badge>
    default:
      return <Badge>{status}</Badge>
  }
}

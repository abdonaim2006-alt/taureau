"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import {
  LayoutDashboard,
  Package,
  FileText,
  Users,
  LogOut,
  MessageSquare,
  Menu,
  PlusCircle,
  Mail,
  AlertCircle,
} from "lucide-react"
import { signOut } from "@/lib/actions"
import { cn } from "@/lib/utils"

const navigation = [
  {
    name: "Tableau de Bord",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Produits",
    href: "/produits",
    icon: Package,
  },
  {
    name: "Commandes",
    href: "/devis",
    icon: FileText,
  },
  {
    name: "Clients",
    href: "/clients",
    icon: Users,
  },
  {
    name: "Contacts",
    href: "/contacts",
    icon: MessageSquare,
  },
  {
    name: "Devis Site Web",
    href: "/admin/website-devis",
    icon: AlertCircle,
  },
  {
    name: "Création Admin",
    href: "/admin/creation",
    icon: PlusCircle,
  },
  {
    name: "Envoi de Devis",
    href: "/admin/envoi-devis",
    icon: Mail,
  },
]

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()

  return (
    <div className="fixed left-0 top-0 z-30 flex h-screen w-64 flex-col bg-white border-r border-gray-200">
      <div className="flex h-20 items-center px-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <img
            src="/images/taureau-logo.png"
            alt="Logo"
            className="h-10 w-10"
            onError={(e) => {
              e.currentTarget.style.display = "none"
            }}
          />
          <div>
            <h1 className="text-xl font-bold text-black">taureau creation</h1>
            <p className="text-xs text-gray-500">Gestion Pro</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-4 py-6 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                isActive
                  ? "bg-red-50 text-red-600 border-l-4 border-red-600"
                  : "text-gray-700 hover:bg-gray-50 hover:text-red-600",
              )}
            >
              <item.icon
                className={cn(
                  "mr-3 h-5 w-5 flex-shrink-0",
                  isActive ? "text-red-600" : "text-gray-400 group-hover:text-red-600",
                )}
              />
              {item.name}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-gray-200 p-4">
        <form action={signOut}>
          <Button
            type="submit"
            variant="ghost"
            className="w-full justify-start text-gray-700 hover:text-red-600 hover:bg-red-50"
            onClick={onNavigate}
          >
            <LogOut className="mr-3 h-5 w-5" />
            Déconnexion
          </Button>
        </form>
      </div>
    </div>
  )
}

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Desktop Sidebar - Show on md screens and up (768px+) */}
      <div className="hidden md:block">
        <SidebarContent />
      </div>

      {/* Mobile Header with Hamburger - Show on screens smaller than md */}
      <div className="md:hidden">
        <div className="flex h-16 items-center justify-between bg-white border-b border-gray-200 px-4 sticky top-0 z-40">
          <div className="flex items-center space-x-3">
            <img
              src="/images/taureau-logo.png"
              alt="Logo"
              className="h-8 w-8"
              onError={(e) => {
                e.currentTarget.style.display = "none"
              }}
            />
            <div>
              <h1 className="text-lg font-bold text-black">taureau creation</h1>
            </div>
          </div>

          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-gray-700 hover:text-red-600 hover:bg-red-50">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Ouvrir le menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-64">
              <SidebarContent onNavigate={() => setIsOpen(false)} />
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </>
  )
}

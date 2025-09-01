"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Menu, Building2, Package, CheckSquare, BarChart3, Plus } from "lucide-react"
import Link from "next/link"

export function MobileNav() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="sm:hidden bg-transparent">
          <Menu className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] sm:w-[400px]">
        <nav className="flex flex-col gap-4 mt-8">
          <Link href="/empresas" onClick={() => setOpen(false)}>
            <Button variant="ghost" className="w-full justify-start">
              <Building2 className="w-4 h-4 mr-2" />
              Gestionar Empresas
            </Button>
          </Link>
          <Link href="/bolsas" onClick={() => setOpen(false)}>
            <Button variant="ghost" className="w-full justify-start">
              <Package className="w-4 h-4 mr-2" />
              Gestionar Bolsas
            </Button>
          </Link>
          <Link href="/tareas" onClick={() => setOpen(false)}>
            <Button variant="ghost" className="w-full justify-start">
              <CheckSquare className="w-4 h-4 mr-2" />
              Ver Tareas
            </Button>
          </Link>
          <Link href="/reportes" onClick={() => setOpen(false)}>
            <Button variant="ghost" className="w-full justify-start">
              <BarChart3 className="w-4 h-4 mr-2" />
              Reportes
            </Button>
          </Link>
          <Link href="/tareas" onClick={() => setOpen(false)}>
            <Button className="bg-blue-600 hover:bg-blue-700 w-full justify-start">
              <Plus className="w-4 h-4 mr-2" />
              Nueva Tarea
            </Button>
          </Link>
        </nav>
      </SheetContent>
    </Sheet>
  )
}

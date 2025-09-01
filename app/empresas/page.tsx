"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Building2, Plus, Search, Edit, Trash2, ArrowLeft, Mail, Phone, MapPin } from "lucide-react"
import Link from "next/link"
import { EmpresaForm } from "@/components/empresa-form"

// Datos simulados de empresas
const mockEmpresas = [
  {
    id: 1,
    name: "TechCorp Solutions",
    email: "contacto@techcorp.com",
    phone: "+1 (555) 123-4567",
    address: "123 Tech Street, Silicon Valley, CA",
    contactPerson: "Juan Pérez",
    status: "active",
    totalPackages: 2,
    totalHours: 130,
    createdAt: "2024-01-01",
  },
  {
    id: 2,
    name: "Digital Marketing Pro",
    email: "info@digitalmarketing.com",
    phone: "+1 (555) 987-6543",
    address: "456 Marketing Ave, New York, NY",
    contactPerson: "María García",
    status: "active",
    totalPackages: 1,
    totalHours: 50,
    createdAt: "2024-01-05",
  },
  {
    id: 3,
    name: "StartupXYZ",
    email: "hello@startupxyz.com",
    phone: "+1 (555) 456-7890",
    address: "789 Innovation Blvd, Austin, TX",
    contactPerson: "Carlos López",
    status: "active",
    totalPackages: 1,
    totalHours: 100,
    createdAt: "2024-01-10",
  },
  {
    id: 4,
    name: "E-commerce Plus",
    email: "support@ecommerceplus.com",
    phone: "+1 (555) 321-0987",
    address: "321 Commerce St, Miami, FL",
    contactPerson: "Ana Rodríguez",
    status: "active",
    totalPackages: 1,
    totalHours: 60,
    createdAt: "2024-01-15",
  },
  {
    id: 5,
    name: "FinTech Innovations",
    email: "contact@fintech.com",
    phone: "+1 (555) 654-3210",
    address: "654 Finance Way, Chicago, IL",
    contactPerson: "Roberto Silva",
    status: "inactive",
    totalPackages: 1,
    totalHours: 75,
    createdAt: "2023-12-20",
  },
]

export default function EmpresasPage() {
  const [empresas, setEmpresas] = useState(mockEmpresas)
  const [searchTerm, setSearchTerm] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [editingEmpresa, setEditingEmpresa] = useState(null)

  const filteredEmpresas = empresas.filter(
    (empresa) =>
      empresa.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      empresa.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      empresa.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleAddEmpresa = (empresaData) => {
    const newEmpresa = {
      ...empresaData,
      id: Math.max(...empresas.map((e) => e.id)) + 1,
      totalPackages: 0,
      totalHours: 0,
      createdAt: new Date().toISOString().split("T")[0],
    }
    setEmpresas([...empresas, newEmpresa])
    setShowForm(false)
  }

  const handleEditEmpresa = (empresaData) => {
    setEmpresas(empresas.map((e) => (e.id === editingEmpresa.id ? { ...e, ...empresaData } : e)))
    setEditingEmpresa(null)
    setShowForm(false)
  }

  const handleDeleteEmpresa = (id) => {
    if (confirm("¿Estás seguro de que quieres eliminar esta empresa?")) {
      setEmpresas(empresas.filter((e) => e.id !== id))
    }
  }

  const openEditForm = (empresa) => {
    setEditingEmpresa(empresa)
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingEmpresa(null)
  }

  if (showForm) {
    return (
      <EmpresaForm
        empresa={editingEmpresa}
        onSave={editingEmpresa ? handleEditEmpresa : handleAddEmpresa}
        onCancel={closeForm}
      />
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="outline" size="sm" className="shrink-0 bg-transparent">
                <ArrowLeft className="w-4 h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Volver al Dashboard</span>
                <span className="sm:hidden">Volver</span>
              </Button>
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-sans">Gestión de Empresas</h1>
              <p className="text-sm sm:text-base text-slate-600">
                Administra las empresas cliente y su información de contacto
              </p>
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700 shrink-0" onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Nueva Empresa</span>
              <span className="sm:hidden">Nueva</span>
            </Button>
          </div>
        </div>

        {/* Search and Stats */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              placeholder="Buscar empresas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-4 text-sm text-slate-600">
            <span>Total: {empresas.length} empresas</span>
            <span>Activas: {empresas.filter((e) => e.status === "active").length}</span>
          </div>
        </div>

        {/* Companies Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEmpresas.map((empresa) => (
            <Card key={empresa.id} className="hover:shadow-lg transition-all duration-200">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-semibold text-slate-900 font-sans">{empresa.name}</CardTitle>
                      <p className="text-sm text-slate-500">{empresa.contactPerson}</p>
                    </div>
                  </div>
                  <Badge variant={empresa.status === "active" ? "default" : "secondary"}>
                    {empresa.status === "active" ? "Activa" : "Inactiva"}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Contact Info */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Mail className="w-4 h-4" />
                    <span className="truncate">{empresa.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Phone className="w-4 h-4" />
                    <span>{empresa.phone}</span>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-slate-600">
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span className="line-clamp-2">{empresa.address}</span>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                  <div className="text-center">
                    <div className="text-lg font-bold text-slate-900">{empresa.totalPackages}</div>
                    <div className="text-xs text-slate-500">Bolsas</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-blue-600">{empresa.totalHours}h</div>
                    <div className="text-xs text-slate-500">Horas Totales</div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 bg-transparent"
                    onClick={() => openEditForm(empresa)}
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 bg-transparent"
                    onClick={() => handleDeleteEmpresa(empresa.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredEmpresas.length === 0 && (
          <div className="text-center py-12">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No se encontraron empresas</h3>
            <p className="text-slate-500 mb-4">
              {searchTerm ? "Intenta con otros términos de búsqueda" : "Comienza agregando tu primera empresa"}
            </p>
            {!searchTerm && (
              <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => setShowForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Agregar Primera Empresa
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

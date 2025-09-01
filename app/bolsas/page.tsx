"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Clock, Plus, Search, Edit, Trash2, ArrowLeft, Building2, Calendar, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { BolsaForm } from "@/components/bolsa-form"

// Datos simulados de bolsas de horas
const mockBolsas = [
  {
    id: 1,
    empresa: "TechCorp Solutions",
    empresaId: 1,
    nombre: "Desarrollo Web Q1 2024",
    horasTotales: 80,
    horasConsumidas: 45,
    horasDisponibles: 35,
    fechaInicio: "2024-01-01",
    fechaVencimiento: "2024-03-31",
    estado: "activa",
    urgencia: "normal",
    descripcion: "Bolsa de horas para desarrollo de sitio web corporativo",
    tarifaPorHora: 75,
  },
  {
    id: 2,
    empresa: "Digital Marketing Pro",
    empresaId: 2,
    nombre: "Campaña Digital 2024",
    horasTotales: 50,
    horasConsumidas: 48,
    horasDisponibles: 2,
    fechaInicio: "2024-01-15",
    fechaVencimiento: "2024-02-15",
    estado: "activa",
    urgencia: "critica",
    descripcion: "Gestión de campañas publicitarias digitales",
    tarifaPorHora: 65,
  },
  {
    id: 3,
    empresa: "StartupXYZ",
    empresaId: 3,
    nombre: "MVP Development",
    horasTotales: 100,
    horasConsumidas: 72,
    horasDisponibles: 28,
    fechaInicio: "2023-12-01",
    fechaVencimiento: "2024-02-29",
    estado: "activa",
    urgencia: "atencion",
    descripcion: "Desarrollo del producto mínimo viable",
    tarifaPorHora: 80,
  },
  {
    id: 4,
    empresa: "E-commerce Plus",
    empresaId: 4,
    nombre: "Optimización SEO",
    horasTotales: 60,
    horasConsumidas: 35,
    horasDisponibles: 25,
    fechaInicio: "2024-01-01",
    fechaVencimiento: "2024-04-30",
    estado: "activa",
    urgencia: "normal",
    descripcion: "Optimización SEO y mejoras de rendimiento",
    tarifaPorHora: 70,
  },
  {
    id: 5,
    empresa: "FinTech Innovations",
    empresaId: 5,
    nombre: "Sistema de Pagos",
    horasTotales: 75,
    horasConsumidas: 75,
    horasDisponibles: 0,
    fechaInicio: "2023-11-01",
    fechaVencimiento: "2024-01-31",
    estado: "agotada",
    urgencia: "agotada",
    descripcion: "Desarrollo de sistema de pagos integrado",
    tarifaPorHora: 85,
  },
  {
    id: 6,
    empresa: "HealthTech Solutions",
    empresaId: 6,
    nombre: "App Móvil Salud",
    horasTotales: 120,
    horasConsumidas: 25,
    horasDisponibles: 95,
    fechaInicio: "2024-01-15",
    fechaVencimiento: "2024-06-15",
    estado: "activa",
    urgencia: "normal",
    descripcion: "Desarrollo de aplicación móvil para el sector salud",
    tarifaPorHora: 90,
  },
]

const mockEmpresas = [
  { id: 1, name: "TechCorp Solutions" },
  { id: 2, name: "Digital Marketing Pro" },
  { id: 3, name: "StartupXYZ" },
  { id: 4, name: "E-commerce Plus" },
  { id: 5, name: "FinTech Innovations" },
  { id: 6, name: "HealthTech Solutions" },
]

export default function BolsasPage() {
  const [bolsas, setBolsas] = useState(mockBolsas)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterEstado, setFilterEstado] = useState("todas")
  const [showForm, setShowForm] = useState(false)
  const [editingBolsa, setEditingBolsa] = useState(null)

  const filteredBolsas = bolsas.filter((bolsa) => {
    const matchesSearch =
      bolsa.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bolsa.empresa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bolsa.descripcion.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesFilter = filterEstado === "todas" || bolsa.estado === filterEstado

    return matchesSearch && matchesFilter
  })

  const getStatusBadge = (estado: string, urgencia: string) => {
    if (estado === "agotada") {
      return <Badge variant="destructive">Agotada</Badge>
    }
    if (urgencia === "critica") {
      return <Badge variant="destructive">Crítica</Badge>
    }
    if (urgencia === "atencion") {
      return <Badge variant="secondary">Atención</Badge>
    }
    return <Badge variant="default">Activa</Badge>
  }

  const getDaysRemaining = (fechaVencimiento: string) => {
    const today = new Date()
    const vencimiento = new Date(fechaVencimiento)
    const diffTime = vencimiento.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const handleAddBolsa = (bolsaData) => {
    const empresa = mockEmpresas.find((e) => e.id === Number.parseInt(bolsaData.empresaId))
    const newBolsa = {
      ...bolsaData,
      id: Math.max(...bolsas.map((b) => b.id)) + 1,
      empresa: empresa?.name || "",
      horasConsumidas: 0,
      horasDisponibles: bolsaData.horasTotales,
      estado: "activa",
      urgencia: "normal",
    }
    setBolsas([...bolsas, newBolsa])
    setShowForm(false)
  }

  const handleEditBolsa = (bolsaData) => {
    const empresa = mockEmpresas.find((e) => e.id === Number.parseInt(bolsaData.empresaId))
    setBolsas(
      bolsas.map((b) =>
        b.id === editingBolsa.id
          ? {
              ...b,
              ...bolsaData,
              empresa: empresa?.name || b.empresa,
              horasDisponibles: bolsaData.horasTotales - b.horasConsumidas,
            }
          : b,
      ),
    )
    setEditingBolsa(null)
    setShowForm(false)
  }

  const handleDeleteBolsa = (id) => {
    if (confirm("¿Estás seguro de que quieres eliminar esta bolsa de horas?")) {
      setBolsas(bolsas.filter((b) => b.id !== id))
    }
  }

  const openEditForm = (bolsa) => {
    setEditingBolsa(bolsa)
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingBolsa(null)
  }

  if (showForm) {
    return (
      <BolsaForm
        bolsa={editingBolsa}
        empresas={mockEmpresas}
        onSave={editingBolsa ? handleEditBolsa : handleAddBolsa}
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
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-sans">Gestión de Bolsas de Horas</h1>
              <p className="text-sm sm:text-base text-slate-600">
                Administra las bolsas de horas asignadas a cada empresa
              </p>
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700 shrink-0" onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Nueva Bolsa</span>
              <span className="sm:hidden">Nueva</span>
            </Button>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Buscar bolsas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterEstado} onValueChange={setFilterEstado}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas las bolsas</SelectItem>
                <SelectItem value="activa">Activas</SelectItem>
                <SelectItem value="agotada">Agotadas</SelectItem>
                <SelectItem value="vencida">Vencidas</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-4 text-sm text-slate-600">
            <span>Total: {bolsas.length} bolsas</span>
            <span>Activas: {bolsas.filter((b) => b.estado === "activa").length}</span>
          </div>
        </div>

        {/* Bolsas Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredBolsas.map((bolsa) => {
            const progressPercentage = (bolsa.horasConsumidas / bolsa.horasTotales) * 100
            const daysRemaining = getDaysRemaining(bolsa.fechaVencimiento)
            const valorTotal = bolsa.horasTotales * bolsa.tarifaPorHora
            const valorConsumido = bolsa.horasConsumidas * bolsa.tarifaPorHora

            return (
              <Card key={bolsa.id} className="hover:shadow-lg transition-all duration-200">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg font-semibold text-slate-900 font-sans">{bolsa.nombre}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Building2 className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-600">{bolsa.empresa}</span>
                      </div>
                      <p className="text-sm text-slate-500 mt-2 line-clamp-2">{bolsa.descripcion}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {bolsa.urgencia === "critica" && <AlertTriangle className="w-4 h-4 text-red-500" />}
                      {getStatusBadge(bolsa.estado, bolsa.urgencia)}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Progress Section */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Progreso de Horas</span>
                      <span className="font-medium text-slate-900">{progressPercentage.toFixed(1)}%</span>
                    </div>
                    <Progress value={progressPercentage} className="h-2" />

                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-lg font-bold text-slate-900">{bolsa.horasTotales}h</div>
                        <div className="text-xs text-slate-500">Total</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-cyan-600">{bolsa.horasConsumidas}h</div>
                        <div className="text-xs text-slate-500">Consumidas</div>
                      </div>
                      <div>
                        <div
                          className={`text-lg font-bold ${
                            bolsa.horasDisponibles <= 5
                              ? "text-red-600"
                              : bolsa.horasDisponibles <= 15
                                ? "text-yellow-600"
                                : "text-green-600"
                          }`}
                        >
                          {bolsa.horasDisponibles}h
                        </div>
                        <div className="text-xs text-slate-500">Disponibles</div>
                      </div>
                    </div>
                  </div>

                  {/* Financial Info */}
                  <div className="bg-slate-50 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Tarifa por hora:</span>
                      <span className="font-medium">${bolsa.tarifaPorHora}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Valor consumido:</span>
                      <span className="font-medium text-cyan-600">${valorConsumido.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm border-t pt-2">
                      <span className="text-slate-600">Valor total:</span>
                      <span className="font-bold">${valorTotal.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Timeline Info */}
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-600">
                        {new Date(bolsa.fechaInicio).toLocaleDateString()} -{" "}
                        {new Date(bolsa.fechaVencimiento).toLocaleDateString()}
                      </span>
                    </div>
                    <div
                      className={`font-medium ${
                        daysRemaining < 0 ? "text-red-600" : daysRemaining <= 7 ? "text-yellow-600" : "text-green-600"
                      }`}
                    >
                      {daysRemaining < 0
                        ? "Vencida"
                        : daysRemaining === 0
                          ? "Vence hoy"
                          : `${daysRemaining} días restantes`}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 bg-transparent"
                      onClick={() => openEditForm(bolsa)}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 bg-transparent"
                      onClick={() => handleDeleteBolsa(bolsa.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {filteredBolsas.length === 0 && (
          <div className="text-center py-12">
            <Clock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No se encontraron bolsas</h3>
            <p className="text-slate-500 mb-4">
              {searchTerm || filterEstado !== "todas"
                ? "Intenta con otros filtros de búsqueda"
                : "Comienza creando tu primera bolsa de horas"}
            </p>
            {!searchTerm && filterEstado === "todas" && (
              <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => setShowForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Crear Primera Bolsa
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

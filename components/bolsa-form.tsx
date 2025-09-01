"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Clock, ArrowLeft, Save, Building2 } from "lucide-react"

interface BolsaFormProps {
  bolsa?: any
  empresas: any[]
  onSave: (data: any) => void
  onCancel: () => void
}

export function BolsaForm({ bolsa, empresas, onSave, onCancel }: BolsaFormProps) {
  const [formData, setFormData] = useState({
    nombre: bolsa?.nombre || "",
    empresaId: bolsa?.empresaId?.toString() || "",
    horasTotales: bolsa?.horasTotales || "",
    fechaInicio: bolsa?.fechaInicio || "",
    fechaVencimiento: bolsa?.fechaVencimiento || "",
    descripcion: bolsa?.descripcion || "",
    tarifaPorHora: bolsa?.tarifaPorHora || "",
  })

  const [errors, setErrors] = useState({})

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.nombre.trim()) {
      newErrors.nombre = "El nombre de la bolsa es requerido"
    }

    if (!formData.empresaId) {
      newErrors.empresaId = "Debes seleccionar una empresa"
    }

    if (!formData.horasTotales || Number.parseInt(formData.horasTotales) <= 0) {
      newErrors.horasTotales = "Las horas totales deben ser mayor a 0"
    }

    if (!formData.fechaInicio) {
      newErrors.fechaInicio = "La fecha de inicio es requerida"
    }

    if (!formData.fechaVencimiento) {
      newErrors.fechaVencimiento = "La fecha de vencimiento es requerida"
    }

    if (formData.fechaInicio && formData.fechaVencimiento) {
      if (new Date(formData.fechaVencimiento) <= new Date(formData.fechaInicio)) {
        newErrors.fechaVencimiento = "La fecha de vencimiento debe ser posterior a la fecha de inicio"
      }
    }

    if (!formData.tarifaPorHora || Number.parseFloat(formData.tarifaPorHora) <= 0) {
      newErrors.tarifaPorHora = "La tarifa por hora debe ser mayor a 0"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      onSave({
        ...formData,
        horasTotales: Number.parseInt(formData.horasTotales),
        tarifaPorHora: Number.parseFloat(formData.tarifaPorHora),
        empresaId: Number.parseInt(formData.empresaId),
      })
    }
  }

  const valorTotal =
    formData.horasTotales && formData.tarifaPorHora
      ? Number.parseInt(formData.horasTotales) * Number.parseFloat(formData.tarifaPorHora)
      : 0

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={onCancel}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 font-sans">
              {bolsa ? "Editar Bolsa de Horas" : "Nueva Bolsa de Horas"}
            </h1>
            <p className="text-slate-600 mt-2">
              {bolsa ? "Actualiza la información de la bolsa" : "Crea una nueva bolsa de horas para una empresa"}
            </p>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              Información de la Bolsa
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="nombre">Nombre de la Bolsa *</Label>
                  <Input
                    id="nombre"
                    value={formData.nombre}
                    onChange={(e) => handleChange("nombre", e.target.value)}
                    placeholder="Ej: Desarrollo Web Q1 2024"
                    className={errors.nombre ? "border-red-500" : ""}
                  />
                  {errors.nombre && <p className="text-sm text-red-600">{errors.nombre}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="empresaId">Empresa *</Label>
                  <Select value={formData.empresaId} onValueChange={(value) => handleChange("empresaId", value)}>
                    <SelectTrigger className={errors.empresaId ? "border-red-500" : ""}>
                      <SelectValue placeholder="Seleccionar empresa" />
                    </SelectTrigger>
                    <SelectContent>
                      {empresas.map((empresa) => (
                        <SelectItem key={empresa.id} value={empresa.id.toString()}>
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4" />
                            {empresa.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.empresaId && <p className="text-sm text-red-600">{errors.empresaId}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="horasTotales">Horas Totales *</Label>
                  <Input
                    id="horasTotales"
                    type="number"
                    min="1"
                    value={formData.horasTotales}
                    onChange={(e) => handleChange("horasTotales", e.target.value)}
                    placeholder="80"
                    className={errors.horasTotales ? "border-red-500" : ""}
                  />
                  {errors.horasTotales && <p className="text-sm text-red-600">{errors.horasTotales}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tarifaPorHora">Tarifa por Hora ($) *</Label>
                  <Input
                    id="tarifaPorHora"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.tarifaPorHora}
                    onChange={(e) => handleChange("tarifaPorHora", e.target.value)}
                    placeholder="75.00"
                    className={errors.tarifaPorHora ? "border-red-500" : ""}
                  />
                  {errors.tarifaPorHora && <p className="text-sm text-red-600">{errors.tarifaPorHora}</p>}
                </div>
              </div>

              {valorTotal > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-blue-800 font-medium">Valor Total de la Bolsa:</span>
                    <span className="text-2xl font-bold text-blue-900">${valorTotal.toLocaleString()}</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="fechaInicio">Fecha de Inicio *</Label>
                  <Input
                    id="fechaInicio"
                    type="date"
                    value={formData.fechaInicio}
                    onChange={(e) => handleChange("fechaInicio", e.target.value)}
                    className={errors.fechaInicio ? "border-red-500" : ""}
                  />
                  {errors.fechaInicio && <p className="text-sm text-red-600">{errors.fechaInicio}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fechaVencimiento">Fecha de Vencimiento *</Label>
                  <Input
                    id="fechaVencimiento"
                    type="date"
                    value={formData.fechaVencimiento}
                    onChange={(e) => handleChange("fechaVencimiento", e.target.value)}
                    className={errors.fechaVencimiento ? "border-red-500" : ""}
                  />
                  {errors.fechaVencimiento && <p className="text-sm text-red-600">{errors.fechaVencimiento}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="descripcion">Descripción</Label>
                <Textarea
                  id="descripcion"
                  value={formData.descripcion}
                  onChange={(e) => handleChange("descripcion", e.target.value)}
                  placeholder="Describe el alcance y objetivos de esta bolsa de horas..."
                  rows={4}
                />
              </div>

              <div className="flex gap-4 pt-6">
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  <Save className="w-4 h-4 mr-2" />
                  {bolsa ? "Actualizar Bolsa" : "Crear Bolsa"}
                </Button>
                <Button type="button" variant="outline" onClick={onCancel}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

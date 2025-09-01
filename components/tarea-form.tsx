"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Clock, ArrowLeft, Save, Building2, Package, AlertTriangle } from "lucide-react"

interface TareaFormProps {
  tarea?: any
  bolsas: any[]
  onSave: (data: any) => void
  onCancel: () => void
}

export function TareaForm({ tarea, bolsas, onSave, onCancel }: TareaFormProps) {
  const [formData, setFormData] = useState({
    titulo: tarea?.titulo || "",
    descripcion: tarea?.descripcion || "",
    horas: tarea?.horas?.toString() || "",
    bolsaId: tarea?.bolsaId?.toString() || "",
    responsable: tarea?.responsable || "",
  })

  const [errors, setErrors] = useState({})

  const selectedBolsa = bolsas.find((b) => b.id === Number.parseInt(formData.bolsaId))

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.titulo.trim()) {
      newErrors.titulo = "El título de la tarea es requerido"
    }

    if (!formData.descripcion.trim()) {
      newErrors.descripcion = "La descripción es requerida"
    }

    if (!formData.horas || Number.parseFloat(formData.horas) <= 0) {
      newErrors.horas = "Las horas deben ser mayor a 0"
    }

    if (!formData.bolsaId) {
      newErrors.bolsaId = "Debes seleccionar una bolsa de horas"
    }

    if (!formData.responsable.trim()) {
      newErrors.responsable = "El responsable es requerido"
    }

    // Validar que no se excedan las horas disponibles
    if (formData.bolsaId && formData.horas) {
      const bolsa = bolsas.find((b) => b.id === Number.parseInt(formData.bolsaId))
      const horasRequeridas = Number.parseFloat(formData.horas)
      const horasOriginales = tarea?.horas || 0
      const horasDisponibles = bolsa?.horasDisponibles + horasOriginales

      if (horasRequeridas > horasDisponibles) {
        newErrors.horas = `No hay suficientes horas disponibles. Máximo: ${horasDisponibles}h`
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      onSave({
        ...formData,
        horas: Number.parseFloat(formData.horas),
        bolsaId: Number.parseInt(formData.bolsaId),
      })
    }
  }

  const horasRequeridas = Number.parseFloat(formData.horas) || 0
  const horasOriginales = tarea?.horas || 0
  const horasDisponibles = selectedBolsa ? selectedBolsa.horasDisponibles + horasOriginales : 0
  const exceedeHoras = horasRequeridas > horasDisponibles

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
            <h1 className="text-3xl font-bold text-slate-900 font-sans">{tarea ? "Editar Tarea" : "Nueva Tarea"}</h1>
            <p className="text-slate-600 mt-2">
              {tarea ? "Actualiza la información de la tarea" : "Registra una nueva tarea realizada"}
            </p>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              Información de la Tarea
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="titulo">Título de la Tarea *</Label>
                <Input
                  id="titulo"
                  value={formData.titulo}
                  onChange={(e) => handleChange("titulo", e.target.value)}
                  placeholder="Ej: Diseño de Homepage"
                  className={errors.titulo ? "border-red-500" : ""}
                />
                {errors.titulo && <p className="text-sm text-red-600">{errors.titulo}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="descripcion">Descripción *</Label>
                <Textarea
                  id="descripcion"
                  value={formData.descripcion}
                  onChange={(e) => handleChange("descripcion", e.target.value)}
                  placeholder="Describe detalladamente el trabajo realizado..."
                  rows={4}
                  className={errors.descripcion ? "border-red-500" : ""}
                />
                {errors.descripcion && <p className="text-sm text-red-600">{errors.descripcion}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="horas">Horas Trabajadas *</Label>
                  <Input
                    id="horas"
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={formData.horas}
                    onChange={(e) => handleChange("horas", e.target.value)}
                    placeholder="8"
                    className={errors.horas ? "border-red-500" : ""}
                  />
                  {errors.horas && <p className="text-sm text-red-600">{errors.horas}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="responsable">Responsable *</Label>
                  <Input
                    id="responsable"
                    value={formData.responsable}
                    onChange={(e) => handleChange("responsable", e.target.value)}
                    placeholder="Nombre del responsable"
                    className={errors.responsable ? "border-red-500" : ""}
                  />
                  {errors.responsable && <p className="text-sm text-red-600">{errors.responsable}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bolsaId">Bolsa de Horas *</Label>
                <Select value={formData.bolsaId} onValueChange={(value) => handleChange("bolsaId", value)}>
                  <SelectTrigger className={errors.bolsaId ? "border-red-500" : ""}>
                    <SelectValue placeholder="Seleccionar bolsa de horas" />
                  </SelectTrigger>
                  <SelectContent>
                    {bolsas.map((bolsa) => (
                      <SelectItem key={bolsa.id} value={bolsa.id.toString()}>
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-2">
                            <Package className="w-4 h-4" />
                            <div>
                              <div className="font-medium">{bolsa.nombre}</div>
                              <div className="text-sm text-slate-500">{bolsa.empresa}</div>
                            </div>
                          </div>
                          <div className="text-sm text-slate-600 ml-4">{bolsa.horasDisponibles}h disponibles</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.bolsaId && <p className="text-sm text-red-600">{errors.bolsaId}</p>}
              </div>

              {/* Bolsa Info */}
              {selectedBolsa && (
                <div
                  className={`rounded-lg p-4 border ${exceedeHoras ? "bg-red-50 border-red-200" : "bg-blue-50 border-blue-200"}`}
                >
                  <div className="flex items-start gap-3">
                    {exceedeHoras ? (
                      <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                    ) : (
                      <Building2 className="w-5 h-5 text-blue-600 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <div className="font-medium text-slate-900">{selectedBolsa.nombre}</div>
                      <div className="text-sm text-slate-600">{selectedBolsa.empresa}</div>
                      <div className="mt-2 space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>Horas disponibles:</span>
                          <span className={exceedeHoras ? "text-red-600 font-medium" : "text-green-600 font-medium"}>
                            {horasDisponibles}h
                          </span>
                        </div>
                        {horasRequeridas > 0 && (
                          <div className="flex justify-between text-sm">
                            <span>Horas a consumir:</span>
                            <span className={exceedeHoras ? "text-red-600 font-medium" : "text-blue-600 font-medium"}>
                              {horasRequeridas}h
                            </span>
                          </div>
                        )}
                        {horasRequeridas > 0 && (
                          <div className="flex justify-between text-sm border-t pt-1">
                            <span>Horas restantes:</span>
                            <span className={exceedeHoras ? "text-red-600 font-bold" : "text-green-600 font-bold"}>
                              {Math.max(0, horasDisponibles - horasRequeridas)}h
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-4 pt-6">
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={exceedeHoras}>
                  <Save className="w-4 h-4 mr-2" />
                  {tarea ? "Actualizar Tarea" : "Registrar Tarea"}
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

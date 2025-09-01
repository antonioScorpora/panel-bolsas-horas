"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Download, TrendingUp, BarChart3, PieChart, Calendar } from "lucide-react"
import Link from "next/link"
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  Pie,
  PieChart as RechartsPieChart,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

// ... existing mock data ...

export default function ReportesPage() {
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState("ultimo-mes")
  const [tipoReporte, setTipoReporte] = useState("general")

  const totalHorasConsumidas = mockReportData.consumoPorEmpresa.reduce((sum, item) => sum + item.consumidas, 0)
  const totalHorasDisponibles = mockReportData.consumoPorEmpresa.reduce((sum, item) => sum + item.disponibles, 0)
  const totalHorasVendidas = totalHorasConsumidas + totalHorasDisponibles
  const eficienciaPromedio = (totalHorasConsumidas / totalHorasVendidas) * 100

  const valorTotalGenerado = mockReportData.topEmpresas.reduce((sum, item) => sum + item.valorTotal, 0)
  const promedioHorasPorTarea =
    mockReportData.productividadSemanal.reduce((sum, item) => sum + item.horas, 0) /
    mockReportData.productividadSemanal.reduce((sum, item) => sum + item.tareas, 0)

  const exportarReporte = () => {
    // Simulación de exportación
    alert("Reporte exportado exitosamente (funcionalidad simulada)")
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
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-sans">Reportes y Analytics</h1>
              <p className="text-sm sm:text-base text-slate-600">
                Análisis detallado del rendimiento y utilización de bolsas de horas
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={periodoSeleccionado} onValueChange={setPeriodoSeleccionado}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ultima-semana">Última semana</SelectItem>
                  <SelectItem value="ultimo-mes">Último mes</SelectItem>
                  <SelectItem value="ultimo-trimestre">Último trimestre</SelectItem>
                  <SelectItem value="ultimo-año">Último año</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={exportarReporte} className="shrink-0 bg-transparent">
                <Download className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Exportar</span>
                <span className="sm:hidden">Export</span>
              </Button>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Valor Total Generado</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-lg sm:text-2xl font-bold text-slate-900">${valorTotalGenerado.toLocaleString()}</div>
              <p className="text-xs text-green-600 mt-1">+12.5% vs mes anterior</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Eficiencia Promedio</CardTitle>
              <BarChart3 className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-lg sm:text-2xl font-bold text-slate-900">{eficienciaPromedio.toFixed(1)}%</div>
              <p className="text-xs text-blue-600 mt-1">Horas consumidas vs vendidas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Horas por Tarea</CardTitle>
              <PieChart className="h-4 w-4 text-cyan-500" />
            </CardHeader>
            <CardContent>
              <div className="text-lg sm:text-2xl font-bold text-slate-900">{promedioHorasPorTarea.toFixed(1)}h</div>
              <p className="text-xs text-cyan-600 mt-1">Promedio por tarea</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Bolsas Activas</CardTitle>
              <Calendar className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-lg sm:text-2xl font-bold text-slate-900">5</div>
              <p className="text-xs text-orange-600 mt-1">1 crítica, 4 normales</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Consumo por Empresa */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <BarChart3 className="w-4 sm:w-5 h-4 sm:h-5 text-blue-600" />
                <span className="truncate">Consumo de Horas por Empresa</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-2 sm:p-6">
              <ChartContainer
                config={{
                  consumidas: {
                    label: "Horas Consumidas",
                    color: "#3b82f6",
                  },
                  disponibles: {
                    label: "Horas Disponibles",
                    color: "#e2e8f0",
                  },
                }}
                className="h-48 sm:h-64 lg:h-80 w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockReportData.consumoPorEmpresa} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="empresa" fontSize={10} angle={-45} textAnchor="end" height={60} interval={0} />
                    <YAxis fontSize={10} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar dataKey="consumidas" stackId="a" fill="#3b82f6" name="Consumidas" />
                    <Bar dataKey="disponibles" stackId="a" fill="#e2e8f0" name="Disponibles" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Tendencia Mensual */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <TrendingUp className="w-4 sm:w-5 h-4 sm:h-5 text-green-600" />
                Tendencia Mensual
              </CardTitle>
            </CardHeader>
            <CardContent className="p-2 sm:p-6">
              <ChartContainer
                config={{
                  horasConsumidas: {
                    label: "Horas Consumidas",
                    color: "#06b6d4",
                  },
                  horasVendidas: {
                    label: "Horas Vendidas",
                    color: "#10b981",
                  },
                }}
                className="h-48 sm:h-64 lg:h-80 w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mockReportData.tendenciaMensual} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="mes" fontSize={10} />
                    <YAxis fontSize={10} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Line
                      type="monotone"
                      dataKey="horasConsumidas"
                      stroke="#06b6d4"
                      strokeWidth={2}
                      name="Consumidas"
                    />
                    <Line type="monotone" dataKey="horasVendidas" stroke="#10b981" strokeWidth={2} name="Vendidas" />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Distribución de Tareas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <PieChart className="w-4 sm:w-5 h-4 sm:h-5 text-purple-600" />
                Distribución por Categoría
              </CardTitle>
            </CardHeader>
            <CardContent className="p-2 sm:p-6">
              <div className="w-full flex justify-center">
                <ChartContainer
                  config={{
                    horas: {
                      label: "Horas",
                    },
                  }}
                  className="h-48 w-48 sm:h-64 sm:w-64 lg:h-80 lg:w-80 max-w-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={mockReportData.distribucionTareas}
                        cx="50%"
                        cy="50%"
                        outerRadius="80%"
                        fill="#8884d8"
                        dataKey="horas"
                        label={false}
                      >
                        {mockReportData.distribucionTareas.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
                {mockReportData.distribucionTareas.map((item) => (
                  <div key={item.categoria} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-xs sm:text-sm text-slate-600 truncate">
                      {item.categoria}: {item.horas}h
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Productividad Semanal */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Calendar className="w-4 sm:w-5 h-4 sm:h-5 text-orange-600" />
                Productividad Semanal
              </CardTitle>
            </CardHeader>
            <CardContent className="p-2 sm:p-6">
              <ChartContainer
                config={{
                  horas: {
                    label: "Horas",
                    color: "#f59e0b",
                  },
                  tareas: {
                    label: "Tareas",
                    color: "#ef4444",
                  },
                }}
                className="h-48 sm:h-64 lg:h-80 w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={mockReportData.productividadSemanal}
                    margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="semana" fontSize={10} />
                    <YAxis fontSize={10} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar dataKey="horas" fill="#f59e0b" name="Horas" />
                    <Bar dataKey="tareas" fill="#ef4444" name="Tareas" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Top Empresas Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <TrendingUp className="w-4 sm:w-5 h-4 sm:h-5 text-green-600" />
              Ranking de Empresas por Rendimiento
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-2 sm:px-4 font-medium text-slate-600 text-sm">Empresa</th>
                    <th className="text-right py-3 px-2 sm:px-4 font-medium text-slate-600 text-sm">Valor Total</th>
                    <th className="text-right py-3 px-2 sm:px-4 font-medium text-slate-600 text-sm">
                      Horas Consumidas
                    </th>
                    <th className="text-right py-3 px-2 sm:px-4 font-medium text-slate-600 text-sm">Eficiencia</th>
                    <th className="text-center py-3 px-2 sm:px-4 font-medium text-slate-600 text-sm">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {mockReportData.topEmpresas.map((empresa, index) => (
                    <tr key={empresa.empresa} className="border-b hover:bg-slate-50">
                      <td className="py-3 px-2 sm:px-4">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="w-6 h-6 sm:w-8 sm:h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs sm:text-sm">
                            {index + 1}
                          </div>
                          <span className="font-medium text-slate-900 text-sm sm:text-base truncate">
                            {empresa.empresa}
                          </span>
                        </div>
                      </td>
                      <td className="text-right py-3 px-2 sm:px-4 font-bold text-slate-900 text-sm sm:text-base">
                        ${empresa.valorTotal.toLocaleString()}
                      </td>
                      <td className="text-right py-3 px-2 sm:px-4 text-slate-600 text-sm sm:text-base">
                        {empresa.horasConsumidas}h
                      </td>
                      <td className="text-right py-3 px-2 sm:px-4">
                        <span
                          className={`font-medium text-sm sm:text-base ${
                            empresa.eficiencia >= 80
                              ? "text-green-600"
                              : empresa.eficiencia >= 60
                                ? "text-yellow-600"
                                : "text-red-600"
                          }`}
                        >
                          {empresa.eficiencia}%
                        </span>
                      </td>
                      <td className="text-center py-3 px-2 sm:px-4">
                        <Badge variant={empresa.eficiencia === 100 ? "destructive" : "default"}>
                          {empresa.eficiencia === 100 ? "Agotada" : "Activa"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Datos simulados para reportes
const mockReportData = {
  consumoPorEmpresa: [
    { empresa: "TechCorp", consumidas: 45, disponibles: 35, total: 80 },
    { empresa: "Digital Marketing", consumidas: 48, disponibles: 2, total: 50 },
    { empresa: "StartupXYZ", consumidas: 72, disponibles: 28, total: 100 },
    { empresa: "E-commerce Plus", consumidas: 35, disponibles: 25, total: 60 },
    { empresa: "FinTech", consumidas: 75, disponibles: 0, total: 75 },
    { empresa: "HealthTech", consumidas: 12, disponibles: 43, total: 55 },
  ],
  tendenciaMensual: [
    { mes: "Oct", horasConsumidas: 45, horasVendidas: 120 },
    { mes: "Nov", horasConsumidas: 78, horasVendidas: 95 },
    { mes: "Dec", horasConsumidas: 92, horasVendidas: 110 },
    { mes: "Ene", horasConsumidas: 72, horasVendidas: 95 },
  ],
  distribucionTareas: [
    { categoria: "Desarrollo", horas: 156, color: "#3b82f6" },
    { categoria: "Diseño", horas: 89, color: "#06b6d4" },
    { categoria: "Marketing", horas: 42, color: "#10b981" },
    { categoria: "Consultoría", horas: 67, color: "#f59e0b" },
    { categoria: "Testing", horas: 34, color: "#ef4444" },
  ],
  productividadSemanal: [
    { semana: "S1", horas: 32, tareas: 8 },
    { semana: "S2", horas: 45, tareas: 12 },
    { semana: "S3", horas: 38, tareas: 9 },
    { semana: "S4", horas: 52, tareas: 15 },
  ],
  topEmpresas: [
    { empresa: "FinTech Innovations", valorTotal: 6375, horasConsumidas: 75, eficiencia: 100 },
    { empresa: "StartupXYZ", valorTotal: 5760, horasConsumidas: 72, eficiencia: 72 },
    { empresa: "Digital Marketing Pro", valorTotal: 3120, horasConsumidas: 48, eficiencia: 96 },
    { empresa: "TechCorp Solutions", valorTotal: 3375, horasConsumidas: 45, eficiencia: 56 },
    { empresa: "E-commerce Plus", valorTotal: 2450, horasConsumidas: 35, eficiencia: 58 },
  ],
}

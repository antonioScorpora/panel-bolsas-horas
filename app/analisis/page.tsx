"use client"

import ProtectedRoute from "@/components/protected-route"

import { useState, useEffect, Suspense } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Calendar, Clock, TrendingUp, BarChart3, PieChart, Activity } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useOdooData } from "@/hooks/use-odoo-data"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  ArcElement,
} from 'chart.js'
import { Bar, Line, Doughnut } from 'react-chartjs-2'

// Registrar componentes de Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  ArcElement,
)

function AnalisisContent() {
  const searchParams = useSearchParams();
  const projectId = searchParams.get('project');
  
  const { 
    projects, 
    allTasks,
    loading, 
    error, 
    getProjectAnalysis 
  } = useOdooData();

  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (projectId && projects.length > 0) {
      const project = projects.find(p => p.id.toString() === projectId);
      if (project) {
        setSelectedProject(project);
        const projectAnalysis = getProjectAnalysis(project.id);
        // Guardar los datos originales para poder restaurarlos
        if (projectAnalysis?.dailyBreakdown) {
          setAnalysis({
            ...projectAnalysis,
            originalDailyBreakdown: [...projectAnalysis.dailyBreakdown]
          });
        } else {
          setAnalysis(projectAnalysis);
        }
        setCurrentPage(1); // Resetear a la primera página
      }
    }
  }, [projectId, projects, getProjectAnalysis]);

  // Resetear a la primera página cuando cambien los filtros
  useEffect(() => {
    setCurrentPage(1);
  }, [analysis?.dailyBreakdown]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Cargando análisis...</h2>
          <p className="text-slate-600">Preparando gráficas y estadísticas</p>
        </div>
      </div>
    );
  }

  if (!selectedProject) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Proyecto no encontrado</h2>
          <p className="text-slate-600 mb-4">No se pudo cargar el proyecto seleccionado</p>
          <Link href="/tareas">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver a Tareas
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <Calendar className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Error al cargar datos</h2>
          <p className="text-slate-600 mb-4">{error}</p>
          <Link href="/tareas">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver a Tareas
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Link href="/tareas">
              <Button variant="outline" size="sm" className="shrink-0 bg-transparent cursor-pointer">
                <ArrowLeft className="w-4 h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Volver a Tareas</span>
                <span className="sm:hidden">Volver</span>
              </Button>
            </Link>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-sans">
              Análisis de Horas - {selectedProject.name}
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              Gráficas y estadísticas detalladas del consumo de horas por día
            </p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Horas Totales</CardTitle>
              <Clock className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold text-slate-900">
                {selectedProject.allocated_hours?.toFixed(2)}h
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Horas Consumidas</CardTitle>
              <TrendingUp className="h-4 w-4 text-cyan-500" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold text-cyan-600">
                {((selectedProject.allocated_hours || 0) - (selectedProject.remaining_hours || 0)).toFixed(2)}h
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Horas Disponibles</CardTitle>
              <Clock className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold text-green-600">
                {selectedProject.remaining_hours?.toFixed(2)}h
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Días con Actividad</CardTitle>
              <Calendar className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold text-blue-600">
                {analysis?.daysWithActivity || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="space-y-6">
          <h2 className="text-lg sm:text-xl font-semibold text-slate-900 font-sans">
            Gráficas de Consumo de Horas
          </h2>

          {/* Primera fila de gráficas */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gráfica de Barras - Horas por Día */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Horas por Día
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  {analysis?.dailyBreakdown && analysis.dailyBreakdown.length > 0 ? (
                    <Bar
                      data={{
                        labels: analysis.dailyBreakdown.slice(-10).map((day: any) => 
                          new Date(day.date).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })
                        ),
                        datasets: [
                          {
                            label: 'Horas',
                            data: analysis.dailyBreakdown.slice(-10).map((day: any) => 
                              parseFloat(day.hours.toFixed(2))
                            ),
                            backgroundColor: '#3b82f6',
                            borderRadius: 4,
                          },
                        ],
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            display: false,
                          },
                          tooltip: {
                            callbacks: {
                              label: function(context) {
                                return `${context.parsed.y} horas`;
                              },
                              title: function(context) {
                                return `Fecha: ${context[0].label}`;
                              },
                            },
                          },
                        },
                        scales: {
                          y: {
                            beginAtZero: true,
                            title: {
                              display: true,
                              text: 'Horas',
                            },
                          },
                          x: {
                            title: {
                              display: true,
                              text: 'Fecha',
                            },
                          },
                        },
                      }}
                    />
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-500">
                      <div className="text-center">
                        <BarChart3 className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                        <p>No hay datos para mostrar</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Gráfica de Línea - Tendencia de Consumo */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Tendencia de Consumo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  {analysis?.dailyBreakdown && analysis.dailyBreakdown.length > 0 ? (
                    <Line
                      data={{
                        labels: analysis.dailyBreakdown.slice(-15).map((day: any) => 
                          new Date(day.date).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })
                        ),
                        datasets: [
                          {
                            label: 'Horas',
                            data: analysis.dailyBreakdown.slice(-15).map((day: any) => 
                              parseFloat(day.hours.toFixed(2))
                            ),
                            borderColor: '#10b981',
                            backgroundColor: 'rgba(16, 185, 129, 0.1)',
                            borderWidth: 3,
                            pointBackgroundColor: '#10b981',
                            pointBorderColor: '#fff',
                            pointBorderWidth: 2,
                            pointRadius: 4,
                            pointHoverRadius: 6,
                            fill: true,
                            tension: 0.4,
                          },
                        ],
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            display: false,
                          },
                          tooltip: {
                            callbacks: {
                              label: function(context) {
                                return `${context.parsed.y} horas`;
                              },
                              title: function(context) {
                                return `Fecha: ${context[0].label}`;
                              },
                            },
                          },
                        },
                        scales: {
                          y: {
                            beginAtZero: true,
                            title: {
                              display: true,
                              text: 'Horas',
                            },
                          },
                          x: {
                            title: {
                              display: true,
                              text: 'Fecha',
                            },
                          },
                        },
                      }}
                    />
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-500">
                      <div className="text-center">
                        <TrendingUp className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                        <p>No hay datos para mostrar</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Segunda fila de gráficas */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gráfica de Dona - Distribución de Horas */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="w-5 h-5" />
                  Distribución de Horas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  {selectedProject.allocated_hours > 0 ? (
                    <Doughnut
                      data={{
                        labels: ['Consumidas', 'Disponibles'],
                        datasets: [
                          {
                            data: [
                              parseFloat(((selectedProject.allocated_hours - selectedProject.remaining_hours) / selectedProject.allocated_hours * 100).toFixed(1)),
                              parseFloat((selectedProject.remaining_hours / selectedProject.allocated_hours * 100).toFixed(1))
                            ],
                            backgroundColor: ['#3b82f6', '#10b981'],
                            borderColor: ['#3b82f6', '#10b981'],
                            borderWidth: 2,
                          },
                        ],
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'bottom',
                            labels: {
                              padding: 20,
                              usePointStyle: true,
                            },
                          },
                          tooltip: {
                            callbacks: {
                              label: function(context) {
                                return `${context.label}: ${context.parsed}%`;
                              },
                            },
                          },
                        },
                        cutout: '60%',
                      }}
                    />
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-500">
                      <div className="text-center">
                        <PieChart className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                        <p>No hay datos para mostrar</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Gráfica de Barras - Horas por Usuario */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Horas por Usuario
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  {analysis?.dailyBreakdown && analysis.dailyBreakdown.length > 0 ? (
                    <Bar
                      data={{
                        labels: (() => {
                          const userHours: { [key: string]: number } = {};
                          analysis.dailyBreakdown.forEach((day: any) => {
                            day.users.forEach((user: string) => {
                              userHours[user] = (userHours[user] || 0) + day.hours;
                            });
                          });
                          return Object.entries(userHours)
                            .map(([user, hours]) => ({ user, hours: parseFloat(hours.toFixed(2)) }))
                            .sort((a, b) => b.hours - a.hours)
                            .slice(0, 8)
                            .map(item => item.user);
                        })(),
                        datasets: [
                          {
                            label: 'Horas',
                            data: (() => {
                              const userHours: { [key: string]: number } = {};
                              analysis.dailyBreakdown.forEach((day: any) => {
                                day.users.forEach((user: string) => {
                                  userHours[user] = (userHours[user] || 0) + day.hours;
                                });
                              });
                              return Object.entries(userHours)
                                .map(([user, hours]) => ({ user, hours: parseFloat(hours.toFixed(2)) }))
                                .sort((a, b) => b.hours - a.hours)
                                .slice(0, 8)
                                .map(item => item.hours);
                            })(),
                            backgroundColor: '#8b5cf6',
                            borderRadius: 4,
                          },
                        ],
                      }}
                      options={{
                        indexAxis: 'y' as const,
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            display: false,
                          },
                          tooltip: {
                            callbacks: {
                              label: function(context) {
                                return `${context.parsed.x} horas`;
                              },
                              title: function(context) {
                                return `Usuario: ${context[0].label}`;
                              },
                            },
                          },
                        },
                        scales: {
                          x: {
                            beginAtZero: true,
                            title: {
                              display: true,
                              text: 'Horas',
                            },
                          },
                          y: {
                            title: {
                              display: true,
                              text: 'Usuario',
                            },
                          },
                        },
                      }}
                    />
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-500">
                      <div className="text-center">
                        <Activity className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                        <p>No hay datos para mostrar</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Estadísticas Adicionales */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Promedio Diario</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {analysis?.dailyBreakdown && analysis.dailyBreakdown.length > 0
                    ? (analysis.dailyBreakdown.reduce((sum: number, day: any) => sum + day.hours, 0) / analysis.dailyBreakdown.length).toFixed(2)
                    : '0.00'}h
                </div>
                <p className="text-xs text-slate-500">Horas promedio por día</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Día Más Productivo</CardTitle>
              </CardHeader>
              <CardContent>
                {analysis?.dailyBreakdown && analysis.dailyBreakdown.length > 0 ? (
                  <>
                    <div className="text-2xl font-bold text-green-600">
                      {Math.max(...analysis.dailyBreakdown.map((day: any) => day.hours)).toFixed(2)}h
                    </div>
                    <p className="text-xs text-slate-500">
                      {new Date(analysis.dailyBreakdown.find((day: any) => 
                        day.hours === Math.max(...analysis.dailyBreakdown.map((d: any) => d.hours))
                      )?.date).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="text-2xl font-bold text-slate-400">0.00h</div>
                    <p className="text-xs text-slate-500">Sin datos</p>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Eficiencia</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">
                  {selectedProject.allocated_hours > 0
                    ? (((selectedProject.allocated_hours - selectedProject.remaining_hours) / selectedProject.allocated_hours) * 100).toFixed(1)
                    : '0.0'}%
                </div>
                <p className="text-xs text-slate-500">Horas consumidas del total</p>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Activity Table */}
          {analysis?.dailyBreakdown && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Actividad Detallada por Día
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Filtros y Controles */}
                <div className="mb-6 space-y-4">
                  {/* Filtros principales */}
                  <div className="flex flex-wrap gap-4">
                    {/* Ordenamiento */}
                    <div className="flex items-center gap-2">
                      <label className="text-sm font-medium text-slate-700">Ordenar por:</label>
                      <select 
                        className="px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onChange={(e) => {
                          const sortBy = e.target.value;
                          const sorted = [...analysis.dailyBreakdown].sort((a, b) => {
                            switch (sortBy) {
                              case 'date-desc':
                                return new Date(b.date).getTime() - new Date(a.date).getTime();
                              case 'date-asc':
                                return new Date(a.date).getTime() - new Date(b.date).getTime();
                              case 'hours-desc':
                                return b.hours - a.hours;
                              case 'hours-asc':
                                return a.hours - b.hours;
                              case 'tasks-desc':
                                return b.taskCount - a.taskCount;
                              case 'tasks-asc':
                                return a.taskCount - b.taskCount;
                              default:
                                return 0;
                            }
                          });
                          setAnalysis({ ...analysis, dailyBreakdown: sorted });
                        }}
                      >
                        <option value="date-desc">Fecha (más reciente)</option>
                        <option value="date-asc">Fecha (más antigua)</option>
                        <option value="hours-desc">Horas (mayor a menor)</option>
                        <option value="hours-asc">Horas (menor a mayor)</option>
                        <option value="tasks-desc">Tareas (mayor a menor)</option>
                        <option value="tasks-asc">Tareas (menor a mayor)</option>
                      </select>
                    </div>

                    {/* Filtro por usuario */}
                    <div className="flex items-center gap-2">
                      <label className="text-sm font-medium text-slate-700">Filtrar por usuario:</label>
                      <select 
                        className="px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onChange={(e) => {
                          const selectedUser = e.target.value;
                          if (selectedUser === 'all') {
                            setAnalysis({ ...analysis, dailyBreakdown: analysis.originalDailyBreakdown || analysis.dailyBreakdown });
                          } else {
                            const filtered = analysis.originalDailyBreakdown?.filter((day: any) => 
                              day.users.includes(selectedUser)
                            ) || analysis.dailyBreakdown.filter((day: any) => 
                              day.users.includes(selectedUser)
                            );
                            setAnalysis({ ...analysis, dailyBreakdown: filtered });
                          }
                        }}
                      >
                        <option value="all">Todos los usuarios</option>
                        {(() => {
                          const allUsers = new Set<string>();
                          analysis.dailyBreakdown.forEach((day: any) => {
                            day.users.forEach((user: string) => allUsers.add(user));
                          });
                          return Array.from(allUsers).sort().map((user: string) => (
                            <option key={user} value={user}>{user}</option>
                          ));
                        })()}
                      </select>
                    </div>

                    {/* Búsqueda por texto */}
                    <div className="flex items-center gap-2">
                      <label className="text-sm font-medium text-slate-700">Buscar:</label>
                      <input
                        type="text"
                        placeholder="Buscar en fechas, usuarios..."
                        className="px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onChange={(e) => {
                          const searchTerm = e.target.value.toLowerCase();
                          if (!searchTerm) {
                            setAnalysis({ ...analysis, dailyBreakdown: analysis.originalDailyBreakdown || analysis.dailyBreakdown });
                          } else {
                            const filtered = (analysis.originalDailyBreakdown || analysis.dailyBreakdown).filter((day: any) => {
                              const dateStr = new Date(day.date).toLocaleDateString('es-ES').toLowerCase();
                              const usersStr = day.users.join(' ').toLowerCase();
                              return dateStr.includes(searchTerm) || usersStr.includes(searchTerm);
                            });
                            setAnalysis({ ...analysis, dailyBreakdown: filtered });
                          }
                        }}
                      />
                    </div>
                  </div>

                  {/* Información de resultados */}
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>
                      Mostrando {analysis.dailyBreakdown.length} días de actividad
                    </span>
                    <button
                      onClick={() => {
                        setAnalysis({ ...analysis, dailyBreakdown: analysis.originalDailyBreakdown || analysis.dailyBreakdown });
                      }}
                      className="px-3 py-1 text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Limpiar filtros
                    </button>
                  </div>
                </div>

                {/* Tabla con paginación */}
                <div className="space-y-4">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 font-medium text-slate-700">Fecha</th>
                          <th className="text-left py-2 font-medium text-slate-700">Horas</th>
                          <th className="text-left py-2 font-medium text-slate-700">Tareas</th>
                          <th className="text-left py-2 font-medium text-slate-700">Usuarios</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(() => {
                          const itemsPerPage = 10;
                          const startIndex = (currentPage - 1) * itemsPerPage;
                          const endIndex = startIndex + itemsPerPage;
                          const currentItems = analysis.dailyBreakdown.slice(startIndex, endIndex);
                          
                          return currentItems.map((day: any, index: number) => (
                            <tr key={startIndex + index} className="border-b hover:bg-slate-50">
                              <td className="py-2 text-slate-900">
                                <div className="font-medium">
                                  {new Date(day.date).toLocaleDateString('es-ES', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  })}
                                </div>
                                <div className="text-xs text-slate-500">
                                  {new Date(day.date).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })}
                                </div>
                              </td>
                              <td className="py-2">
                                <div className="font-medium text-blue-600">
                                  {day.hours.toFixed(2)}h
                                </div>
                                <div className="text-xs text-slate-500">
                                  {day.taskCount > 0 ? (day.hours / day.taskCount).toFixed(2) : '0.00'}h/tarea
                                </div>
                              </td>
                              <td className="py-2 text-slate-600">
                                <div className="font-medium">{day.taskCount}</div>
                                <div className="text-xs text-slate-500">tareas</div>
                              </td>
                              <td className="py-2 text-slate-600">
                                <div className="space-y-1">
                                  {day.users.map((user: string, userIndex: number) => (
                                    <div key={userIndex} className="text-xs bg-slate-100 px-2 py-1 rounded">
                                      {user}
                                    </div>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          ));
                        })()}
                      </tbody>
                    </table>
                  </div>

                  {/* Paginación */}
                  {(() => {
                    const itemsPerPage = 10;
                    const totalPages = Math.ceil(analysis.dailyBreakdown.length / itemsPerPage);
                    
                    if (totalPages <= 1) return null;
                    
                    return (
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-slate-600">
                          Página {currentPage} de {totalPages} ({analysis.dailyBreakdown.length} días totales)
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                          >
                            Anterior
                          </Button>
                          
                          {/* Números de página */}
                          <div className="flex items-center gap-1">
                            {(() => {
                              const pages = [];
                              const maxVisiblePages = 5;
                              let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                              let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
                              
                              if (endPage - startPage + 1 < maxVisiblePages) {
                                startPage = Math.max(1, endPage - maxVisiblePages + 1);
                              }
                              
                              for (let i = startPage; i <= endPage; i++) {
                                pages.push(
                                  <Button
                                    key={i}
                                    variant={i === currentPage ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setCurrentPage(i)}
                                    className="w-8 h-8 p-0"
                                  >
                                    {i}
                                  </Button>
                                );
                              }
                              return pages;
                            })()}
                          </div>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                            disabled={currentPage === totalPages}
                          >
                            Siguiente
                          </Button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export default function AnalisisPage() {
  return (
    <ProtectedRoute>
      <Suspense fallback={
        <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-slate-900 mb-2">Cargando análisis...</h2>
            <p className="text-slate-600">Preparando gráficas y estadísticas</p>
          </div>
        </div>
      }>
        <AnalisisContent />
      </Suspense>
    </ProtectedRoute>
  )
}

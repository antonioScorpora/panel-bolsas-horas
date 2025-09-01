'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Clock, Building2, Plus, Eye, AlertTriangle, CheckSquare, RefreshCw, BarChart3, Search } from "lucide-react"
import Link from "next/link"
import { useOdooData } from "@/hooks/use-odoo-data"
import { Skeleton } from "@/components/ui/skeleton"
import { useRouter } from "next/navigation"
import ProtectedRoute from "@/components/protected-route"
import { useAuth } from "@/contexts/auth-context"

const getStatusBadge = (estado: string, horasDisponibles: number) => {
  if (estado === "agotada") {
    return <Badge variant="destructive">Agotada</Badge>
  }
  if (horasDisponibles <= 5) {
    return <Badge variant="destructive">Crítica</Badge>
  }
  if (horasDisponibles <= 15) {
    return <Badge variant="secondary">Atención</Badge>
  }
  return <Badge variant="default">Activa</Badge>
}

export default function Dashboard() {
  const router = useRouter();
  const { logout, user } = useAuth();
  const { 
    projects, 
    tasks, 
    allTasks,
    selectedProject, 
    loading, 
    error, 
    loadProjects, 
    selectProject,
    getProjectAnalysis
  } = useOdooData();
  
  // Estado para los filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [hoursFilter, setHoursFilter] = useState('all');
  const [activityFilter, setActivityFilter] = useState('all');
  
  // Filtrar proyectos basado en búsqueda y filtros
  const filteredProjects = projects.filter(project => {
    // Filtro de búsqueda por nombre
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filtro por estado
    const horasDisponibles = project.remaining_hours || 0;
    const horasTotales = project.allocated_hours || 0;
    const horasConsumidas = horasTotales - horasDisponibles;
    
    let status = 'activa';
    if (horasDisponibles <= 0) status = 'agotada';
    else if (horasDisponibles <= 5) status = 'crítica';
    else if (horasDisponibles <= 15) status = 'atención';
    
    const matchesStatus = statusFilter === 'all' || status === statusFilter;
    
    // Filtro por horas disponibles
    let hoursCategory = 'all';
    if (horasDisponibles <= 10) hoursCategory = 'bajas';
    else if (horasDisponibles <= 50) hoursCategory = 'medias';
    else hoursCategory = 'altas';
    
    const matchesHours = hoursFilter === 'all' || hoursCategory === hoursFilter;
    
    // Filtro por actividad
    const analysis = getProjectAnalysis(project.id);
    const isInactive = analysis?.isInactive || false;
    const daysWithoutActivity = analysis?.daysWithoutActivity || 0;
    const hasActivity = analysis && analysis.daysWithActivity > 0;
    
    let activityCategory = 'all';
    if (!hasActivity) activityCategory = 'sin-actividad';
    else if (isInactive && daysWithoutActivity > 7) activityCategory = 'inactivo';
    else if (daysWithoutActivity > 3) activityCategory = 'poco-activo';
    else activityCategory = 'activo';
    
    const matchesActivity = activityFilter === 'all' || activityCategory === activityFilter;
    
    return matchesSearch && matchesStatus && matchesHours && matchesActivity;
  });

  // Calcular resumen basado en los proyectos reales
  const totalCompanies = projects.length;
  const totalHours = projects.reduce((sum, project) => {
    return sum + (project.allocated_hours || 0);
  }, 0);
  const consumedHours = projects.reduce((sum, project) => {
    return sum + ((project.allocated_hours || 0) - (project.remaining_hours || 0));
  }, 0);
  const availableHours = totalHours - consumedHours;

  const overallProgress = totalHours > 0 ? (consumedHours / totalHours) * 100 : 0;

  const handleViewTasks = (project: OdooProject) => {
    // Navegar a la página de tareas con el proyecto seleccionado
    router.push(`/tareas?project=${project.id}`);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Error al cargar datos</h2>
          <p className="text-slate-600 mb-4">{error}</p>
          <Button onClick={loadProjects} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Reintentar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 p-3 sm:p-6">
        <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="space-y-4 sm:space-y-0 sm:flex sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <img 
              src="/scorpora-logo.png" 
              alt="Scorpora Logo" 
              className="h-12 w-auto object-contain"
            />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-sans">Gestión de Bolsas de Horas</h1>
              <p className="text-slate-600 mt-1 sm:mt-2 text-sm sm:text-base">
                Panel de administración para el seguimiento de horas por empresa
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <Link href="/tareas" className="w-full sm:w-auto">
              <Button variant="outline" size="sm" className="w-full bg-transparent">
                <CheckSquare className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Ver</span> Tareas
              </Button>
            </Link>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={logout}
              className="w-full sm:w-auto bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
            >
              Cerrar Sesión
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Total Empresas</CardTitle>
              <Building2 className="h-3 w-3 sm:h-4 sm:w-4 text-slate-400" />
            </CardHeader>
            <CardContent>              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-xl sm:text-2xl font-bold text-slate-900">{totalCompanies}</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Horas Totales</CardTitle>
              <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-xl sm:text-2xl font-bold text-slate-900">{totalHours.toFixed(2)}h</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Horas Consumidas</CardTitle>
              <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-cyan-500" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <>
                  <div className="text-xl sm:text-2xl font-bold text-cyan-600">{consumedHours.toFixed(2)}h</div>
                  <p className="text-xs text-slate-500 mt-1">{overallProgress.toFixed(1)}% del total</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Horas Disponibles</CardTitle>
              <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-xl sm:text-2xl font-bold text-green-600">{availableHours.toFixed(2)}h</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Proyectos Inactivos</CardTitle>
              <AlertTriangle className="h-3 w-3 sm:h-4 sm:w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-xl sm:text-2xl font-bold text-orange-600">
                  {projects.filter(project => {
                    const analysis = getProjectAnalysis(project.id);
                    return analysis?.isInactive;
                  }).length}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-semibold text-slate-900 font-sans">
              Proyectos de Bolsa de Horas
            </h2>
            {loading && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <RefreshCw className="w-4 h-4 animate-spin" />
                Cargando...
              </div>
            )}
          </div>
          
          {/* Buscador y filtros de proyectos */}
          <div className="mb-4 sm:mb-6 space-y-4">
            {/* Buscador */}
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar proyectos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-slate-400 text-slate-900"
              />
            </div>
            
            {/* Filtros */}
            <div className="flex flex-wrap gap-2 sm:gap-3">
              {/* Filtro por Estado */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm text-slate-900 bg-white"
              >
                <option value="all">Todos los estados</option>
                <option value="activa">Activa</option>
                <option value="atención">Atención</option>
                <option value="crítica">Crítica</option>
                <option value="agotada">Agotada</option>
              </select>
              
              {/* Filtro por Horas */}
              <select
                value={hoursFilter}
                onChange={(e) => setHoursFilter(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm text-slate-900 bg-white"
              >
                <option value="all">Todas las horas</option>
                <option value="bajas">≤ 10h disponibles</option>
                <option value="medias">11-50h disponibles</option>
                <option value="altas">&gt; 50h disponibles</option>
              </select>
              
              {/* Filtro por Actividad */}
              <select
                value={activityFilter}
                onChange={(e) => setActivityFilter(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm text-slate-900 bg-white"
              >
                <option value="all">Toda la actividad</option>
                <option value="sin-actividad">Sin actividad</option>
                <option value="activo">Activo (≤ 3 días)</option>
                <option value="poco-activo">Poco activo (4-7 días)</option>
                <option value="inactivo">Inactivo (&gt; 7 días)</option>
              </select>
              
              {/* Botón de limpiar filtros */}
              {(searchTerm !== '' || statusFilter !== 'all' || hoursFilter !== 'all' || activityFilter !== 'all') && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('all');
                    setHoursFilter('all');
                    setActivityFilter('all');
                  }}
                  className="px-3 py-2 text-sm text-slate-600 hover:text-slate-800 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
            
            {/* Contador de resultados */}
            {(searchTerm || statusFilter !== 'all' || hoursFilter !== 'all' || activityFilter !== 'all') && (
              <p className="text-sm text-slate-600">
                Mostrando {filteredProjects.length} de {projects.length} proyectos
              </p>
            )}
          </div>
          
          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
              {[...Array(Math.min(6, filteredProjects.length || 6))].map((_, i) => (
                <Card key={i} className="p-6">
                  <div className="space-y-4">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                    <div className="flex gap-2">
                      <Skeleton className="h-8 flex-1" />
                      <Skeleton className="h-8 flex-1" />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
              {filteredProjects.map((project) => {
                // Usar datos reales de Odoo
                const horasTotales = project.allocated_hours || 0;
                const horasDisponibles = project.remaining_hours || 0;
                const horasConsumidas = horasTotales - horasDisponibles;
                const estado = horasDisponibles <= 0 ? "agotada" : "activa";
                const progressPercentage = horasTotales > 0 ? (horasConsumidas / horasTotales) * 100 : 0;
                
                // Análisis del proyecto
                const analysis = getProjectAnalysis(project.id);
                const isInactive = analysis?.isInactive || false;
                const daysWithoutActivity = analysis?.daysWithoutActivity || 0;
                const lastActivityDate = analysis?.lastActivityDate;
                const daysWithActivity = analysis?.daysWithActivity || 0;

                return (
                  <Card
                    key={project.id}
                    className={`hover:shadow-lg transition-all duration-200 hover:-translate-y-1 cursor-pointer ${
                      isInactive ? 'border-l-4 border-l-orange-500' : ''
                    }`}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0 overflow-hidden">
                          <CardTitle className="text-base sm:text-lg font-semibold text-slate-900 font-sans break-words leading-tight">
                            {project.name}
                          </CardTitle>
                          <p className="text-xs sm:text-sm text-slate-500 mt-1 break-words">
                            ID: {project.id} • {project.active ? 'Activo' : 'Inactivo'}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                          {/* Alarma por horas bajas */}
                          {horasDisponibles <= 5 && <AlertTriangle className="w-3 h-3 sm:w-4 sm:w-4 text-red-500" />}
                          {/* Alarma por inactividad */}
                          {isInactive && <AlertTriangle className="w-3 h-3 sm:w-4 sm:w-4 text-orange-500" />}
                          {getStatusBadge(estado, horasDisponibles)}
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      {/* Progress Bar */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs sm:text-sm">
                          <span className="text-slate-600">Progreso</span>
                          <span className="font-medium text-slate-900">{progressPercentage.toFixed(1)}%</span>
                        </div>
                        <Progress value={progressPercentage} className="h-2" />
                      </div>

                      {/* Información adicional de actividad */}
                      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 space-y-3">
                        <div className="text-center">
                          <h4 className="text-sm font-semibold text-blue-900 mb-3">📊 Análisis de Actividad</h4>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center bg-white rounded-lg p-3 border border-blue-100 shadow-sm">
                            <div className="text-lg font-bold text-blue-600 mb-1">
                              {analysis ? daysWithActivity : 'N/A'}
                            </div>
                            <div className="text-xs text-blue-700 font-medium">Días con actividad</div>
                          </div>
                          <div className="text-center bg-white rounded-lg p-3 border border-blue-100 shadow-sm">
                            <div className={`text-lg font-bold mb-1 ${
                              isInactive ? 'text-orange-600' : 'text-blue-600'
                            }`}>
                              {analysis ? daysWithoutActivity : 'N/A'}
                            </div>
                            <div className="text-xs text-blue-700 font-medium">Días sin actividad</div>
                          </div>
                        </div>
                        
                        {analysis && lastActivityDate && (
                          <div className="text-center bg-white rounded-lg p-3 border border-blue-100 shadow-sm">
                            <div className="text-xs text-blue-600 font-medium mb-1">Última actividad</div>
                            <div className="text-sm font-semibold text-blue-900">
                              {lastActivityDate.toLocaleDateString('es-ES')}
                            </div>
                          </div>
                        )}
                        
                        {!analysis && (
                          <div className="text-center bg-white rounded-lg p-3 border border-blue-100 shadow-sm">
                            <div className="text-xs text-blue-600 font-medium mb-1">Estado</div>
                            <div className="text-sm font-semibold text-blue-900">Sin datos de actividad</div>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center">
                        <div>
                          <div className="text-base sm:text-lg font-bold text-slate-900">{horasTotales.toFixed(2)}h</div>
                          <div className="text-xs text-slate-500">Total</div>
                        </div>
                        <div>
                          <div className="text-base sm:text-lg font-bold text-cyan-600">{horasConsumidas.toFixed(2)}h</div>
                          <div className="text-xs text-slate-500">Consumidas</div>
                        </div>
                        <div>
                          <div
                            className={`text-base sm:text-lg font-bold ${
                              horasDisponibles <= 5
                                ? "text-red-600"
                                : horasDisponibles <= 15
                                  ? "text-yellow-600"
                                  : "text-green-600"
                            }`}
                          >
                            {horasDisponibles.toFixed(2)}h
                          </div>
                          <div className="text-xs text-slate-500">Disponibles</div>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1 bg-transparent text-xs sm:text-sm cursor-pointer"
                          onClick={() => handleViewTasks(project)}
                        >
                          <Eye className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                          Ver Tareas
                        </Button>
                        <Link href={`/analisis?project=${project.id}`} className="flex-1">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full bg-transparent text-xs sm:text-sm cursor-pointer"
                          >
                            <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                            Análisis
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
    </ProtectedRoute>
  )
}

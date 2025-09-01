"use client"

import ProtectedRoute from "@/components/protected-route"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Clock, Plus, Search, Edit, Trash2, ArrowLeft, Building2, Calendar, User, RefreshCw, ChevronDown, ChevronRight } from "lucide-react"
import Link from "next/link"
import { TareaForm } from "@/components/tarea-form"
import { useOdooData } from "@/hooks/use-odoo-data"
import { Skeleton } from "@/components/ui/skeleton"
import { useSearchParams } from "next/navigation"

// Interfaces para las tareas agrupadas
interface TimeEntry {
  id: number;
  name: string;
  unit_amount: number;
  user_id: [number, string];
  date: string;
}

interface ConsolidatedTask {
  id: number;
  name: string;
  project_id: [number, string];
  task_id: [number, string];
  unit_amount: number;
  user_id: [number, string];
  date: string;
  timeEntries: TimeEntry[];
  totalHours: number;
}

export default function TareasPage() {
  const searchParams = useSearchParams();
  const projectId = searchParams.get('project');
  
  const { 
    projects, 
    tasks, 
    selectedProject, 
    loading, 
    error, 
    loadProjects, 
    loadTasksByProject,
    selectProject 
  } = useOdooData();

  const [searchTerm, setSearchTerm] = useState("")
  const [filterProject, setFilterProject] = useState(projectId || "todos")
  const [showForm, setShowForm] = useState(false)
  const [editingTarea, setEditingTarea] = useState(null)
  const [expandedTasks, setExpandedTasks] = useState<Set<number>>(new Set())
  
  // Estados de paginación
  const [currentPage, setCurrentPage] = useState(1)
  const [tasksPerPage] = useState(10)

  // Cargar tareas del proyecto si se especifica en la URL
  useEffect(() => {
    if (projectId && projects.length > 0) {
      const project = projects.find(p => p.id.toString() === projectId);
      if (project) {
        selectProject(project);
        setFilterProject(projectId);
      }
    }
  }, [projectId, projects, selectProject]);

  // Filtrar tareas basado en búsqueda y proyecto
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.task_id[1].toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.user_id[1].toLowerCase().includes(searchTerm.toLowerCase())

    const matchesProject = filterProject === "todos" || task.project_id[0].toString() === filterProject

    return matchesSearch && matchesProject
  })

  const totalHoras = filteredTasks.reduce((sum, task) => sum + task.unit_amount, 0)
  const uniqueProjects = [...new Set(tasks.map(task => task.project_id[0].toString()))]
  
  // Agrupar tareas por task_id para consolidar partes de horas
  const groupedTasks = filteredTasks.reduce<Record<number, ConsolidatedTask>>((acc, task) => {
    const taskKey = task.task_id[0]; // Usar el ID numérico de la tarea
    if (!acc[taskKey]) {
      acc[taskKey] = {
        ...task,
        timeEntries: [],
        totalHours: 0
      };
    }
    
    // Agregar este parte de horas a la tarea
    acc[taskKey].timeEntries.push({
      id: task.id,
      name: task.name,
      unit_amount: task.unit_amount,
      user_id: task.user_id,
      date: task.date
    });
    
    // Sumar las horas totales
    acc[taskKey].totalHours += task.unit_amount;
    
    return acc;
  }, {});

  // Convertir a array y ordenar por fecha más reciente
  const consolidatedTasks = Object.values(groupedTasks).map(task => ({
    ...task,
    timeEntries: task.timeEntries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }));

  // Lógica de paginación
  const totalPages = Math.ceil(consolidatedTasks.length / tasksPerPage)
  const startIndex = (currentPage - 1) * tasksPerPage
  const endIndex = startIndex + tasksPerPage
  const currentTasks = consolidatedTasks.slice(startIndex, endIndex)
  
  // Resetear a la primera página cuando cambien los filtros
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, filterProject])

  const handleAddTarea = (tareaData) => {
    // Implementar lógica para agregar tarea
    console.log('Nueva tarea:', tareaData)
    setShowForm(false)
  }

  const handleEditTarea = (tareaData) => {
    // Implementar lógica para editar tarea
    console.log('Editar tarea:', tareaData)
    setEditingTarea(null)
    setShowForm(false)
  }

  const handleDeleteTarea = (id) => {
    if (confirm("¿Estás seguro de que quieres eliminar esta tarea?")) {
      // Implementar lógica para eliminar tarea
      console.log('Eliminar tarea:', id)
    }
  }

  const openEditForm = (tarea) => {
    setEditingTarea(tarea)
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingTarea(null)
  }

  const handleProjectChange = (projectId) => {
    setFilterProject(projectId)
    if (projectId !== "todos") {
      const project = projects.find(p => p.id.toString() === projectId)
      if (project) {
        selectProject(project)
      }
    }
  }
  
  // Funciones de paginación
  const goToPage = (page: number) => {
    setCurrentPage(page)
  }
  
  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
    }
  }
  
  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }

  const toggleTaskExpansion = (taskId: number) => {
    const newExpanded = new Set(expandedTasks);
    if (newExpanded.has(taskId)) {
      newExpanded.delete(taskId);
    } else {
      newExpanded.add(taskId);
    }
    setExpandedTasks(newExpanded);
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-16 h-16 text-red-500 mx-auto mb-4" />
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

  if (showForm) {
    return (
      <TareaForm
        tarea={editingTarea}
        bolsas={projects.map(p => ({ id: p.id, nombre: p.name, empresa: p.name, horasDisponibles: 100 }))}
        onSave={editingTarea ? handleEditTarea : handleAddTarea}
        onCancel={closeForm}
      />
    )
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="outline" size="sm" className="shrink-0 bg-transparent cursor-pointer">
                <ArrowLeft className="w-4 h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Volver al Dashboard</span>
                <span className="sm:hidden">Volver</span>
              </Button>
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-sans">Gestión de Tareas</h1>
              <p className="text-sm sm:text-base text-slate-600">
                {selectedProject ? `Tareas del proyecto: ${selectedProject.name}` : 'Registra y administra las tareas realizadas para cada bolsa de horas'}
              </p>
            </div>

          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Total Tareas</CardTitle>
              <Clock className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-xl sm:text-2xl font-bold text-slate-900">{consolidatedTasks.length}</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Horas Registradas</CardTitle>
              <Clock className="h-4 w-4 text-cyan-500" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-xl sm:text-2xl font-bold text-cyan-600">{totalHoras.toFixed(2)}h</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Promedio por Tarea</CardTitle>
              <Clock className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-xl sm:text-2xl font-bold text-green-600">
                  {consolidatedTasks.length > 0 ? (totalHoras / consolidatedTasks.length).toFixed(2) : 0}h
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-slate-600">Proyectos Activos</CardTitle>
              <Building2 className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-xl sm:text-2xl font-bold text-slate-900">{projects.length}</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1 w-full">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Buscar tareas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
              <Select value={filterProject} onValueChange={handleProjectChange}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos los proyectos</SelectItem>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id.toString()}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {loading && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Cargando...
            </div>
          )}
        </div>

        {/* Tasks List */}
        <div className="space-y-4">
          {loading ? (
            // Skeleton loading states
            [...Array(5)].map((_, i) => (
              <Card key={i} className="p-6">
                <div className="space-y-4">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <div className="flex gap-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-28" />
                  </div>
                  <div className="flex gap-2">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                </div>
              </Card>
            ))
          ) : (
            currentTasks.map((task) => {
              const isExpanded = expandedTasks.has(task.id);
              
              return (
                <Card key={task.id} className="hover:shadow-md transition-all duration-200">
                  <CardContent className="p-4 sm:p-6">
                    <div className="space-y-4">
                      {/* Task Header */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex-1 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => toggleTaskExpansion(task.id)}
                                  className="p-1 h-auto"
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="w-4 h-4" />
                                  ) : (
                                    <ChevronRight className="w-4 h-4" />
                                  )}
                                </Button>
                                <h3 className="text-lg font-semibold text-slate-900 font-sans">
                                  {task.task_id[1]}
                                </h3>
                              </div>
                              <p className="text-slate-600 mt-1 line-clamp-2">{task.name}</p>
                            </div>
                            <div className="flex items-center gap-3 sm:ml-4">
                              <div className="text-center sm:text-right">
                                <div className="text-xl sm:text-2xl font-bold text-blue-600">
                                  {task.totalHours.toFixed(2)}h
                                </div>
                                <div className="text-xs text-slate-500">Total</div>
                                {task.timeEntries.length > 1 && (
                                  <div className="text-xs text-slate-400">
                                    {task.timeEntries.length} partes
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm text-slate-600">
                            <div className="flex items-center gap-2">
                              <Building2 className="w-4 h-4" />
                              <span className="truncate">{task.project_id[1]}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4" />
                              <span>{task.user_id[1]}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              <span>{new Date(task.date).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Expanded Task Details */}
                      {isExpanded && (
                        <div className="border-t pt-4 space-y-4">
                          <div className="bg-slate-50 rounded-lg p-4">
                            <h4 className="font-semibold text-slate-900 mb-3">Detalles de la Tarea</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm text-slate-600 mb-1">Descripción:</p>
                                <p className="text-slate-900">{task.name}</p>
                              </div>
                              <div>
                                <p className="text-sm text-slate-600 mb-1">Horas totales:</p>
                                <p className="text-slate-900 font-semibold">{task.totalHours.toFixed(2)} horas</p>
                                {task.timeEntries.length > 1 && (
                                  <p className="text-xs text-slate-500">
                                    Consolidado de {task.timeEntries.length} partes
                                  </p>
                                )}
                              </div>
                              <div>
                                <p className="text-sm text-slate-600 mb-1">Responsable:</p>
                                <p className="text-slate-900">{task.user_id[1]}</p>
                              </div>
                              <div>
                                <p className="text-sm text-slate-600 mb-1">Fecha:</p>
                                <p className="text-slate-900">{new Date(task.date).toLocaleDateString('es-ES', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })}</p>
                              </div>
                            </div>
                          </div>
                          
                          {/* Time Entries Section */}
                          <div className="bg-blue-50 rounded-lg p-4">
                            <h4 className="font-semibold text-blue-900 mb-3">
                              Partes de Horas ({task.timeEntries.length})
                            </h4>
                            <div className="space-y-3">
                              {task.timeEntries.map((entry, index) => (
                                <div key={entry.id} className="bg-white rounded-lg p-3 border border-blue-200">
                                  <div className="flex justify-between items-center">
                                    <div>
                                      <p className="font-medium text-slate-900">{entry.user_id[1]}</p>
                                      <p className="text-sm text-slate-600">
                                      {new Date(entry.date).toLocaleDateString('es-ES', {
                                        day: '2-digit',
                                        month: '2-digit',
                                        year: 'numeric'
                                      })}
                                    </p>
                                    </div>
                                    <div className="text-right">
                                      <p className="text-lg font-bold text-blue-600">{entry.unit_amount.toFixed(2)}h</p>
                                      <p className="text-xs text-slate-500">Parte {index + 1}</p>
                                    </div>
                                  </div>
                                  <p className="text-sm text-slate-700 mt-2">{entry.name}</p>
                                </div>
                              ))}
                            </div>
                            {task.timeEntries.length > 1 && (
                              <div className="mt-4 pt-3 border-t border-blue-200">
                                <div className="flex justify-between items-center">
                                  <span className="font-medium text-blue-900">Total Consolidado:</span>
                                  <span className="text-xl font-bold text-blue-900">{task.totalHours.toFixed(2)}h</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-2 border-t">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => toggleTaskExpansion(task.id)}
                          className="w-full"
                        >
                          {isExpanded ? 'Ocultar' : 'Ver'} Detalles
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>

        {/* Paginación */}
        {!loading && consolidatedTasks.length > 0 && totalPages > 1 && (
          <div className="flex items-center justify-between">
            <div className="text-sm text-slate-600">
              Mostrando {startIndex + 1} a {Math.min(endIndex, consolidatedTasks.length)} de {consolidatedTasks.length} tareas
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={goToPreviousPage}
                disabled={currentPage === 1}
                className="px-3"
              >
                Anterior
              </Button>
              
              {/* Números de página */}
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                  // Mostrar solo algunas páginas para evitar demasiados botones
                  if (
                    page === 1 ||
                    page === totalPages ||
                    (page >= currentPage - 1 && page <= currentPage + 1)
                  ) {
                    return (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => goToPage(page)}
                        className="w-8 h-8 p-0"
                      >
                        {page}
                      </Button>
                    )
                  } else if (
                    page === currentPage - 2 ||
                    page === currentPage + 2
                  ) {
                    return <span key={page} className="px-2 text-slate-400">...</span>
                  }
                  return null
                })}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={goToNextPage}
                disabled={currentPage === totalPages}
                className="px-3"
              >
                Siguiente
              </Button>
            </div>
          </div>
        )}

        {!loading && consolidatedTasks.length === 0 && (
          <div className="text-center py-12">
            <Clock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No se encontraron tareas</h3>
            <p className="text-slate-500 mb-4">
              {searchTerm || filterProject !== "todos"
                ? "Intenta con otros filtros de búsqueda"
                : filterProject === "todos" 
                  ? "Selecciona un proyecto para ver sus tareas"
                  : "No hay tareas registradas para este proyecto"}
            </p>
          </div>
        )}
      </div>
    </div>
    </ProtectedRoute>
  )
}

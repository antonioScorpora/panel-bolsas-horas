import { useState, useEffect, useCallback } from 'react';
import { odooApi, OdooProject, OdooTask } from '@/lib/api';

export function useOdooData() {
  const [projects, setProjects] = useState<OdooProject[]>([]);
  const [tasks, setTasks] = useState<OdooTask[]>([]);
  const [allTasks, setAllTasks] = useState<OdooTask[]>([]);
  const [selectedProject, setSelectedProject] = useState<OdooProject | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar proyectos
  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const projectsData = await odooApi.getProjects();
      setProjects(projectsData);
      
      // Cargar todas las tareas de todos los proyectos
      if (projectsData.length > 0) {
        const projectIds = projectsData.map(p => p.id);
        console.log('Cargando tareas para proyectos:', projectIds);
        const allTasksData = await odooApi.getAllTasks(projectIds);
        console.log('Tareas cargadas:', allTasksData.length);
        setAllTasks(allTasksData);
      }
    } catch (err) {
      setError('Error al cargar los proyectos');
      console.error('Error loading projects:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Cargar tareas de un proyecto
  const loadTasksByProject = useCallback(async (projectId: number) => {
    try {
      setLoading(true);
      setError(null);
      const tasksData = await odooApi.getTasksByProject(projectId);
      setTasks(tasksData);
    } catch (err) {
      setError('Error al cargar las tareas del proyecto');
      console.error('Error loading tasks:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Seleccionar proyecto y cargar sus tareas
  const selectProject = useCallback(async (project: OdooProject) => {
    setSelectedProject(project);
    await loadTasksByProject(project.id);
  }, [loadTasksByProject]);

  // Análisis de consumo por proyecto
  const getProjectAnalysis = useCallback((projectId: number) => {
    const projectTasks = allTasks.filter(task => task.project_id[0] === projectId);
    console.log(`Análisis para proyecto ${projectId}:`, projectTasks.length, 'tareas');
    
    if (projectTasks.length === 0) return null;
    
    // Agrupar por fecha
    const tasksByDate = projectTasks.reduce((acc, task) => {
      const date = task.date;
      if (!acc[date]) {
        acc[date] = {
          date,
          hours: 0,
          users: new Set<string>(),
          tasks: []
        };
      }
      acc[date].hours += task.unit_amount;
      acc[date].users.add(task.user_id[1]);
      acc[date].tasks.push(task);
      return acc;
    }, {} as Record<string, any>);
    
    // Calcular días sin consumo
    const today = new Date();
    const lastActivityDate = new Date(Math.max(...Object.keys(tasksByDate).map(d => new Date(d).getTime())));
    const daysWithoutActivity = Math.floor((today.getTime() - lastActivityDate.getTime()) / (1000 * 60 * 60 * 24));
    
    return {
      totalHours: projectTasks.reduce((sum, task) => sum + task.unit_amount, 0),
      daysWithActivity: Object.keys(tasksByDate).length,
      lastActivityDate,
      daysWithoutActivity,
      isInactive: daysWithoutActivity > 7,
      dailyBreakdown: Object.values(tasksByDate).map(day => ({
        date: day.date,
        hours: day.hours,
        users: Array.from(day.users),
        taskCount: day.tasks.length
      }))
    };
  }, [allTasks]);

  // Cargar proyectos al montar el componente
  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  return {
    projects,
    tasks,
    allTasks,
    selectedProject,
    loading,
    error,
    loadProjects,
    loadTasksByProject,
    selectProject,
    setSelectedProject,
    getProjectAnalysis,
  };
}

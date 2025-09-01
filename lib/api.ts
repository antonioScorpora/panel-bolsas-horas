

const API_BASE_URL = '/api/odoo';

export interface OdooProject {
  id: number;
  name: string;
  allocated_hours: number;
  remaining_hours: number;
  active: boolean;
}

export interface OdooTask {
  id: number;
  name: string;
  project_id: [number, string];
  task_id: [number, string];
  unit_amount: number;
  user_id: [number, string];
  date: string;
}

export interface OdooResponse<T> {
  jsonrpc: string;
  id: null;
  result: {
    length: number;
    records: T[];
  };
}

class OdooApiService {
  private async makeRequest<T>(body: any, needsAuth: boolean = false): Promise<T> {
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: needsAuth ? 'authenticate' : 'api',
          data: body,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Si hay error de sesión expirada, reintentar con autenticación
      if (data.error && data.error.message === 'Session expired') {
        console.log('Sesión expirada, reautenticando...');
        return this.makeRequest(body, true);
      }

      return data as T;
    } catch (error) {
      console.error('Error making Odoo API request:', error);
      throw error;
    }
  }

  async getProjects(): Promise<OdooProject[]> {
    const body = {
      jsonrpc: "2.0",
      method: "call",
      params: {
        model: "project.project",
        fields: ["id", "name", "allocated_hours", "remaining_hours", "active"],
        domain: [
          "|",
          ["name", "ilike", "bolsa"],
          ["name", "ilike", "B.H."]
        ],
        limit: 20
      }
    };

    const response = await this.makeRequest<OdooResponse<OdooProject>>(body, true);
    return response.result.records;
  }

  async getTasksByProject(projectId: number): Promise<OdooTask[]> {
    const body = {
      jsonrpc: "2.0",
      method: "call",
      params: {
        model: "account.analytic.line",
        fields: ["id", "name", "project_id", "task_id", "unit_amount", "user_id", "date"],
        domain: [["project_id", "=", projectId]],
        limit: 20
      }
    };

    const response = await this.makeRequest<OdooResponse<OdooTask>>(body, true);
    return response.result.records;
  }

  async getAllTasks(projectIds: number[]): Promise<OdooTask[]> {
    const body = {
      jsonrpc: "2.0",
      method: "call",
      params: {
        model: "account.analytic.line",
        fields: ["id", "name", "project_id", "task_id", "unit_amount", "user_id", "date"],
        domain: [
          ["project_id", "in", projectIds],
        ],
        limit: 1000
      }
    };

    const response = await this.makeRequest<OdooResponse<OdooTask>>(body, true);
    return response.result.records;
  }
}

export const odooApi = new OdooApiService();

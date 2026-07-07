import apiClient from './client';

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  category?: string;
  deadline?: string;
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED';
  parentTaskId?: string;
  subtasks?: Task[];
  isRecurring: boolean;
  recurrenceRule?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority: string;
  category?: string;
  deadline?: string;
  status: string;
  parentTaskId?: string;
  isRecurring: boolean;
  recurrenceRule?: string;
}

export interface UpdateTaskInput {
  title: string;
  description?: string;
  priority: string;
  category?: string;
  deadline?: string;
  status: string;
  parentTaskId?: string;
  isRecurring: boolean;
  recurrenceRule?: string;
}

export const taskApi = {
  getTasks: async (filters?: { status?: string; priority?: string; category?: string }) => {
    const response = await apiClient.get<Task[]>('/tasks', { params: filters });
    return response.data;
  },
  getTaskById: async (id: string) => {
    const response = await apiClient.get<Task>(`/tasks/${id}`);
    return response.data;
  },
  createTask: async (input: CreateTaskInput) => {
    const response = await apiClient.post<Task>('/tasks', input);
    return response.data;
  },
  updateTask: async (id: string, input: UpdateTaskInput) => {
    const response = await apiClient.put<Task>(`/tasks/${id}`, input);
    return response.data;
  },
  deleteTask: async (id: string) => {
    await apiClient.delete(`/tasks/${id}`);
  },
};

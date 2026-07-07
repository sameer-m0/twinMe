import apiClient from './client';

export interface GoalMilestone {
  id: string;
  goalId: string;
  title: string;
  description?: string;
  isCompleted: boolean;
  completedAt?: string;
  targetDate?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  targetDate?: string;
  status: 'IN_PROGRESS' | 'ACHIEVED' | 'ABANDONED';
  predictionCompletionDate?: string;
  milestones?: GoalMilestone[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateMilestoneInput {
  title: string;
  description?: string;
  targetDate?: string;
}

export interface CreateGoalInput {
  title: string;
  description?: string;
  targetDate?: string;
  status?: string;
  milestones?: CreateMilestoneInput[];
}

export interface UpdateGoalInput {
  title: string;
  description?: string;
  targetDate?: string;
  status: string;
  milestones?: CreateMilestoneInput[];
}

export const goalApi = {
  getGoals: async () => {
    const response = await apiClient.get<Goal[]>('/goals');
    return response.data;
  },
  getGoalById: async (id: string) => {
    const response = await apiClient.get<Goal>(`/goals/${id}`);
    return response.data;
  },
  createGoal: async (input: CreateGoalInput) => {
    const response = await apiClient.post<Goal>('/goals', input);
    return response.data;
  },
  updateGoal: async (id: string, input: UpdateGoalInput) => {
    const response = await apiClient.put<Goal>(`/goals/${id}`, input);
    return response.data;
  },
  deleteGoal: async (id: string) => {
    await apiClient.delete(`/goals/${id}`);
  },
  toggleMilestone: async (milestoneId: string) => {
    const response = await apiClient.patch<GoalMilestone>(`/goals/milestones/${milestoneId}`);
    return response.data;
  },
};

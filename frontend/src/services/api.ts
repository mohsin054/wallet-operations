import { apiClient } from './api-client';
import type {
  ApiResponse,
  CreateUserPayload,
  CreateWalletPayload,
  DailySummary,
  DashboardSummary,
  Transaction,
  UpdateUserPayload,
  User,
  Wallet,
  WalletTransactionPayload,
} from '@/types';

export const usersApi = {
  getAll: () => apiClient.get<ApiResponse<User[]>>('/users'),
  getById: (id: number) => apiClient.get<ApiResponse<User>>(`/users/${id}`),
  create: (payload: CreateUserPayload) =>
    apiClient.post<ApiResponse<User>>('/users', payload),
  update: (id: number, payload: UpdateUserPayload) =>
    apiClient.patch<ApiResponse<User>>(`/users/${id}`, payload),
};

export const walletsApi = {
  getAll: () => apiClient.get<ApiResponse<Wallet[]>>('/wallets'),
  getById: (id: number) => apiClient.get<ApiResponse<Wallet>>(`/wallets/${id}`),
  create: (payload: CreateWalletPayload) =>
    apiClient.post<ApiResponse<Wallet>>('/wallets', payload),
};

export const transactionsApi = {
  getByWalletId: (walletId: number) =>
    apiClient.get<ApiResponse<Transaction[]>>(`/wallets/${walletId}/transactions`),
  credit: (walletId: number, payload: WalletTransactionPayload) =>
    apiClient.post<ApiResponse<Transaction>>(`/wallets/${walletId}/credit`, payload),
  debit: (walletId: number, payload: WalletTransactionPayload) =>
    apiClient.post<ApiResponse<Transaction>>(`/wallets/${walletId}/debit`, payload),
};

export const reportsApi = {
  getDailySummary: (date?: string) =>
    apiClient.get<ApiResponse<DailySummary>>('/reports/daily-summary', {
      params: date ? { date } : undefined,
    }),
};

export const dashboardApi = {
  getSummary: () => apiClient.get<ApiResponse<DashboardSummary>>('/dashboard/summary'),
};

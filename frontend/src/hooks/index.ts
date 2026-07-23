import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  dashboardApi,
  reportsApi,
  transactionsApi,
  usersApi,
  walletsApi,
} from '@/services';
import type {
  CreateUserPayload,
  CreateWalletPayload,
  Transaction,
  UpdateUserPayload,
  WalletTransactionPayload,
} from '@/types';

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: async () => {
      const { data } = await dashboardApi.getSummary();
      return data.data;
    },
  });
}

export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const { data } = await usersApi.getAll();
      return data.data;
    },
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateUserPayload) => {
      const { data } = await usersApi.create(payload);
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateUserPayload;
    }) => {
      const { data } = await usersApi.update(id, payload);
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

export function useWallets() {
  return useQuery({
    queryKey: ['wallets'],
    queryFn: async () => {
      const { data } = await walletsApi.getAll();
      return data.data;
    },
  });
}

export function useWallet(id: number) {
  return useQuery({
    queryKey: ['wallets', id],
    queryFn: async () => {
      const { data } = await walletsApi.getById(id);
      return data.data;
    },
    enabled: Number.isFinite(id) && id > 0,
  });
}

export function useCreateWallet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateWalletPayload) => {
      const { data } = await walletsApi.create(payload);
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['wallets'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useWalletTransactions(walletId: number) {
  return useQuery({
    queryKey: ['wallets', walletId, 'transactions'],
    queryFn: async () => {
      const { data } = await transactionsApi.getByWalletId(walletId);
      return data.data;
    },
    enabled: Number.isFinite(walletId) && walletId > 0,
    staleTime: 0,
  });
}

export function useCreditWallet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      walletId,
      payload,
    }: {
      walletId: number;
      payload: WalletTransactionPayload;
    }) => {
      const { data } = await transactionsApi.credit(walletId, payload);
      return data;
    },
    onSuccess: async (response, variables) => {
      const { walletId } = variables;

      queryClient.setQueryData(
        ['wallets', walletId, 'transactions'],
        (current: Transaction[] | undefined) => {
          if (!current) {
            return [response.data];
          }

          if (current.some((txn) => txn.id === response.data.id)) {
            return current;
          }

          return [response.data, ...current];
        },
      );

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['wallets'] }),
        queryClient.refetchQueries({
          queryKey: ['wallets', walletId],
          exact: true,
        }),
        queryClient.refetchQueries({
          queryKey: ['wallets', walletId, 'transactions'],
          exact: true,
        }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
      ]);
    },
  });
}

export function useDebitWallet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      walletId,
      payload,
    }: {
      walletId: number;
      payload: WalletTransactionPayload;
    }) => {
      const { data } = await transactionsApi.debit(walletId, payload);
      return data;
    },
    onSuccess: async (response, variables) => {
      const { walletId } = variables;

      queryClient.setQueryData(
        ['wallets', walletId, 'transactions'],
        (current: Transaction[] | undefined) => {
          if (!current) {
            return [response.data];
          }

          if (current.some((txn) => txn.id === response.data.id)) {
            return current;
          }

          return [response.data, ...current];
        },
      );

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['wallets'] }),
        queryClient.refetchQueries({
          queryKey: ['wallets', walletId],
          exact: true,
        }),
        queryClient.refetchQueries({
          queryKey: ['wallets', walletId, 'transactions'],
          exact: true,
        }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
      ]);
    },
  });
}

export function useDailySummary(date?: string) {
  return useQuery({
    queryKey: ['reports', 'daily-summary', date ?? 'today'],
    queryFn: async () => {
      const { data } = await reportsApi.getDailySummary(date);
      return data.data;
    },
  });
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export type UserStatus = 'ACTIVE' | 'INACTIVE';
export type WalletStatus = 'ACTIVE' | 'BLOCKED';
export type Currency = 'PKR';
export type TransactionType = 'CREDIT' | 'DEBIT';

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserPayload {
  fullName: string;
  email: string;
  phone: string;
  status?: UserStatus;
}

export interface UpdateUserPayload {
  fullName?: string;
  email?: string;
  phone?: string;
  status?: UserStatus;
}

export interface Wallet {
  id: number;
  userId: number;
  currency: Currency;
  balance: string;
  status: WalletStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWalletPayload {
  userId: number;
  currency?: Currency;
  status?: WalletStatus;
}

export interface Transaction {
  id: number;
  walletId: number;
  type: TransactionType;
  amount: string;
  balanceBefore: string;
  balanceAfter: string;
  referenceId: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WalletTransactionPayload {
  amount: number;
  referenceId: string;
  description?: string;
}

export interface DailySummary {
  date: string;
  totalCredits: string;
  totalDebits: string;
  transactionCount: number;
  activeWallets: number;
  inactiveWallets: number;
}

export interface DashboardSummary {
  totalWallets: number;
  totalBalance: string;
  totalCredits: string;
  totalDebits: string;
  transactionCount: number;
}

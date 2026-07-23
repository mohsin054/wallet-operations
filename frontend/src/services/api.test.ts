import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getMock, postMock, patchMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
  patchMock: vi.fn(),
}));

vi.mock('./api-client', () => ({
  apiClient: {
    get: getMock,
    post: postMock,
    patch: patchMock,
  },
}));

import {
  dashboardApi,
  reportsApi,
  transactionsApi,
  usersApi,
  walletsApi,
} from './api';

describe('API services', () => {
  beforeEach(() => {
    getMock.mockReset();
    postMock.mockReset();
    patchMock.mockReset();
  });

  it('usersApi calls expected endpoints', async () => {
    getMock.mockResolvedValue({ data: { success: true, data: [] } });
    postMock.mockResolvedValue({ data: { success: true, data: {} } });
    patchMock.mockResolvedValue({ data: { success: true, data: {} } });

    await usersApi.getAll();
    await usersApi.getById(1);
    await usersApi.create({
      fullName: 'Test User',
      email: 'test@example.com',
      phone: '03001234567',
    });
    await usersApi.update(1, { status: 'INACTIVE' });

    expect(getMock).toHaveBeenCalledWith('/users');
    expect(getMock).toHaveBeenCalledWith('/users/1');
    expect(postMock).toHaveBeenCalledWith('/users', {
      fullName: 'Test User',
      email: 'test@example.com',
      phone: '03001234567',
    });
    expect(patchMock).toHaveBeenCalledWith('/users/1', { status: 'INACTIVE' });
  });

  it('walletsApi and transactionsApi use wallet routes', async () => {
    getMock.mockResolvedValue({ data: { success: true, data: [] } });
    postMock.mockResolvedValue({ data: { success: true, data: {} } });

    await walletsApi.getAll();
    await walletsApi.create({ userId: 2, currency: 'PKR' });
    await transactionsApi.credit(3, {
      amount: 100,
      referenceId: 'ref-001',
    });
    await transactionsApi.debit(3, {
      amount: 50,
      referenceId: 'ref-002',
    });
    await transactionsApi.getByWalletId(3);

    expect(getMock).toHaveBeenCalledWith('/wallets');
    expect(postMock).toHaveBeenCalledWith('/wallets', {
      userId: 2,
      currency: 'PKR',
    });
    expect(postMock).toHaveBeenCalledWith('/wallets/3/credit', {
      amount: 100,
      referenceId: 'ref-001',
    });
    expect(postMock).toHaveBeenCalledWith('/wallets/3/debit', {
      amount: 50,
      referenceId: 'ref-002',
    });
    expect(getMock).toHaveBeenCalledWith('/wallets/3/transactions');
  });

  it('reportsApi and dashboardApi call summary endpoints', async () => {
    getMock.mockResolvedValue({ data: { success: true, data: {} } });

    await reportsApi.getDailySummary('2026-07-23');
    await reportsApi.getDailySummary();
    await dashboardApi.getSummary();

    expect(getMock).toHaveBeenCalledWith('/reports/daily-summary', {
      params: { date: '2026-07-23' },
    });
    expect(getMock).toHaveBeenCalledWith('/reports/daily-summary', {
      params: undefined,
    });
    expect(getMock).toHaveBeenCalledWith('/dashboard/summary');
  });
});

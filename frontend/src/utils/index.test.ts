import { describe, expect, it, vi } from 'vitest';
import axios from 'axios';
import {
  formatDate,
  formatMoney,
  getErrorMessage,
  todayDateInput,
} from './index';

describe('formatMoney', () => {
  it('formats numeric amounts with currency', () => {
    expect(formatMoney(1100)).toBe('PKR 1100.00');
    expect(formatMoney('200.5', 'PKR')).toBe('PKR 200.50');
  });
});

describe('formatDate', () => {
  it('returns a locale date-time string', () => {
    const value = formatDate('2026-07-23T10:00:00.000Z');
    expect(value).toContain('2026');
    expect(typeof value).toBe('string');
  });
});

describe('todayDateInput', () => {
  it('returns YYYY-MM-DD for the current local date', () => {
    expect(todayDateInput()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('getErrorMessage', () => {
  it('reads string message from axios response data', () => {
    const error = {
      isAxiosError: true,
      message: 'Request failed',
      response: { data: { message: 'Insufficient balance' } },
    };

    vi.spyOn(axios, 'isAxiosError').mockReturnValue(true);
    expect(getErrorMessage(error)).toBe('Insufficient balance');
  });

  it('joins validation message arrays', () => {
    const error = {
      isAxiosError: true,
      message: 'Request failed',
      response: { data: { message: ['amount must be positive', 'referenceId is required'] } },
    };

    vi.spyOn(axios, 'isAxiosError').mockReturnValue(true);
    expect(getErrorMessage(error)).toBe(
      'amount must be positive, referenceId is required',
    );
  });

  it('falls back to Error.message for non-axios errors', () => {
    vi.spyOn(axios, 'isAxiosError').mockReturnValue(false);
    expect(getErrorMessage(new Error('Network down'))).toBe('Network down');
  });

  it('returns a default message for unknown values', () => {
    vi.spyOn(axios, 'isAxiosError').mockReturnValue(false);
    expect(getErrorMessage(null)).toBe('Something went wrong');
  });
});

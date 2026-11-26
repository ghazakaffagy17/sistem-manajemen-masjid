import { beforeEach, describe, expect, it, vi } from 'vitest';
import { financesApi, financeService, mapFinance } from '@/lib/api/finances-api';
import type { CreateFinancePayload } from '@/lib/types/finances';

const getMock = vi.fn();
const postMock = vi.fn();
const deleteMock = vi.fn();

vi.mock('@/services/api/axiosClient', () => ({
  axiosClient: {
    get: (...args: unknown[]) => getMock(...args),
    post: (...args: unknown[]) => postMock(...args),
    delete: (...args: unknown[]) => deleteMock(...args),
  },
}));

describe('financesApi & mapFinance', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exports financeService alias pointing to financesApi', () => {
    expect(financeService).toBe(financesApi);
  });

  it('normalizes finance record types including Indonesian "pengeluaran"', () => {
    const expense = mapFinance({
      id: 'fin-1',
      mosque_id: 'm-1',
      type: 'Pengeluaran',
      category: 'Operasional Listrik/Air',
      amount: '450000',
      date: '2026-11-24',
      description: 'Bayar tagihan PLN',
      recorded_by: 'Bendahara 1',
      receipt_number: 'OUT-001',
    });

    expect(expense).toEqual({
      id: 'fin-1',
      mosque_id: 'm-1',
      type: 'expense',
      category: 'Operasional Listrik/Air',
      amount: 450000,
      date: '2026-11-24',
      description: 'Bayar tagihan PLN',
      recorded_by: 'Bendahara 1',
      receipt_number: 'OUT-001',
    });

    const fallback = mapFinance({});
    expect(fallback.type).toBe('income');
    expect(fallback.category).toBe('Infaq');
    expect(fallback.amount).toBe(0);
    expect(fallback.recorded_by).toBe('Bendahara');
  });

  it('fetches finance records and summary', async () => {
    getMock
      .mockResolvedValueOnce({
        data: {
          success: true,
          data: [
            {
              id: 'fin-1',
              mosque_id: 'm-1',
              type: 'income',
              category: 'Infaq Kotak Jumat',
              amount: 1500000,
              date: '2026-11-20',
              description: 'Infaq Jumat pekan ke-3',
              recorded_by: 'Bendahara',
              receipt_number: 'IN-001',
            },
          ],
        },
      })
      .mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            total_income: '1500000',
            total_expense: '450000',
            balance: '1050000',
          },
        },
      });

    const records = await financesApi.list('m-1');
    expect(getMock).toHaveBeenNthCalledWith(1, '/mosques/m-1/finances');
    expect(records).toHaveLength(1);
    expect(records[0]?.amount).toBe(1500000);

    const summary = await financesApi.getSummary('m-1');
    expect(getMock).toHaveBeenNthCalledWith(2, '/mosques/m-1/finances/summary');
    expect(summary).toEqual({
      total_income: 1500000,
      total_expense: 450000,
      balance: 1050000,
    });
  });

  it('creates and removes finance records', async () => {
    const payload: CreateFinancePayload = {
      type: 'income',
      category: 'Sedekah Subuh',
      amount: 250000,
      date: '2026-11-24',
      description: 'Sedekah jamaah subuh',
      recorded_by: 'Bendahara Masjid',
      receipt_number: 'IN-009',
    };

    postMock.mockResolvedValueOnce({
      data: {
        success: true,
        data: { id: 'fin-9', mosque_id: 'm-1', ...payload },
      },
    });

    const created = await financesApi.create('m-1', payload);
    expect(postMock).toHaveBeenCalledWith('/mosques/m-1/finances', {
      ...payload,
      mosque_id: 'm-1',
    });
    expect(created.id).toBe('fin-9');

    deleteMock.mockResolvedValueOnce({ data: { success: true } });
    await financesApi.remove('m-1', 'fin-9');
    expect(deleteMock).toHaveBeenCalledWith('/mosques/m-1/finances/fin-9');
  });
});

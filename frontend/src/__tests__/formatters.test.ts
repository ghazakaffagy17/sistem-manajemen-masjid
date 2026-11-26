import { describe, expect, it } from 'vitest';
import {
  formatCurrencyIDR,
  formatShortCurrencyIDR,
  parseActivityTimeRange,
  resolveActivityStatusByTime,
  toBool,
  toInputDateValue,
  toNumber,
} from '@/utils/formatters';
import { enrichSystemModule } from '@/utils/moduleCatalog';

describe('formatters & normalizers', () => {
  it('menormalisasi nilai boolean TINYINT(1) dan string dengan aman', () => {
    expect(toBool(1)).toBe(true);
    expect(toBool(0)).toBe(false);
    expect(toBool('1')).toBe(true);
    expect(toBool('true')).toBe(true);
    expect(toBool('0')).toBe(false);
    expect(toBool(null, true)).toBe(true);
  });

  it('menormalisasi angka DECIMAL string dari MySQL menjadi number', () => {
    expect(toNumber('39750000.00')).toBe(39750000);
    expect(toNumber(125000)).toBe(125000);
    expect(toNumber('bukan-angka', 0)).toBe(0);
  });

  it('memformat nominal mata uang IDR dengan benar', () => {
    const formatted = formatCurrencyIDR(1500000);
    expect(formatted).toContain('Rp');
    expect(formatted).toContain('1.500.000');

    expect(formatShortCurrencyIDR(27400000)).toBe('Rp 27.4 Jt');
    expect(formatShortCurrencyIDR(1200000000)).toBe('Rp 1.2 M');
  });

  it('mengkonversi tanggal ke format input YYYY-MM-DD sesuai tanggal lokal', () => {
    expect(toInputDateValue('2026-11-22')).toBe('2026-11-22');
    expect(toInputDateValue(new Date(2026, 10, 22))).toBe('2026-11-22');

    const utcIso = '2026-11-21T17:00:00.000Z';
    const d = new Date(utcIso);
    const expectedLocal = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    expect(toInputDateValue(utcIso)).toBe(expectedLocal);
  });

  it('mem-parsing rentang waktu kegiatan dan menentukan status otomatis berdasarkan jam', () => {
    const parsed = parseActivityTimeRange('23.30 - 23.45');
    expect(parsed.timeStart).toBe('23:30');
    expect(parsed.timeEnd).toBe('23:45');
    expect(parsed.timeLabel).toBe('23.30 - 23.45 WIB');
    expect(parsed.startMinutes).toBe(23 * 60 + 30);
    expect(parsed.endMinutes).toBe(23 * 60 + 45);

    expect(
      resolveActivityStatusByTime(
        '23.30 - 23.45',
        'terencana',
        null,
        null,
        new Date(2026, 10, 21, 22, 0),
        '2026-11-21',
      ),
    ).toBe('terencana');
    expect(
      resolveActivityStatusByTime(
        '23.30 - 23.45',
        'terencana',
        null,
        null,
        new Date(2026, 10, 21, 23, 35),
        '2026-11-21',
      ),
    ).toBe('berlangsung');
    expect(
      resolveActivityStatusByTime(
        '23.30 - 23.45',
        'terencana',
        null,
        null,
        new Date(2026, 10, 21, 23, 50),
        '2026-11-21',
      ),
    ).toBe('selesai');
    expect(
      resolveActivityStatusByTime(
        '23.46 - 23.50 WIB',
        'terencana',
        null,
        null,
        new Date(2026, 10, 22, 0, 7),
        '2026-11-21',
      ),
    ).toBe('selesai');
    expect(
      resolveActivityStatusByTime(
        '19:30 - 22:00 WIB',
        'terencana',
        null,
        null,
        new Date(2026, 10, 22, 0, 7),
        '2026-11-26',
      ),
    ).toBe('terencana');
    expect(
      resolveActivityStatusByTime(
        '23.30 - 23.45',
        'dibatalkan',
        null,
        null,
        new Date(2026, 10, 21, 23, 35),
        '2026-11-21',
      ),
    ).toBe('dibatalkan');
  });

  it('melengkapi metadata sub-fitur modul berdasarkan kode DB MySQL', () => {
    const mod = enrichSystemModule({
      id: 'mod_finance',
      code: 'FINANCE',
      name: 'Manajemen Keuangan & Kas',
      description: 'Pencatatan kas',
      category: 'Core Operasional',
      is_system_core: 1,
    });
    expect(mod.is_system_core).toBe(true);
    expect(mod.features_included.length).toBeGreaterThanOrEqual(3);
  });
});


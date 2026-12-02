import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildZakatWhatsAppHref,
  normalizeWhatsAppNumber,
  ZakatPaymentModal,
} from '@/components/common/ZakatPaymentModal';
import { useAppStore } from '@/stores/useAppStore';

describe('ZakatPaymentModal & Helper WhatsApp Masjid', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAppStore.setState({ toasts: [] });
  });

  it('menormalisasi nomor WhatsApp masjid (08... -> 628...) dan membuat tautan wa.me', () => {
    expect(normalizeWhatsAppNumber('0811-8882-1818')).toBe('6281188821818');
    expect(normalizeWhatsAppNumber('+62 812-3456-7890')).toBe('6281234567890');

    const href = buildZakatWhatsAppHref('0811-8882-1818', 'Masjid Raden Patah');
    expect(href).toContain('https://wa.me/6281188821818?text=');
    expect(decodeURIComponent(href ?? '')).toContain('Masjid Raden Patah');
  });

  it('menampilkan barcode QRIS Zakat terpisah, panduan transfer, WhatsApp sesuai masjid, bacaan niat, dan tombol TUTUP', () => {
    const onClose = vi.fn();

    render(
      <ZakatPaymentModal
        open={true}
        onClose={onClose}
        mosque={{
          name: 'Masjid Agung Istiqomah',
          phone: '0811-8882-1818',
          bank_name: 'Bank Syariah Indonesia (BSI)',
          bank_account: '7001234567',
          zakat_qris_image: 'https://example.com/qris-zakat-istiqomah.png',
        }}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Zakat & Wakaf' })).toBeInTheDocument();
    expect(screen.getByText('Scan QRIS di bawah ini')).toBeInTheDocument();
    expect(screen.getByText('UPZ ZAKAT Masjid Agung Istiqomah')).toBeInTheDocument();

    const qrisImg = screen.getByAltText(
      'Barcode QRIS Zakat & Wakaf Masjid Agung Istiqomah',
    ) as HTMLImageElement;
    expect(qrisImg.src).toBe('https://example.com/qris-zakat-istiqomah.png');

    expect(screen.getByText('Panduan Pembayaran')).toBeInTheDocument();
    expect(screen.getByText('WhatsApp: 0811-8882-1818.')).toBeInTheDocument();
    const waLink = screen.getByRole('link', {
      name: /Konfirmasi via WhatsApp \(0811-8882-1818\)/i,
    });
    expect(waLink).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/6281188821818?text='),
    );

    expect(screen.getByText('Niat Menunaikan Zakat')).toBeInTheDocument();
    expect(
      screen.getByText('نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ مَالِي فَرْضًا لِلّٰهِ تَعَالَى'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Nawaitu an ukhrija zakata maali fardhan lillahi ta'ala\./i),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Aku niat mengeluarkan zakat hartaku fardhu karena Allah Ta\'ala.'),
    ).toBeInTheDocument();

    const tutupBtn = screen.getByRole('button', { name: 'TUTUP' });
    fireEvent.click(tutupBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('menampilkan informasi yang jelas bila barcode QRIS Zakat masjid belum diunggah', () => {
    render(
      <ZakatPaymentModal
        open={true}
        onClose={vi.fn()}
        mosque={{
          name: 'Masjid Al-Ikhlas',
          phone: '0341-551234',
          bank_name: 'Bank Syariah Indonesia (BSI)',
          bank_account: '777888999',
          zakat_qris_image: null,
        }}
      />,
    );

    expect(screen.getByText('Barcode QRIS Zakat Belum Diunggah')).toBeInTheDocument();
    expect(screen.getByText('WhatsApp: 0341-551234.')).toBeInTheDocument();
  });
});

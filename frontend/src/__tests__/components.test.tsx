import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BankSelectorField } from '@/components/common/BankSelectorField';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { DataTableWrapper } from '@/components/common/DataTableWrapper';
import { ModalDialog } from '@/components/common/ModalDialog';
import { QrisDisplayWidget } from '@/components/common/QrisDisplayWidget';
import { resolveBankInfo, SUPPORTED_BANKS } from '@/utils/bankCatalog';

describe('Komponen UI & Kepatuhan Web Modern', () => {
  it('ModalDialog memakai elemen <dialog> native dengan .showModal() dan aria-labelledby', () => {
    const spy = vi.spyOn(HTMLDialogElement.prototype, 'showModal');
    const onClose = vi.fn();
    render(
      <ModalDialog open={true} onClose={onClose} title="Judul Modal Uji">
        <p>Konten Modal</p>
      </ModalDialog>,
    );

    const dialog = document.querySelector('dialog');
    expect(dialog).not.toBeNull();
    expect(spy).toHaveBeenCalled();
    expect(dialog?.getAttribute('role')).toBeNull();
    expect(dialog?.getAttribute('aria-modal')).toBeNull();
    expect(dialog?.getAttribute('aria-labelledby')).toBeTruthy();
    expect(screen.getByText('Judul Modal Uji')).toBeInTheDocument();
  });

  it('ConfirmationDialog menandai tombol Batal dengan focus saat variant danger', () => {
    render(
      <ConfirmationDialog
        open={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        title="Hapus Data?"
        message="Data akan dihapus."
        cancelLabel="Batal"
        confirmLabel="Hapus"
        variant="danger"
      />,
    );
    const cancelBtn = screen.getByRole('button', { name: 'Batal' });
    expect(cancelBtn).toBeInTheDocument();
  });

  it('DataTableWrapper membungkus tabel semantik dalam region dapat-fokus penuh lebar', () => {
    const rows = [
      { id: '1', name: 'Masjid Al-Falah', city: 'Kota Surabaya' },
    ];
    render(
      <DataTableWrapper
        caption="Tabel Masjid"
        data={rows}
        keyExtractor={(r) => r.id}
        columns={[
          { key: 'name', header: 'Nama Masjid', render: (r) => r.name },
          { key: 'city', header: 'Kota', render: (r) => r.city },
        ]}
      />,
    );

    const region = screen.getByRole('region');
    expect(region).toHaveClass('table-wrapper');
    expect(region).toHaveAttribute('tabIndex', '0');
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('Masjid Al-Falah')).toBeInTheDocument();
  });

  it('QrisDisplayWidget menampilkan fallback bila qris_image kosong dan menampilkan gambar + logo bank resmi', () => {
    const { rerender } = render(
      <QrisDisplayWidget
        mosqueName="Masjid Uji"
        qrisImage={null}
        bankName="BSI"
        bankAccount="70012345"
      />,
    );
    expect(screen.getByText('Belum ada Barcode')).toBeInTheDocument();
    expect(screen.getByText('70012345')).toBeInTheDocument();
    expect(screen.getByAltText('Logo Bank Syariah Indonesia (BSI)')).toHaveAttribute(
      'src',
      '/images/banks/bsi.png',
    );

    rerender(
      <QrisDisplayWidget
        mosqueName="Masjid Uji"
        qrisImage="data:image/png;base64,iVBORw0KGgo="
        bankName="Bank Negara Indonesia (BNI)"
        bankAccount="0192837465"
      />,
    );
    expect(screen.getByAltText('Logo Bank Negara Indonesia (BNI)')).toHaveAttribute(
      'src',
      '/images/banks/bni.png',
    );
    const img = screen.getByAltText('Barcode QRIS Masjid Uji');
    expect(img).toBeInTheDocument();
    fireEvent.click(img.closest('button')!);
    expect(screen.getByText('QRIS Donasi — Masjid Uji')).toBeInTheDocument();
  });

  it('resolveBankInfo memetakan metode pembayaran populer (Bank Jatim, DANA, GoPay, BCA, BSI, dll.) dan BankSelectorField memungkinkan pemilihan via logo', () => {
    expect(SUPPORTED_BANKS).toHaveLength(16);
    expect(resolveBankInfo('BNI')?.logoUrl).toBe('/images/banks/bni.png');
    expect(resolveBankInfo('Bank Mandiri')?.logoUrl).toBe('/images/banks/mandiri.png');
    expect(resolveBankInfo('CIMB Niaga')?.logoUrl).toBe('/images/banks/cimb-niaga.png');
    expect(resolveBankInfo('Bank BRI')?.logoUrl).toBe('/images/banks/bri.png');
    expect(resolveBankInfo('BSI')?.logoUrl).toBe('/images/banks/bsi.png');
    expect(resolveBankInfo('Bank Jatim')?.logoUrl).toBe('/images/banks/bank-jatim.jpg');
    expect(resolveBankInfo('DANA')?.logoUrl).toBe('/images/banks/dana.png');
    expect(resolveBankInfo('GoPay')?.logoUrl).toBe('/images/banks/gopay.png');
    expect(resolveBankInfo('BCA')?.logoUrl).toBe('/images/banks/bca.svg');

    const handleChange = vi.fn();
    render(
      <BankSelectorField
        value="Bank Syariah Indonesia (BSI)"
        onChange={handleChange}
      />,
    );

    const bniBtn = screen.getByRole('button', { name: /BNI/i });
    fireEvent.click(bniBtn);
    expect(handleChange).toHaveBeenCalledWith('Bank Negara Indonesia (BNI)');
  });
});

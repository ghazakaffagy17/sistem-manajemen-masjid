import React, { useEffect, useState } from 'react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { inventoryApi } from '@/lib/api/inventory-api';
import {
  CUSTOM_INVENTORY_LOCATION_VALUE,
  inventoryFormSchema,
  toSaveInventoryPayload,
  type InventoryFormSchemaValues,
} from '@/lib/schemas/inventory.schema';
import type {
  InventoryFormItemState,
  InventoryReport,
  InventoryReportStatus,
} from '@/lib/types/inventory';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import { toInputDateValue } from '@/utils/formatters';
import {
  COMMON_INVENTORY_LOCATIONS,
  createEmptyInventoryItem,
  isPredefinedInventoryLocation,
} from './formatters';
import { FormFields, type InventoryFormFieldErrors } from './form-fields';

interface EditInventoryDialogProps {
  isOpen: boolean;
  mosqueId: string;
  mosqueName: string;
  defaultInspectorName: string;
  locationOptions: string[];
  report: InventoryReport | null;
  onClose: () => void;
  onSuccess: () => void;
}

function mapReportToFormValues(
  report: InventoryReport | null,
  defaultInspectorName: string,
): InventoryFormSchemaValues {
  if (!report) {
    return {
      location: COMMON_INVENTORY_LOCATIONS[0],
      is_custom_location: false,
      custom_location: '',
      inspection_date: toInputDateValue(null),
      inspector_name: defaultInspectorName,
      notes: '',
      status: 'FINAL',
      items: [createEmptyInventoryItem()],
    };
  }

  const predefined = isPredefinedInventoryLocation(report.location);
  const currentItems: InventoryFormItemState[] =
    report.items && report.items.length > 0
      ? report.items.map((item) => ({
          id: item.id,
          item_name: item.item_name,
          quantity: item.quantity,
          condition_status: item.condition_status,
          notes: item.notes ?? '',
        }))
      : [createEmptyInventoryItem()];

  return {
    location: predefined ? report.location : CUSTOM_INVENTORY_LOCATION_VALUE,
    is_custom_location: !predefined,
    custom_location: predefined ? '' : report.location,
    inspection_date: toInputDateValue(report.inspection_date),
    inspector_name: report.inspector_name || defaultInspectorName,
    notes: report.notes ?? '',
    status: report.status,
    items: currentItems,
  };
}

export const EditDialog: React.FC<EditInventoryDialogProps> = ({
  isOpen,
  mosqueId,
  mosqueName,
  defaultInspectorName,
  locationOptions,
  report,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [values, setValues] = useState<InventoryFormSchemaValues>(() =>
    mapReportToFormValues(report, defaultInspectorName),
  );
  const [errors, setErrors] = useState<InventoryFormFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && report) {
      setValues(mapReportToFormValues(report, defaultInspectorName));
      setErrors({});
    }
  }, [isOpen, report, defaultInspectorName]);

  const handleFieldChange = <K extends keyof InventoryFormSchemaValues>(
    field: K,
    value: InventoryFormSchemaValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleAddItemRow = () => {
    setValues((prev) => ({
      ...prev,
      items: [...prev.items, createEmptyInventoryItem()],
    }));
  };

  const handleRemoveItemRow = (index: number) => {
    if (values.items.length <= 1) {
      pushToast('Minimal harus ada 1 baris barang dalam laporan.', 'error');
      return;
    }
    setValues((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const handleItemChange = <K extends keyof InventoryFormItemState>(
    index: number,
    field: K,
    value: InventoryFormItemState[K],
  ) => {
    setValues((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));
    setErrors((prev) => ({ ...prev, items: undefined }));
  };

  const handleSubmit = async (submitStatus: InventoryReportStatus) => {
    if (!report) return;

    const candidate: InventoryFormSchemaValues = {
      ...values,
      status: submitStatus,
    };

    const parsed = inventoryFormSchema.safeParse(candidate);
    if (!parsed.success) {
      const nextErrors: InventoryFormFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          key === 'location' ||
          key === 'custom_location' ||
          key === 'inspection_date' ||
          key === 'items'
        ) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      pushToast(
        parsed.error.issues[0]?.message ?? 'Periksa kembali data laporan inventaris.',
        'error',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = toSaveInventoryPayload(parsed.data, defaultInspectorName);
      await inventoryApi.update(mosqueId, report.id, payload);
      pushToast('Laporan inventaris berhasil diperbarui.', 'success');
      onSuccess();
      onClose();
    } catch (err: unknown) {
      pushToast(extractErrorMessage(err, 'Gagal memperbarui laporan inventaris.'), 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title={report ? `Edit Laporan Inventaris — ${report.location}` : 'Edit Laporan Inventaris'}
      subtitle={`Masjid Aktif: ${mosqueName}`}
      size="xl"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => void handleSubmit('DRAFT')}
              isLoading={isSubmitting}
              className="border-amber-300 text-amber-800 hover:bg-amber-50"
            >
              Simpan sebagai Draft
            </Button>
            <Button
              variant="primary"
              onClick={() => void handleSubmit('FINAL')}
              isLoading={isSubmitting}
            >
              Simpan Laporan Resmi
            </Button>
          </div>
        </div>
      }
    >
      <FormFields
        values={values}
        errors={errors}
        locationOptions={locationOptions}
        onChange={handleFieldChange}
        onAddItemRow={handleAddItemRow}
        onRemoveItemRow={handleRemoveItemRow}
        onItemChange={handleItemChange}
      />
    </ModalDialog>
  );
};

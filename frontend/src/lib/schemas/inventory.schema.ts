import { z } from 'zod';
import type { SaveInventoryReportPayload } from '@/lib/types/inventory';

export const CUSTOM_INVENTORY_LOCATION_VALUE = '__CUSTOM__';

export const inventoryConditionSchema = z.enum(['baik', 'rusak_ringan', 'rusak_berat']);

export const inventoryStatusSchema = z.enum(['DRAFT', 'FINAL']);

export const inventoryItemSchema = z.object({
  id: z.string().optional(),
  item_name: z.string().trim().min(1, 'Nama barang wajib diisi.'),
  quantity: z.string().trim().min(1, 'Kuantitas barang wajib diisi.'),
  condition_status: inventoryConditionSchema,
  notes: z.string().trim().optional().default(''),
});

const inventoryFormRowSchema = z.object({
  id: z.string().optional(),
  item_name: z.string(),
  quantity: z.string(),
  condition_status: inventoryConditionSchema,
  notes: z.string(),
});

export const inventoryFormSchema = z
  .object({
    location: z.string().trim(),
    is_custom_location: z.boolean(),
    custom_location: z.string().trim(),
    inspection_date: z.string().trim().min(1, 'Tanggal pemeriksaan wajib diisi.'),
    inspector_name: z.string().trim(),
    notes: z.string().trim(),
    status: inventoryStatusSchema,
    items: z.array(inventoryFormRowSchema).min(1, 'Minimal harus ada 1 baris barang dalam laporan.'),
  })
  .superRefine((data, ctx) => {
    if (data.is_custom_location) {
      if (!data.custom_location.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['custom_location'],
          message: 'Tempat / lokasi pemeriksaan wajib diisi.',
        });
      }
    } else if (!data.location.trim() || data.location === CUSTOM_INVENTORY_LOCATION_VALUE) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['location'],
        message: 'Tempat / lokasi pemeriksaan wajib diisi.',
      });
    }

    const filledRows = data.items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => item.item_name.trim().length > 0);

    if (filledRows.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['items'],
        message: 'Minimal satu nama barang harus dimasukkan ke dalam tabel.',
      });
      return;
    }

    for (const { item, index } of filledRows) {
      if (!item.quantity.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['items', index, 'quantity'],
          message: `Kuantitas barang baris ke-${index + 1} wajib diisi.`,
        });
      }
    }
  });

export type InventoryFormSchemaValues = z.infer<typeof inventoryFormSchema>;

export function toSaveInventoryPayload(
  values: InventoryFormSchemaValues,
  fallbackInspector = 'Petugas Sarpras',
): SaveInventoryReportPayload {
  const location = values.is_custom_location
    ? values.custom_location.trim()
    : values.location.trim();

  const validItems = values.items.filter((it) => it.item_name.trim().length > 0);

  return {
    location,
    inspection_date: values.inspection_date.trim(),
    status: values.status,
    inspector_name: values.inspector_name.trim() || fallbackInspector,
    notes: values.notes.trim(),
    items: validItems.map((it, idx) => ({
      id: it.id,
      item_name: it.item_name.trim(),
      quantity: it.quantity.trim() || '1',
      condition_status: it.condition_status,
      notes: it.notes.trim() || undefined,
      sort_order: idx + 1,
    })),
  };
}

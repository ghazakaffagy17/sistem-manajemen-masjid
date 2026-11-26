import type {
  InventoryCondition,
  InventoryItem,
  InventoryReport,
  InventoryReportStatus,
  InventorySummary,
} from '@/types';

export type {
  InventoryCondition,
  InventoryItem,
  InventoryReport,
  InventoryReportStatus,
  InventorySummary,
};

export interface InventoryFilterParams {
  search?: string;
  location?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  condition?: string;
}

export interface SaveInventoryItemPayload {
  id?: string;
  item_name: string;
  quantity: string;
  condition_status: InventoryCondition;
  notes?: string;
  sort_order?: number;
}

export interface SaveInventoryReportPayload {
  location: string;
  inspection_date: string;
  status?: InventoryReportStatus;
  inspector_name?: string;
  notes?: string;
  items: SaveInventoryItemPayload[];
}

export interface InventoryFilterState {
  searchQuery: string;
  locationFilter: string;
  conditionFilter: 'all' | InventoryCondition;
  statusFilter: 'all' | InventoryReportStatus;
}

export interface InventoryFormItemState {
  id?: string;
  item_name: string;
  quantity: string;
  condition_status: InventoryCondition;
  notes: string;
}

export interface InventoryPdfPreview {
  blob: Blob;
  title: string;
  filename: string;
}

export interface InventoryPaginationResult {
  items: InventoryReport[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

import React from 'react';
import { PaginationBar } from '@/components/common/PaginationBar';

interface InventoryPaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
}

export const Pagination: React.FC<InventoryPaginationProps> = ({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}) => {
  return (
    <PaginationBar
      page={page}
      totalPages={totalPages}
      totalItems={totalItems}
      pageSize={pageSize}
      onPageChange={onPageChange}
      itemLabel="laporan inventaris"
    />
  );
};

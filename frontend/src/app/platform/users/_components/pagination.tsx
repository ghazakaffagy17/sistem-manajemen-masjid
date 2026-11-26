import React from 'react';
import { PaginationBar, type PaginationBarProps } from '@/components/common/PaginationBar';

export const Pagination: React.FC<PaginationBarProps> = (props) => {
  return <PaginationBar {...props} />;
};


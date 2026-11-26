import type React from 'react';
import {
  PaginationBar,
  type PaginationBarProps,
} from '@/components/common/PaginationBar';

type PaginationProps = Omit<PaginationBarProps, 'itemLabel'>;

export const Pagination: React.FC<PaginationProps> = (props) => {
  return <PaginationBar {...props} itemLabel="pengumuman" />;
};

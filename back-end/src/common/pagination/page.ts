import type { PaginationQueryDto } from './pagination-query.dto.js';

export type Page<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pageCount: number;
};

export function pageOffset({ page, limit }: PaginationQueryDto) {
  return (page - 1) * limit;
}

export function toPage<T>(items: T[], total: number, { page, limit }: PaginationQueryDto): Page<T> {
  return { items, total, page, limit, pageCount: Math.ceil(total / limit) };
}

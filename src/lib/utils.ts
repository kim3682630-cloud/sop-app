import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const CATEGORIES = ['奶茶', '果茶', '咖啡', '奶茶冷藏', '奶茶热', '小食', '其他'] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_COLORS: Record<string, string> = {
  '奶茶': 'bg-amber-100 text-amber-800',
  '果茶': 'bg-green-100 text-green-800',
  '咖啡': 'bg-orange-100 text-orange-800',
  '奶茶冷藏': 'bg-sky-100 text-sky-800',
  '奶茶热': 'bg-red-100 text-red-800',
  '小食': 'bg-purple-100 text-purple-800',
  '其他': 'bg-gray-100 text-gray-800',
};

export const UNITS = ['ml', 'g', '个', '勺', '片', '块', '杯'] as const;

export function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

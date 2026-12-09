/**
 * Presentation: текстовые подписи приоритетов.
 * Нужны и элементу списка, и форме — чтобы обозначение было единым.
 */

import type { Priority } from '../domain/todo';

export const PRIORITY_LABELS: Record<Priority, string> = {
  0: 'Низкий',
  1: 'Средний',
  2: 'Высокий',
  3: 'Критический',
};

export const PRIORITY_OPTIONS: { value: Priority; label: string }[] = [
  { value: 0, label: '0 — низкий' },
  { value: 1, label: '1 — средний' },
  { value: 2, label: '2 — высокий' },
  { value: 3, label: '3 — критический' },
];

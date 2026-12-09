/** Данные формы задачи: передаются из модального окна в сценарий. */
export interface TodoFormPayload {
  title: string;
  startDate: string | null;
  dueDate: string | null;
  priority: number;
  /** Метки вводятся одной строкой через запятую, нормализует их домен. */
  tags: string;
}

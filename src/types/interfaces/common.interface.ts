export interface IPageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface IExceptionResponse {
  message: string;
  dateTime?: string;
  status?: string;
  statusCode?: number;
}

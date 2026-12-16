export interface IPageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface IStatsResponse {
  totalPlayers: number;
  totalDemons: number;
  totalAcceptedRecords: number;
  totalPoints: number;
}

export interface IExceptionResponse {
  message: string;
  dateTime?: string;
  status?: string;
  statusCode?: number;
}

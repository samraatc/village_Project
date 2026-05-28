import { Response } from "express";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponseShape<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta | Record<string, unknown>;
}

export class ApiResponse {
  static ok<T>(res: Response, data: T, message = "OK", meta?: ApiResponseShape<T>["meta"]) {
    return res.status(200).json({ success: true, message, data, ...(meta ? { meta } : {}) });
  }
  static created<T>(res: Response, data: T, message = "Created") {
    return res.status(201).json({ success: true, message, data });
  }
  static noContent(res: Response) {
    return res.status(204).send();
  }
}

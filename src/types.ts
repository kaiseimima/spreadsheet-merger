import type { WorkBook } from "xlsx";

export interface UploadedFile {
  fileName: string;
  workbook: WorkBook;
}

export interface ParsedSheet {
  fileName: string;
  sheetName: string;
  headers: string[];
  rows: Record<string, unknown>[];
}

export function sheetKey(sheet: ParsedSheet): string {
  return `${sheet.fileName}::${sheet.sheetName}`;
}

import * as XLSX from "xlsx";
import type { ParsedSheet, UploadedFile } from "../types";

export interface ParseResult {
  file: UploadedFile;
  sheets: ParsedSheet[];
}

export function parseExcelFile(file: File): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer);
        // cellStyles: true preserves formatting; bookVBA: true preserves macros
        const workbook = XLSX.read(data, { type: "array", cellStyles: true, bookVBA: true });

        const sheets: ParsedSheet[] = workbook.SheetNames.map((name) => {
          const worksheet = workbook.Sheets[name];
          const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(
            worksheet,
            { defval: "" }
          );
          const headers = json.length > 0 ? Object.keys(json[0]) : [];
          return {
            fileName: file.name,
            sheetName: name,
            headers,
            rows: json,
          };
        });

        resolve({
          file: { fileName: file.name, workbook },
          sheets,
        });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Emailをキーにした FULL OUTER JOIN。
 * 出力カラム: Email | [シート名1] カラムA | ... | [シート名2] カラムX | ...
 */
export function mergeSheets(
  sheets: ParsedSheet[],
  selectedColumns: Record<string, string[]>,
  emailColumns: Record<string, string>,
): Record<string, unknown>[] {
  const outputColumns: string[] = ["Email"];
  const sheetColumnMap: { sheetKey: string; srcCol: string; outCol: string }[] = [];

  for (const sheet of sheets) {
    const key = `${sheet.fileName}::${sheet.sheetName}`;
    const emailCol = emailColumns[key];
    const cols = selectedColumns[key] || [];

    for (const col of cols) {
      if (col === emailCol) continue;
      const outCol = `[${sheet.sheetName}] ${col}`;
      outputColumns.push(outCol);
      sheetColumnMap.push({ sheetKey: key, srcCol: col, outCol });
    }
  }

  const merged = new Map<string, Record<string, unknown>>();

  for (const sheet of sheets) {
    const key = `${sheet.fileName}::${sheet.sheetName}`;
    const emailCol = emailColumns[key];

    for (const row of sheet.rows) {
      const email = normalizeEmail(String(row[emailCol] || ""));
      if (!email) continue;

      if (!merged.has(email)) {
        const record: Record<string, unknown> = { Email: email };
        for (const oc of outputColumns) {
          if (oc !== "Email") record[oc] = "";
        }
        merged.set(email, record);
      }

      const record = merged.get(email)!;
      for (const mapping of sheetColumnMap) {
        if (mapping.sheetKey !== key) continue;
        const value = row[mapping.srcCol];
        if (value !== "" && value !== null && value !== undefined) {
          record[mapping.outCol] = value;
        }
      }
    }
  }

  return Array.from(merged.values());
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * 元のワークブックに「統合結果」シートを追加して保存。
 * 元のシート（データバリデーション等）はそのまま維持される。
 */
export function exportToOriginalWorkbook(
  uploadedFile: UploadedFile,
  data: Record<string, unknown>[],
): void {
  const wb = uploadedFile.workbook;
  const sheetName = "統合結果";

  // 既存の「統合結果」シートがあれば削除して再作成
  const existingIdx = wb.SheetNames.indexOf(sheetName);
  if (existingIdx >= 0) {
    wb.SheetNames.splice(existingIdx, 1);
    delete wb.Sheets[sheetName];
  }

  const ws = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, uploadedFile.fileName);
}

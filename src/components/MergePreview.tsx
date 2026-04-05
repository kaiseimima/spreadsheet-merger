import { useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { exportToOriginalWorkbook } from "../lib/excel";
import type { UploadedFile } from "../types";

interface MergePreviewProps {
  data: Record<string, unknown>[];
  uploadedFiles: UploadedFile[];
}

export default function MergePreview({ data, uploadedFiles }: MergePreviewProps) {
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);
  const [saved, setSaved] = useState(false);

  if (data.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        統合結果がありません。Email列が正しく設定されているか確認してください。
      </div>
    );
  }

  const columns = Object.keys(data[0]);

  const handleSave = () => {
    const target = uploadedFiles[selectedFileIdx];
    if (!target) return;
    exportToOriginalWorkbook(target, data);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-gray-600">
          統合結果: <strong>{data.length}件</strong>のレコード
        </p>
      </div>

      {/* Save target selector */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-3">
        <p className="text-sm font-medium text-blue-800">
          保存先: 元のファイルに「統合結果」シートを追加して保存
        </p>
        <div className="flex items-center gap-3">
          <select
            value={selectedFileIdx}
            onChange={(e) => setSelectedFileIdx(Number(e.target.value))}
            className="border border-blue-300 rounded-lg px-3 py-2 text-sm flex-1 bg-white"
          >
            {uploadedFiles.map((f, i) => (
              <option key={i} value={i}>
                {f.fileName}
              </option>
            ))}
          </select>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 whitespace-nowrap"
          >
            {saved ? (
              <>
                <FileSpreadsheet className="w-4 h-4" />
                保存しました
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                シートを追加して保存
              </>
            )}
          </button>
        </div>
        <p className="text-xs text-blue-600">
          元のシート（データバリデーション・書式等）はそのまま維持されます
        </p>
      </div>

      <div className="overflow-x-auto border rounded-xl">
        <table className="text-sm border-collapse w-full">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col}
                  className="border-b border-r border-gray-200 bg-gray-50 px-3 py-2 text-left font-medium whitespace-nowrap sticky top-0"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i} className="hover:bg-blue-50">
                {columns.map((col) => (
                  <td
                    key={col}
                    className="border-b border-r border-gray-200 px-3 py-2 whitespace-nowrap max-w-[250px] truncate"
                  >
                    {String(row[col] ?? "")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

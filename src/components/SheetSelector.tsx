import { FileSpreadsheet } from "lucide-react";
import type { ParsedSheet } from "../types";
import { sheetKey } from "../types";

interface SheetSelectorProps {
  sheets: ParsedSheet[];
  selectedSheets: string[];
  onSelectionChange: (selected: string[]) => void;
}

export default function SheetSelector({
  sheets,
  selectedSheets,
  onSelectionChange,
}: SheetSelectorProps) {
  const toggle = (key: string) => {
    onSelectionChange(
      selectedSheets.includes(key)
        ? selectedSheets.filter((k) => k !== key)
        : [...selectedSheets, key]
    );
  };

  return (
    <div className="space-y-4">
      <p className="text-gray-600">
        統合するシートを選択してください（2つ以上）
      </p>
      <div className="grid gap-4">
        {sheets.map((sheet) => {
          const key = sheetKey(sheet);
          const selected = selectedSheets.includes(key);
          return (
            <div
              key={key}
              onClick={() => toggle(key)}
              className={`border-2 rounded-xl p-5 cursor-pointer transition-all ${
                selected
                  ? "border-blue-500 bg-blue-50 shadow-sm"
                  : "border-gray-200 hover:border-gray-300 bg-white"
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => toggle(key)}
                  className="w-5 h-5 rounded text-blue-600"
                />
                <FileSpreadsheet className="w-5 h-5 text-green-600" />
                <div>
                  <span className="font-medium">{sheet.sheetName}</span>
                  <span className="text-xs text-gray-400 ml-2">
                    ({sheet.fileName})
                  </span>
                </div>
                <span className="ml-auto text-sm text-gray-500">
                  {sheet.rows.length}行 / {sheet.headers.length}列
                </span>
              </div>

              {/* Preview table */}
              <div className="overflow-x-auto">
                <table className="text-xs border-collapse w-full">
                  <thead>
                    <tr>
                      {sheet.headers.map((h) => (
                        <th
                          key={h}
                          className="border border-gray-200 bg-gray-100 px-2 py-1 text-left font-medium whitespace-nowrap"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sheet.rows.slice(0, 3).map((row, i) => (
                      <tr key={i}>
                        {sheet.headers.map((h) => (
                          <td
                            key={h}
                            className="border border-gray-200 px-2 py-1 whitespace-nowrap max-w-[200px] truncate"
                          >
                            {String(row[h] ?? "")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

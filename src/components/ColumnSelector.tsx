import type { ParsedSheet } from "../types";
import { sheetKey } from "../types";

interface ColumnSelectorProps {
  sheets: ParsedSheet[];
  selectedColumns: Record<string, string[]>;
  emailColumns: Record<string, string>;
  onColumnsChange: (columns: Record<string, string[]>) => void;
  onEmailColumnsChange: (emailColumns: Record<string, string>) => void;
}

export default function ColumnSelector({
  sheets,
  selectedColumns,
  emailColumns,
  onColumnsChange,
  onEmailColumnsChange,
}: ColumnSelectorProps) {
  const toggleColumn = (sKey: string, col: string) => {
    const current = selectedColumns[sKey] || [];
    const updated = current.includes(col)
      ? current.filter((c) => c !== col)
      : [...current, col];
    onColumnsChange({ ...selectedColumns, [sKey]: updated });
  };

  const selectAll = (sKey: string, headers: string[]) => {
    onColumnsChange({ ...selectedColumns, [sKey]: [...headers] });
  };

  const deselectAll = (sKey: string) => {
    onColumnsChange({ ...selectedColumns, [sKey]: [] });
  };

  return (
    <div className="space-y-6">
      <p className="text-gray-600">
        各シートから使用するカラムを選択し、Email列を指定してください
      </p>

      {sheets.map((sheet) => {
        const key = sheetKey(sheet);
        const selected = selectedColumns[key] || [];
        const emailCol = emailColumns[key] || "";

        return (
          <div key={key} className="border rounded-xl p-5 bg-white">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">
                {sheet.sheetName}
                <span className="text-xs text-gray-400 ml-2 font-normal">
                  ({sheet.fileName})
                </span>
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={() => selectAll(key, sheet.headers)}
                  className="text-xs text-blue-600 hover:underline"
                >
                  全選択
                </button>
                <button
                  onClick={() => deselectAll(key)}
                  className="text-xs text-gray-500 hover:underline"
                >
                  全解除
                </button>
              </div>
            </div>

            {/* Email column selector */}
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <label className="text-sm font-medium text-yellow-800 block mb-2">
                Email列（統合キー）を選択
              </label>
              <select
                value={emailCol}
                onChange={(e) =>
                  onEmailColumnsChange({
                    ...emailColumns,
                    [key]: e.target.value,
                  })
                }
                className="border border-yellow-300 rounded-lg px-3 py-2 text-sm w-full bg-white"
              >
                <option value="">-- Email列を選択 --</option>
                {sheet.headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {/* Column checkboxes */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {sheet.headers.map((h) => (
                <label
                  key={h}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-colors text-sm ${
                    selected.includes(h)
                      ? "border-blue-400 bg-blue-50"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(h)}
                    onChange={() => toggleColumn(key, h)}
                    className="rounded text-blue-600"
                  />
                  <span className="truncate">{h}</span>
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

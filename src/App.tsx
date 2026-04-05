import { useState, useMemo } from "react";
import Stepper from "./components/Stepper";
import FileUpload from "./components/FileUpload";
import SheetSelector from "./components/SheetSelector";
import ColumnSelector from "./components/ColumnSelector";
import MergePreview from "./components/MergePreview";
import { mergeSheets } from "./lib/excel";
import type { ParsedSheet, UploadedFile } from "./types";
import { sheetKey } from "./types";

const STEPS = [
  "ファイル読込",
  "シート選択",
  "カラム選択",
  "統合結果",
];

export default function App() {
  const [step, setStep] = useState(0);
  const [allSheets, setAllSheets] = useState<ParsedSheet[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [selectedSheetKeys, setSelectedSheetKeys] = useState<string[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<
    Record<string, string[]>
  >({});
  const [emailColumns, setEmailColumns] = useState<Record<string, string>>({});

  const selectedSheets = useMemo(
    () => allSheets.filter((s) => selectedSheetKeys.includes(sheetKey(s))),
    [allSheets, selectedSheetKeys]
  );

  const mergedData = useMemo(() => {
    if (step !== 3) return [];
    return mergeSheets(selectedSheets, selectedColumns, emailColumns);
  }, [step, selectedSheets, selectedColumns, emailColumns]);

  const canProceed = (): boolean => {
    switch (step) {
      case 0:
        return allSheets.length > 0;
      case 1:
        return selectedSheetKeys.length >= 2;
      case 2:
        return (
          selectedSheetKeys.every(
            (k) => (selectedColumns[k] || []).length > 0
          ) && selectedSheetKeys.every((k) => !!emailColumns[k])
        );
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (step === 1) {
      const autoEmail: Record<string, string> = {};
      for (const sheet of selectedSheets) {
        const key = sheetKey(sheet);
        const emailHeader = sheet.headers.find(
          (h) =>
            h.toLowerCase().includes("email") ||
            h.toLowerCase().includes("e-mail")
        );
        if (emailHeader) autoEmail[key] = emailHeader;
      }
      setEmailColumns((prev) => ({ ...prev, ...autoEmail }));

      const autoCols: Record<string, string[]> = {};
      for (const sheet of selectedSheets) {
        const key = sheetKey(sheet);
        autoCols[key] = [...sheet.headers];
      }
      setSelectedColumns((prev) => ({ ...prev, ...autoCols }));
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            スプレッドシート統合ツール
          </h1>
          <p className="text-gray-500 mt-2">
            複数のExcelシートをEmail起点で統合
          </p>
        </header>

        <Stepper currentStep={step} steps={STEPS} />

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
          {step === 0 && (
            <FileUpload
              onFilesLoaded={(sheets, files) => {
                setAllSheets(sheets);
                setUploadedFiles(files);
                setSelectedSheetKeys([]);
                setSelectedColumns({});
                setEmailColumns({});
              }}
            />
          )}
          {step === 1 && (
            <SheetSelector
              sheets={allSheets}
              selectedSheets={selectedSheetKeys}
              onSelectionChange={setSelectedSheetKeys}
            />
          )}
          {step === 2 && (
            <ColumnSelector
              sheets={selectedSheets}
              selectedColumns={selectedColumns}
              emailColumns={emailColumns}
              onColumnsChange={setSelectedColumns}
              onEmailColumnsChange={setEmailColumns}
            />
          )}
          {step === 3 && (
            <MergePreview
              data={mergedData}
              uploadedFiles={uploadedFiles}
            />
          )}
        </div>

        <div className="flex justify-between">
          <button
            onClick={() => setStep((s) => Math.max(s - 1, 0))}
            disabled={step === 0}
            className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            戻る
          </button>
          {step < STEPS.length - 1 && (
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              次へ
            </button>
          )}
          {step === STEPS.length - 1 && (
            <button
              onClick={() => {
                setStep(0);
                setAllSheets([]);
                setUploadedFiles([]);
                setSelectedSheetKeys([]);
                setSelectedColumns({});
                setEmailColumns({});
              }}
              className="px-6 py-2.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              最初からやり直す
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

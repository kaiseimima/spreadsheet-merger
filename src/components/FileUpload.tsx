import { useCallback, useState } from "react";
import { Upload, FileSpreadsheet, X } from "lucide-react";
import { parseExcelFile } from "../lib/excel";
import type { ParsedSheet, UploadedFile } from "../types";

interface FileUploadProps {
  onFilesLoaded: (sheets: ParsedSheet[], uploadedFiles: UploadedFile[]) => void;
}

export default function FileUpload({ onFilesLoaded }: FileUploadProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const parseAll = useCallback(async (fileList: File[]) => {
    const allSheets: ParsedSheet[] = [];
    const allUploaded: UploadedFile[] = [];
    for (const file of fileList) {
      const result = await parseExcelFile(file);
      allSheets.push(...result.sheets);
      allUploaded.push(result.file);
    }
    onFilesLoaded(allSheets, allUploaded);
  }, [onFilesLoaded]);

  const handleFiles = useCallback(async (newFiles: File[]) => {
    const xlsxFiles = newFiles.filter(
      (f) =>
        f.name.endsWith(".xlsx") ||
        f.name.endsWith(".xls") ||
        f.name.endsWith(".csv")
    );
    if (xlsxFiles.length === 0) return;

    const updatedFiles = [...files, ...xlsxFiles];
    setFiles(updatedFiles);
    setLoading(true);
    try {
      await parseAll(updatedFiles);
    } catch (err) {
      console.error("ファイル読み込みエラー:", err);
    } finally {
      setLoading(false);
    }
  }, [files, parseAll]);

  const removeFile = async (index: number) => {
    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);
    if (updatedFiles.length === 0) {
      onFilesLoaded([], []);
      return;
    }
    try {
      await parseAll(updatedFiles);
    } catch (err) {
      console.error("ファイル読み込みエラー:", err);
    }
  };

  return (
    <div className="space-y-6">
      <div
        className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer ${
          dragOver
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(Array.from(e.dataTransfer.files));
        }}
        onClick={() => {
          const input = document.createElement("input");
          input.type = "file";
          input.multiple = true;
          input.accept = ".xlsx,.xls,.csv";
          input.onchange = () => {
            if (input.files) handleFiles(Array.from(input.files));
          };
          input.click();
        }}
      >
        <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <p className="text-lg font-medium text-gray-700">
          Excelファイルをドラッグ&ドロップ
        </p>
        <p className="text-sm text-gray-500 mt-1">
          またはクリックしてファイルを選択（.xlsx, .xls, .csv）
        </p>
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-gray-700">
            アップロードされたファイル
          </h3>
          {files.map((file, i) => (
            <div
              key={i}
              className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium">{file.name}</span>
                <span className="text-xs text-gray-400">
                  ({(file.size / 1024).toFixed(1)} KB)
                </span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeFile(i);
                }}
                className="text-gray-400 hover:text-red-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {loading && (
        <div className="text-center text-blue-600">
          <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mr-2" />
          ファイルを解析中...
        </div>
      )}
    </div>
  );
}

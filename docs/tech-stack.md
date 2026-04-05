# 技術スタック

## フロントエンド（クライアントサイド完結）
- **React 18** + **TypeScript** - UI構築
- **Vite** - ビルドツール（高速開発）
- **Tailwind CSS** - スタイリング
- **SheetJS (xlsx)** - クライアントサイドでExcel読み書き
- **Lucide React** - アイコン

## アーキテクチャ
- **完全クライアントサイド**: サーバー不要、ブラウザ内で全処理
- Excel解析・統合ロジックはすべてブラウザ上で実行
- プライバシー重視（データがサーバーに送信されない）

## ディレクトリ構成
```
spreadsheet/
├── docs/               # ドキュメント
├── src/
│   ├── components/     # UIコンポーネント
│   │   ├── FileUpload.tsx
│   │   ├── SheetSelector.tsx
│   │   ├── ColumnSelector.tsx
│   │   ├── ColumnMapper.tsx
│   │   ├── MergePreview.tsx
│   │   └── Stepper.tsx
│   ├── lib/
│   │   └── excel.ts    # Excel読み書きロジック
│   ├── types.ts        # 型定義
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

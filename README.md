# タスク管理ツール (Task Manager)

多機能で直感的に操作できるタスク管理アプリケーションです。カンバン方式、リスト方式、ガントチャート方式の3つのビューを切り替えて、効率よくタスクを管理できます。

## 使い方 (Usage)

### 1. タスクの追加・編集
- 画面上の「タスクを追加」ボタンをクリックすると、新しいタスクを作成できます。
- タスク名、担当者、期日、予定時間、詳細な説明などを入力してください。
- 既存のタスクカードをクリックすると、タスク詳細の編集やサブタスクの追加・管理が可能です。

### 2. ビューの切り替え
画面上部（ヘッダー部分）のボタンから、以下の3つのビューを切り替えて閲覧できます。
- **カンバンビュー (Kanban)**: タスクをステータス（ToDo, In Progress, Doneなど）ごとに列で表示します。ドラッグ＆ドロップで直感的にステータスを変更できます。
- **リストビュー (List)**: 全タスクを一覧表形式で表示します。タスクの全体像や詳細情報をまとめて確認するのに適しています。
- **ガントチャート (Gantt)**: タスクのスケジュールを横軸がカレンダーのタイムライン上に表示し、プロジェクトの進行状況や期間を視覚的に把握できます。

### 3. サブタスクと工数管理
- タスク詳細モーダルから「サブタスク」を追加できます。サブタスクごとに「予定時間」と「実績時間」を入力して記録できます。
- サブタスクごとに消化した実績時間が親タスクへ自動集計され、進捗状況（プログレスバー）として視覚的に反映されます。

### 4. 期限管理（ハイライト機能）
- 期限が過ぎている未完了タスクは赤色などでハイライト強調されるため、優先的に処理すべき作業を見落としにくくなっています。

---

## 開発環境のセットアップ (Development Setup)

本プロジェクトは React + TypeScript + Vite で構築されています。

### インストール・実行方法

```bash
# 依存パッケージのインストール
npm install

# ローカル開発サーバーの起動
npm run dev
```

---

## Technical Details (React + Vite Template Info)

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.
Currently, two official plugins are available:
- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

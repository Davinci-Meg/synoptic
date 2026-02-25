# ◇ Synoptic

[English](./README.md) | **日本語**

**AI搭載のPDF構造可視化ツール** — PDFをドロップするだけで、インタラクティブな構造分析レポートを生成します。

SynopticはPDFドキュメントを解析し、構造・引用・セクション間の関係性・要約をAIを使って可視化します。

## パッケージ

| パッケージ | 説明 | ステータス |
|-----------|------|-----------|
| [`packages/skill`](./packages/skill) | Claude Code Skill — CLIでPDFを解析しHTMLレポートを生成 | v0.1 ✅ |
| [`packages/viewer`](./packages/viewer) | Next.js GUI — 編集・PDFプレビュー・エクスポート機能付きインタラクティブビューア | v0.2 ✅ |

## クイックスタート

### 方法1: Claude Code Skill（CLI）

```bash
# スキルをインストール
cp -r packages/skill ~/.claude/skills/synoptic

# 使い方
/synoptic path/to/document.pdf
```

### 方法2: GUIビューア（Web）

```bash
cd packages/viewer
pnpm install
pnpm dev
# http://localhost:3000 を開く
```

## 仕組み

```
PDFドキュメント
    │
    ▼
[テキスト抽出] ────→ pdftotext / PyMuPDF / pdfjs-dist
    │
    ▼
[ページ統計] ──────→ ローカル計算（APIキー不要）
    │
    ▼
[AI解析] ──────────→ Claudeが構造・引用・関係性を分析
    │
    ▼
[可視化] ──────────→ HTMLレポート (Skill) またはインタラクティブGUI (Viewer)
```

## 機能

- **構造ツリー** — 階層的なセクション見出しの展開・折りたたみ表示
- **情報ヒートマップ** — ページごとの情報密度を可視化、図表の検出機能付き
- **引用マップ** — 引用回数とページ位置を表示するリファレンスカード
- **関係性グラフ** — セクション間の依存関係を示す有向グラフ
- **要約** — AI生成による全体要約・セクション別要約・キーワード抽出

## ロードマップ

| バージョン | 機能 | ステータス |
|-----------|------|-----------|
| v0.1 | Claude Code Skill — PDF → HTMLレポート | ✅ リリース済 |
| v0.2 | GUIビューア — インタラクティブ編集・エクスポート | ✅ リリース済 |
| v0.3 | 画像エクスポート — 各タブのPNG/SVG出力 | 📋 計画中 |
| v0.4 | フルNext.jsアプリ — PDFビューア + インライン編集 | 📋 計画中 |
| v0.5 | URL共有 — リンクで可視化レポートを共有 | 📋 計画中 |

## コントリビューション

開発環境のセットアップとガイドラインについては [CONTRIBUTING.md](./CONTRIBUTING.md) を参照してください。

## ライセンス

[MIT](./LICENSE)

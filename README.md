# Particle Museum 5.0

1,000点の粒子・数理・幾何学・自然現象・UI表現を収録するブラウザ作品集です。

## 公開版

- [Particle Museum 5.0](https://teaaodex.github.io/particle-museum/)

作品HTMLは必要時に個別ファイルから読み込むストリーミング方式です。アプリ本体は `index.html` に一本化し、旧ストリーミングURLからも同じアプリを開けます。サムネイルは外部JPEGです。

## ローカル実行

リポジトリのルートで `python3 -m http.server 8000` を実行し、ブラウザで http://localhost:8000/ を開きます。

## PWA・オフライン利用

HTTPSまたはlocalhostで開き、ブラウザーのインストール／ホーム画面追加メニューからアプリとして利用できます。「設定」→「データとストレージ」→「全作品の自動保存」を有効にすると、最大1,000作品を端末に保存します。保存状況が完了してからオフラインで利用してください。保存可能量はブラウザーと端末の空き容量に依存します。

## 構成

- `index.html`: ストリーミング方式のアプリ本体
- `library/PM-000001/index.html` ～ `library/PM-001000/index.html`: 個別作品の正本
- `thumbnails/`: 作品のJPEG画像
- `catalog-manifest.json`: カタログ構築用一覧
- `tools/`: 生成・検証スクリプト

## 検証

Node.jsで `node tools/validate-syntax.mjs` と `node tools/validate-catalog.mjs` を実行できます。ブラウザ試験には Playwright 1.51.1 と Chromium が必要です。GitHub Actionsで構文・カタログ整合性・全作品の基本動作・代表作品のギャラリー操作を検証します。

数理・自然現象を題材とする作品には視覚的な近似表現が含まれます。全作品の科学的精度、描画品質、全パラメーターの動作は保証されません。

現在は5.0正式公開に向けた検証段階です。

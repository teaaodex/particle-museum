# Particle Museum 5.0

1,000点の粒子・数理・幾何学・自然現象・UI表現を収録するブラウザ作品集です。

## 公開版

- [通常版](https://teaaodex.github.io/particle-museum/)
- [ストリーミング版](https://teaaodex.github.io/particle-museum/index-streaming.html)

通常版は作品HTMLをカタログに埋め込み、ストリーミング版は必要時に個別HTMLを読み込みます。両版のサムネイルは外部JPEGです。

## ローカル実行

リポジトリのルートで `python3 -m http.server 8000` を実行し、ブラウザで http://localhost:8000/ を開きます。

## 構成

- `library/PM-000001/index.html` ～ `library/PM-001000/index.html`: 個別作品の正本
- `thumbnails/`: 作品のJPEG画像
- `catalog-manifest.json`: カタログ構築用一覧
- `tools/`: 生成・検証スクリプト

## 検証

Node.jsで `node tools/validate-syntax.mjs` と `node tools/validate-catalog.mjs` を実行できます。ブラウザ試験には Playwright 1.51.1 と Chromium が必要です。GitHub Actionsで構文・カタログ整合性・全作品の基本動作・代表作品のギャラリー操作を検証します。

数理・自然現象を題材とする作品には視覚的な近似表現が含まれます。全作品の科学的精度、描画品質、全パラメーターの動作は保証されません。

現在は5.0正式公開に向けた検証段階です。

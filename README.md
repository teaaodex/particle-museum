# Particle Museum 5.0

1,000点の粒子・数理・幾何学・自然現象・UI表現を収録するブラウザ作品集です。

## 公開版

- [Particle Museum 5.0](https://teaaodex.github.io/particle-museum/)

作品HTMLは必要時に個別ファイルから読み込むストリーミング方式です。アプリ本体は `index.html` に一本化し、旧ストリーミングURLからも同じアプリを開けます。サムネイルは外部JPEGです。

## ローカル実行

リポジトリのルートで `python3 -m http.server 8000` を実行し、ブラウザで http://localhost:8000/ を開きます。

## PWA・オフライン利用

HTTPSまたはlocalhostで開き、ブラウザーのインストール／ホーム画面追加メニューからアプリとして利用できます。iPhone/iPadではSafariの共有メニューから「ホーム画面に追加」し、追加したアプリを起動してから保存してください。Safari本体とホーム画面アプリの保存領域は共有されない場合があります。

「設定」→「データとストレージ」→「全作品の自動保存」を有効にすると、確認後に最大1,000作品を端末へ保存します。iPhone/iPadではアプリを前面で開いたまま保存完了を待ってください。バックグラウンドではOSが処理を中断するため、戻ったときに未保存作品を再開します。保存状況・サイト使用量・保持状態を同じ画面で確認でき、保存済みデータの削除もできます。ブラウザーや端末の空き容量によっては保存データが消去される場合があります。

## 構成

- `index.html`: ストリーミング方式のアプリ本体
- `library/PM-000001/index.html` ～ `library/PM-001000/index.html`: 個別作品の正本
- `thumbnails/`: 作品のJPEG画像
- `catalog-manifest.json`: カタログ構築用一覧
- `tools/`: 生成・検証スクリプト

## 検証

Node.jsで `node tools/validate-syntax.mjs` と `node tools/validate-catalog.mjs` を実行できます。ブラウザー試験には Playwright 1.51.1 と Chromium/WebKit が必要です。GitHub Actionsで構文・カタログ整合性・全作品の基本動作・Chromium/WebKitでのオフライン動作を検証します。iPhone/iPad実機確認項目は `docs/pwa-ios-testing.md` を参照してください。

数理・自然現象を題材とする作品には視覚的な近似表現が含まれます。全作品の科学的精度、描画品質、全パラメーターの動作は保証されません。

現在は5.0正式公開に向けた検証段階です。

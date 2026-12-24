# Particle Museum 5.0 STEP 4 開発用パッケージ
既存作品の再アップロードは不要です。
このZIPは開発用モジュール一式であり、公開用の完成版ではありません。
既存 index.html、library/ の作品は上書きしないでください。
品質制御マニフェストは空です。静的監査だけで対応作品を登録しないでください。
GitHubに置く場合は独立した開発用ディレクトリ（例: development/quality/）に展開してください。
通常版・ストリーミング版への接続と実ブラウザ検証は未完了です。
単体試験: node --test *.test.mjs
監査試験: python -m unittest particle_museum_quality_audit_test

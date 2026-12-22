# USAGI.NETWORK

書庫の各室を静的な HTML と UN/Linux のアプリとして生成する。Web 用の入力はこのツリーに収録している。楽曲や MV の原盤は不要。

## ビルド

Windows x64、Node.js 24.24.0、Rust 1.100.1、rust-docs、aarch64-unknown-linux-musl と wasm32-unknown-unknown の標準ライブラリーを使用。新しい作業ディレクトリーで実行する。

```sh
npm ci --ignore-scripts
npm ci --prefix experiments/un-linux --ignore-scripts
npm run build -- --fetch
npm run preview
```

[ローカルプレビュー](http://127.0.0.1:4223/) はループバック限定。音盤室や映写室では外部サービスに接続する。

--fetch は不足している対応ソースを取得する。手元に保管した原本を使う場合は UN_SOURCE_CACHE で保管ディレクトリーを指定し、--fetch を省く。対象は experiments/un-linux/phase/sources.lock.json の files のうち同梱の alpine-busybox 以外の3件。長さと SHA-256 を確認してから使用する。npm と Cargo の依存関係にもキャッシュまたは接続が必要。

配信対象は experiments/un-linux/.build/phase5-rc5p/candidate/ の中身だけ。同階層の manifest.json は照合用、rollback は旧サイトの復帰試験用。既存出力の再検査は node build.mjs --verify を使う。再生成には別の作業ディレクトリーを使う。

## 構成

- baseline は旧版の経路、画像、配布物、メタデータと比較用の基準。
- src/content/essays は公開随筆。変更時には tty2 の公開対象とハッシュも確認する。
- experiments/un-linux/inputs は収蔵目録、解析済みの波形・軌跡、語彙、画像、権利資料。UN_SITE_DATA で検証用の更新データ一式を指定できる。
- experiments/un-linux/phase は各室と組み立て処理、atrium は円窓、読書、演奏、端末。vendor/un-uit に利用したスタイルとライセンスを収録。

利用条件は [NOTICE.md](NOTICE.md) を参照。
## 開館前の確認

依存を導入した新しい作業ツリーで `node scripts/rehearse.mjs` を実行すると、通常版のビルドと検査に続いて復帰用の `recovery/` と照合用の `recovery.sha256.json` を作る。復帰用には旧版とともに、直前のAtom、静的な奥付、対応ソース、技術書の本文と音例を残す。配信先を変更する処理は含まない。

更新時は `node scripts/rehearse.mjs 新しいデータのディレクトリー 前回のデータのディレクトリー` の順で指定する。どちらも assets/data と同じ階層構造の8件が必要。取得時刻、作品の定義、最新の活動、日誌の再集計結果を検査してからビルドする。日誌の生成時刻だけを更新して古いデータを再利用しない。作品や素材の変更を伴う場合は入力を別途見直す。

楽曲ファイルはWebの配信物に含めない。音楽用リポジトリーは usagi/un-music-releases。リンク先を確認するまで配布タグを未設定に保つ。

## 利用条件

このサイト独自のプログラム（Rust、JavaScript、CSS、汎用マークアップ、ビルド処理）は MIT ライセンスで提供する。コードに収録した文章や図、楽曲、映像、ロゴ、意匠、データにはそれぞれの利用条件がある。第三者の著作物には各権利者の表示が適用される。既に公開した版の許諾は維持する。

[MIT 全文](LICENSE) ／ [作品別の権利表示](NOTICE.md)

## Pages の運用

公開単位は `experiments/un-linux/.build/phase5-rc5p/candidate` の中身だけ。独自ドメインは同梱の CNAME を使用する。Pages で GitHub Actions を配信元に選び、ワークフローは main の Atrium Pages のみを使用する。リポジトリー変数 `ATRIUM_MODE` が空なら main 更新時も検査だけを行う。

| 目的 | ATRIUM_MODE | 操作 |
| --- | --- | --- |
| 同梱原稿を検査 | 任意 | verify |
| 外部情報を含めて検査 | 任意 | sync |
| 初回の配信 | opening | open |
| 通常の配信 | live | main 更新時、6時間ごと、または publish |
| 更新を止める | hold | 実行中の処理が終わったことも確認 |
| 旧版と奥付を戻す | hold | restore |

取得には Twitch の TWITCH_CLIENT_ID と TWITCH_CLIENT_SECRET、YouTube の YOUTUBE_API_KEY と YOUTUBE_CHANNEL_ID をシークレットに設定する。GitHub の公開リリースと SoundCloud の公開 RSS も参照する。辞書と画廊の素材・製品の定義は原稿と一緒に審査する。定期実行で取得時刻しか変わらなければ配信を省く。取得失敗や不整合時は以前の配信を維持する。

open と sync は同梱データから始める。open の成功後に live に変更する。通常時は直近の配信成功時の入力と比較する。初回や原稿の定義変更に伴う基準の作り直しは、前回分と照合したうえで sync、opening と open の順に行う。再実行は古いジョブを再利用せず main の最新から起動する。

復帰用の差分と照合値、公開データは Actions の atrium-state に60日間保持する設定。直近の成功分を保管し、期限前に必要なら publish で更新する。restore は同じ baseline と固定ソースが必要で、復元結果が記録と違えば停止する。復帰後は hold のまま点検し、復旧時は live に戻して publish を実行する。手元に完全な復帰版を残す場合は、同じ版のチェックアウトで atrium-state の内容を previous に展開し、`node scripts/edition.mjs restore` を実行して recovery を保管する。

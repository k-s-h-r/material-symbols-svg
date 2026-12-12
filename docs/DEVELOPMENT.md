# 開発ガイド

この文書は、リポジトリを更新する開発者向けの手順をまとめたものです。利用者向けの import 例や API はルート `README.md` と各パッケージの `README.md` を参照してください。

## 前提

- Node.js 16 以上
- `pnpm`
- ESM 前提の TypeScript 実行環境として `tsx` を使用

## 初期セットアップ

```bash
pnpm install
pnpm run build
```

初回は `pnpm run build` を実行して、生成されるアイコンソースと配布物を揃えます。

## 主要コマンド

```bash
# 開発用ビルド（アイコン数を絞る）
pnpm run build:dev

# 本番ビルド
pnpm run build

# フレームワーク別ビルド
pnpm run build:react
pnpm run build:vue

# メタデータのみ再生成
pnpm run build:metadata

# 品質チェック
pnpm run lint
pnpm test
pnpm run knip
```

## README を更新する

各パッケージの導入手順や設定例は、該当する README を直接編集します。`<!-- generated:... -->` で囲まれた部分は自動生成されます。共通の import 例や Props の説明は [readme-guide.md](../scripts/templates/readme-guide.md)、パッケージごとの差分やリンクは [generate-readmes.ts](../scripts/generate-readmes.ts) で変更します。

Node.js 24 で以下を実行します。すでに `pnpm run build` を実行している場合は、最初の2行を省略できます。

```bash
pnpm run build:dev
pnpm run build:metadata
pnpm run generate:readmes
pnpm run check:readmes
```

`update:icons` はアイコン数を `packages/metadata/icon-index.json` から集計して README に反映します。CI では生成結果に差分がないか、表とコード例の import がビルド済みパッケージで解決できるかを確認し、metadata の JavaScript 例も実行します。

<a id="dev-imports"></a>

## 開発時のアイコン読み込みを確認する

Node.js 24 で次のコマンドを実行します。配布時と同じ全件ビルドを使います。

```bash
pnpm run build
pnpm run check:dev-imports
```

各パッケージで、アイコンを1個と10個使う場合を比較します。`root` はパッケージ直下からの名前付き import、`deep` は `icons/home` などからの個別 import です。ケースごとに新しい Node.js プロセスで開発サーバーを起動します。

- `Used` は指定したアイコン数、`Loaded` は処理したアイコンのファイル数、`Unused` はそのうち指定していないファイル数です。
- どちらの方式でも指定したファイルが欠けると失敗します。`deep` では未使用ファイルを読み込んだ場合も失敗します。`root` は比較用なので未使用ファイルの数を表示します。
- `Time (ms)` はサーバー初期化後の初回読み込み時間です。各ケース1回の参考値で、合否には使いません。

React、Vue、Solid、Svelte、Astro は Vite の開発用 SSR で対象パッケージを `ssr.noExternal` に指定し、変換とモジュールの評価を計測します。

React Native は Metro の iOS 開発設定で依存関係の解決と変換を計測します。アイコンの処理に絞るため、`react` と `react-native-svg` は空のモジュールに置き換えます。計測後に esbuild で名前付き import が解決できることも確認します。

計測範囲が異なるため、同じパッケージ内で比較してください。このチェックはブラウザーや端末での描画、HMR を計測しません。保存から更新までの時間は次の手順で測ります。

プルリクエストの CI では `pnpm run build:dev` と `pnpm run check:dev-imports --smoke` を実行します。10個のうち1個と5個を使い、意図しない読み込みを検出します。GitHub Actions で CI を手動実行すると全件版を確認できます。

<a id="hmr"></a>

## 全パッケージで保存後の更新時間を測る

Node.js 24 と Google Chrome を使います。ベンチマーク用の依存を通常のワークスペースから分けているため、リポジトリのルートで次の手順を実行します。

```bash
pnpm run build
pnpm --dir benchmarks/hmr install --ignore-workspace --frozen-lockfile --ignore-scripts
pnpm run bench:hmr
```

特定のパッケージだけを測る場合は `pnpm run bench:hmr react vue` のように指定できます。対象は `astro`、`react`、`react-native`、`solid`、`svelte`、`vue` です。Next.js は[専用のコマンド](#next-hmr)で計測します。

各条件で新しいアプリと開発サーバーを使い、順番を入れ替えて5回ずつ試します。`none` はアイコンなし、`root` はパッケージ直下から10個、`deep` は同じ10個を個別に読み込みます。いずれもサーバーの起動時間は含みません。

| 項目 | 操作 |
| --- | --- |
| `initial` | 開発サーバーへ初めてアクセスする |
| `first` | アイコンを使うファイルの文言を初めて変更する |
| `text` | 同じ文言をもう一度変更する |
| `icon` | 10個目の ArrowForward を別のアイコンに差し替える。試行ごとに Add、Edit、Mail、Delete、Download を使う |

React、Solid、Svelte、Vue は Vite 8 と各フレームワークのプラグインを使います。Astro は `astro dev` 相当の API で `.astro` ページを配信します。配布パッケージ内の `icon.astro` を変換するため、`vite.ssr.noExternal` に `@material-symbols-svg/astro` を指定します。

Svelte では `deep-excluded` も測ります。個別 import は `deep` と同じで、Vite の `optimizeDeps.exclude` に `@material-symbols-svg/svelte` を指定します。[設定例](../packages/svelte/README.md#vite-configuration)も参照してください。

ブラウザーではページ遷移開始またはファイル書き込み開始から、文言と全アイコンの SVG のクラス名とパスを Chrome の DOM で確認するまでを測ります。フレームごとに確認するので、数ミリ秒の差は区別できません。`performance.timeOrigin` が変わった編集は `reloads` に記録します。再読み込みがあればその時間も含みます。例外が発生した試行は `errors` に操作名と内容を記録します。ページの再読み込みや例外から復帰した時間を、通常の HMR の所要時間と混同しないでください。

React Native では Metro の iOS 開発用バンドルを HTTP で受け取るまでを `initial` とします。編集時は書き込み開始から、変更した内容を含む差分が WebSocket に届くまでを測ります。`deep` の差し替えでは新しいモジュールの追加も確認します。`react` と `react-native-svg` は空のモジュールに置き換えます。端末への転送、JavaScript の実行、画面の描画は含みません。

結果はミリ秒単位の中央値と最小・最大値で表示し、各試行を `tmp/hmr-<パッケージ名>.json` に保存します。GitHub Actions で「Development performance」を手動実行すると、全パッケージと Next.js の比較表が Summary に、JSON がアーティファクトに出力されます。ローカルの参考値は [README](../README.md#development-performance) にあります。

<a id="next-hmr"></a>

## Next.js で保存から画面更新までの時間を測る

Node.js 24 と Google Chrome を使います。ベンチマーク専用の依存は通常のワークスペースから分けています。リポジトリのルートで実行してください。

```bash
pnpm run build:react
pnpm --dir benchmarks/hmr install --ignore-workspace --frozen-lockfile --ignore-scripts
pnpm run bench:next-hmr
pnpm run bench:next-hmr --webpack
```

最初の計測は Turbopack、次は webpack を使います。App Router のクライアントコンポーネントを編集し、ヘッドレス Chrome で更新を確認します。毎回、新しいアプリと開発サーバーを使い、順番を変えて各条件を5回ずつ試します。

| 条件 | アイコン | `experimental.optimizePackageImports` |
| --- | --- | --- |
| `none` | なし | 指定なし |
| `root` | ルートから10個 | 指定なし |
| `optimized` | ルートから10個 | `['@material-symbols-svg/react']` |
| `deep` | 個別パスから10個 | 指定なし |

`initial` はページへのアクセス開始から React の初期化と SVG の確認までの時間です。`first` と `text` は1回目と2回目の文言編集、`icon` は10個目のアイコンの import と JSX を差し替える編集です。

編集はファイルの書き込み開始から、変更した文言と全アイコンの SVG を DOM で確認するまでを測ります。描画フレームごとに確認するため、数ミリ秒の差は区別できません。ページの再読み込みやボタンの状態消失はエラーになります。`jsBytes` は初期化時点で `initiatorType` が `script` のリソースの展開後サイズです。`link` による先読みは含みません。

結果は中央値と最小・最大値で表示します。各試行は `tmp/next-hmr-turbopack.json` と `tmp/next-hmr-webpack.json` に保存します。GitHub Actions の「Development performance」では、バンドラーごとに結果を保存します。

## 生成物の扱い

このリポジトリでは、アイコン本体のソースはビルド時に生成します。普段手で編集するのは、主にテンプレート・スクリプト・共通型です。

### 手で編集する場所

- `scripts/*.ts`
- `scripts/templates/*.ts`
- `packages/react/src/createMaterialIcon.ts`
- `packages/react/src/types.ts`
- `packages/vue/src/createMaterialIcon.ts`
- `packages/vue/src/types.ts`
- `metadata/*.json`

### ビルドで生成される場所

- `packages/react/src/icons/**`
- `packages/react/src/rounded/**`
- `packages/react/src/sharp/**`
- `packages/vue/src/icons/**`
- `packages/vue/src/rounded/**`
- `packages/vue/src/sharp/**`
- `packages/*/dist/**`
- `packages/metadata/paths/*.json`
- `packages/metadata/icon-index.json`
- `packages/metadata/removed-icons.json`

## 開発モード

`build:dev` は 10 個の代表アイコンだけを生成します。制御は `scripts/dev-icons.ts` に集約されています。

- 有効条件: `NODE_ENV=development` または `ICON_LIMIT=true`
- 目的: 生成時間とメモリ使用量を抑えること

必要なら個別に次のように実行できます。

```bash
NODE_ENV=development pnpm run build:react
ICON_LIMIT=true pnpm run build:vue
```

## スクリプト構成

### アイコン生成

- `scripts/generate-icons.ts`
  - `metadata/icon-catalog.json` と `metadata/removed-icons.json` を元に、各パッケージ向けのアイコンソースを生成する
- `scripts/generate-exports.ts`
  - `w100` から `w700`、`icons/*`、`rounded/*`、`sharp/*` の export を生成する
- `scripts/templates/react-template.ts`
- `scripts/templates/vue-template.ts`
  - 生成されるコンポーネントのテンプレート

### メタデータ生成

- `scripts/generate-metadata.ts`
  - `packages/metadata/paths/*.json`、`packages/metadata/icon-index.json`、`packages/metadata/removed-icons.json` を生成する
- `scripts/update-metadata.ts`
  - upstream の差分を取得し、`metadata/icon-catalog.json`、`metadata/removed-icons.json`、`metadata/update-history.json` を更新する
- `scripts/generate-search-terms-full.ts`
- `scripts/generate-search-terms-incremental.ts`
  - OpenAI API を使って検索語を生成する
- `scripts/categorize-icons.ts`
  - 新規アイコンのカテゴリ分類を補助する

### リリース

- `scripts/update-upstream-deps.ts`
  - `@material-symbols/svg-*` の依存バージョンを更新する
- `scripts/bump-version.ts`
  - 全パッケージの version と update history のリリース版を更新する
- `scripts/prepare-release.ts`
  - version bump と `CHANGELOG.md` の確定だけを行う
- `scripts/release.ts`
  - ローカル公開用に build、commit、tag、push、publish をまとめて行う
- `scripts/release-publish.ts`
  - GitHub Release と npm publish を実行する

## アイコン更新フロー

通常は次の順序です。

```bash
pnpm run update:upstream-deps
pnpm i --lockfile-only --no-frozen-lockfile
pnpm i --frozen-lockfile
pnpm run sync:upstream
pnpm run build:metadata
pnpm run generate:search-terms
pnpm run build:metadata
pnpm run lint
pnpm run build
```

一括実行したい場合は `pnpm run update:icons:auto` を使います。

### `OPENAI_API_KEY` がある場合

- `generate:search-terms` が全体の検索語を更新する
- `sync:upstream` は新規アイコンに対して増分の検索語生成とカテゴリ分類を試みる

### `OPENAI_API_KEY` がない場合

- `pnpm run update:icons` は失敗する
- AI 処理を抜くなら `pnpm run sync:upstream` と `pnpm run build:metadata` を個別に実行する

## ディレクトリの見方

```text
metadata/
  icon-catalog.json        上流同期後の正規カタログ
  search-terms.json        検索語
  update-history.json      更新履歴
  source/                  upstream 取得結果

packages/react/
  src/                     共通コード + 生成アイコン
  dist/                    配布物

packages/vue/
  src/                     共通コード + 生成アイコン
  dist/                    配布物

packages/metadata/
  icon-index.json          配布用メタデータ
  removed-icons.json       配布用削除済みアイコンメタデータ
  paths/*.json             配布用 path データ
  update-history.json      配布用履歴
```

## トラブルシューティング

### メモリ不足

```bash
NODE_OPTIONS="--max-old-space-size=4096" pnpm run build
```

`build:react` と `build:vue` の内部では Rollup によりさらに大きいメモリ上限を指定しています。

### upstream 同期が失敗する

- ネットワーク到達性
- `raw.githubusercontent.com`
- npm からの upstream version 解決

を先に確認してください。

### 生成物が欠ける

- `pnpm run build:metadata`
- `pnpm run build:react`
- `pnpm run build:vue`

を順に再実行して、どの段階で欠けるかを切り分けます。

## 関連文書

- `docs/RELEASE_MANAGEMENT.md`
- `docs/RELEASE_MANAGEMENT_REFERENCE.md`

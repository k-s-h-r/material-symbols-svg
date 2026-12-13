# 可変 Material Symbols の SVG 生成

太さ、塗り、太さの微調整、光学サイズを指定して、SVG の `d` を生成する試作です。既存の公開パッケージやルートのビルドには組み込んでいません。

- [ブラウザで開ける静的 HTML](react/static-icons.html) では、既存の React 版、Lucide、可変アイコンの3つを比較できます。ファイルを保存するとオフラインで開けます。
- [容量と描画精度のレポート](REPORT.md) によると、単体の平均は gzip 後1,494バイトです。全アイコンで共有する復元処理は別途2,344バイトです。
- [初期の調査](baseline/study.md) には、既存の静的 SVG と可変フォントから生成したパスの差を記録しました。全件をそのまま置き換えた場合、見た目に差が出る図柄があります。

## すぐに試す

以下の例はリポジトリのルートから始めます。サンプル6種類と3スタイルが入っているので、Node.js だけで実行できます。

```sh
cd experiments/variable-symbols
node smoke.mjs
node example.mjs > favorite.svg
```

```js
import favorite from './icons/outlined/favorite.mjs'
import mail from './icons/rounded/mail.mjs'

const d = favorite({ weight: 350, fillAmount: 0.5, grade: 25, opticalSize: 24 })
const envelope = mail({ weight: 540, fillAmount: 1 })
```

`viewBox="0 -960 960 960"` の SVG に `<path fill="currentColor">` を置き、`d` 属性に戻り値を設定します。色は SVG の `fill`、実際の表示寸法は幅と高さで指定してください。

| オプション | フォントの軸 | 範囲 | 初期値 |
| --- | --- | ---: | ---: |
| `weight` | wght | 100〜700 | 400 |
| `fillAmount` | FILL | 0〜1 | 0 |
| `grade` | GRAD | −50〜200 | 0 |
| `opticalSize` | opsz | 20〜48 | 48 |

1アイコン、1スタイルにつき1ファイルです。サンプルは `add`、`home`、`mail`、`favorite`、`pull_request`、`handshake` で、各アイコンに `outlined`、`rounded`、`sharp` があります。[共通コード](icons/runtime.mjs) は最初の呼び出しで座標を復元し、直近の1設定の結果を保持します。実行時にフォントや外部ライブラリを読み込む必要はありません。

- 小数を指定できます。範囲外や数値以外の値には `RangeError` が発生します。
- 元フォントの光学サイズの初期値は24です。既存の SVG に近づけるため、この試作では48を使います。
- 約0.99の塗りで別の字形に切り替わるアイコンがあります。アニメーション時は軸の値を変えて再計算してください。
- 最も細い設定では24pxで `title` や `timer_1` が消える場合があります。元のフォントで生成した輪郭でも確認した現象です。

## React から静的 HTML を出力する

`experiments/variable-symbols` で実行します。React 用の依存関係はこの例の中にだけインストールします。

```sh
cd react
npm ci --ignore-scripts
node render.mjs
cmp out/static-icons.html static-icons.html
cd ..
```

[render.mjs](react/render.mjs) は `@material-symbols-svg/react` 0.19.4 と `lucide-react` 1.91.0、試作の関数を使う小さなコンポーネントを React 18.2.0 の `renderToStaticMarkup` で描画します。出力はパスを埋め込んだ HTML です。静的な表示にブラウザ側の JavaScript は不要です。クライアントで軸の値を変えて再計算する場合は JavaScript が必要です。

任意の表示テストは `react/` 内で `python3 verify.py` を実行します。Python 版 Playwright、Pillow 13、`/usr/bin/chromium` が必要です。ネットワークと JavaScript を無効にし、幅375pxと1,000pxで3つのパスが描画されるかを確認します。

## 全3,949種類を3スタイルで生成する

以下はすべて `experiments/variable-symbols` で実行します。Python 3.13、Node.js 24、pnpm 11で確認しました。

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python fetch_fonts.py
python build.py
node smoke.mjs
```

[取得スクリプト](fetch_fonts.py) は [配信URLとSHA-256](sources.json) を使って、Google Material Symbols 2.989 の3つの WOFF2 を確認します。すでに同じファイルが手元にあれば、このディレクトリに置いて使えます。フォント本体とサンプル以外の生成物は Git の対象外です。

[変換スクリプト](build.py) はこのフォントに特化しています。通常は `icons/` に出力し、同名モジュールを上書きします。`python build.py --sample --dest build/sample` で6種類だけ別の場所にも生成できます。[catalog.json](catalog.json) は [Google Fonts のカタログ](https://fonts.google.com/metadata/icons?key=material_symbols&incomplete=true) から v0.19.4 の対象名と文字コードを抽出したものです。

## 計測を再現する

全件を生成後、次のコマンドを実行します。ルートのワークスペースと分けて依存関係を管理しています。

```sh
pnpm --ignore-workspace --dir tests install --frozen-lockfile --ignore-scripts
mkdir -p build
node tests/export.mjs favorite outlined wght=350 FILL=0.5 GRAD=25 opsz=24 > build/reference.svg
node tests/check.mjs --sample
node tests/check.mjs
node tests/size.mjs
python tests/subset-size.py
node tests/timing.mjs
```

`tests/export.mjs` は元フォントから直接 SVG を取り出します。`tests/check.mjs` は、この方法で得た輪郭と各モジュールの出力を比較します。5種類の詳細テストは96pxで6,000件、全件テストは24pxで82,929件です。結果の設定列の順番は wght、FILL、GRAD、opsz です。

`tests/size.mjs` は各ファイルのサイズを `sizes.csv` に、集計とバンドル結果を `sizes.json` に出力します。`tests/subset-size.py` は同じアイコンを収録したフォントのサイズを調べるので、必ず計測後に実行してください。`tests/timing.mjs` はパスの生成時間を測定します。

結果はこのディレクトリに生成します。[記録済みの結果](results/) と [以前の方式の再現手順](baseline/README.md) も参照してください。元データの権利表示は [NOTICE](NOTICE) と [LICENSE](LICENSE) に記載しています。

# 初期の比較を再現する

[初期調査](study.md) と [比較結果](results/) を収録しています。現行の圧縮方式は [親ディレクトリ](../README.md) にあります。

親ディレクトリの手順で Python 環境、フォント、`tests/` の依存関係を準備し、次のコマンドを実行します。追加で `@material-symbols/svg-*` 0.51.0 の7ウェイト等をダウンロードします。

```sh
cd baseline
pnpm --ignore-workspace install --frozen-lockfile --ignore-scripts
node check.mjs
node matrix.mjs
python extract.py
node probe.mjs
node payload.mjs
node make.mjs
node verify.mjs
node timing.mjs
node react-check.mjs ../../..
```

- `check.mjs` は光学サイズと変換ライブラリの影響を、`matrix.mjs` は全ウェイトで既存 SVG との画素差を調べます。比較対象の名前表 `names.codepoints` は [Google のリポジトリ](https://github.com/google/material-design-icons/tree/master/variablefont) の Git blob `00d0111f220582144a76a352fd62d62b7e421e70` です。
- `extract.py` が5種類の中間座標を展開します。`probe.mjs` と `payload.mjs` が描画と容量を比較し、`make.mjs` が2軸と4軸のモジュールを生成します。`verify.mjs` の比較結果は [previous.json](../results/previous.json) で確認できます。
- `react-check.mjs` は指定されたリポジトリの React 実装を使い、静的な出力に不要なデータが残らないか調べます。
- 任意で `python chromium-check.py` を実行すると、`probe.mjs` が出力した4件の例を Chromium で比較できます。Python 版 Playwright と `/usr/bin/chromium` が必要です。

生成物はこのディレクトリに出力され、記録済みの `results/` には書き込みません。

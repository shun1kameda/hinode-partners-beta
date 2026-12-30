# 日の出パートナーズ コーポレートサイト（リニューアル版）

旧サイト（リポジトリ直下の `index.html`、`src/`、`scripts/`）には手を入れていません。新サイトはこの `site/` の中だけで完結します。

## 作り方

```
cd site
npm install
npm run build        # dist/ に本番用を出力（リンクは / 終わり）
npm run preview      # dist/ をダブルクリックでも開ける形（.../index.html リンク）で出力
npm run fonts        # 文言を変えたあとに実行。使っている文字だけのフォントを作り直す
npm run images       # assets/img/src → assets/img/out（WebP/AVIF）
npm run check        # 公開前チェック（先に npm run preview）。結果は audit/check-report.md
```

- 文言はすべて `content/site.mjs`（旧サイトから機械抽出した `content/legacy.json` を参照）。ページの構造は `templates.mjs`、見た目は `src/styles/main.css`、動きは `src/js/main.js`。
- `audit/lock/*.txt` は旧サイトの本文。`npm run check` が「旧サイトの文が新サイトに一字一句あるか」を照合します。意図して外した文は `audit/dropped.json` に理由つきで記録。
- 新しく足した文言の一覧は `node tools/newtext.mjs` → `audit/new-text.md`。

## 公開のしかた（承認後に実施）

GitHub Pages は main ブランチの直下を配信しています。公開は次の1コミットで行います。

1. `node build.mjs --out ..` でリポジトリ直下に出力（`index.html`、`services/` などが置き換わる。`CNAME` は `hinode.partners` のまま）。
2. main へマージ。旧URL（`/#ma` など）は新URLへ自動で転送されます。

## 元に戻すとき

公開コミットを `git revert` して main に push すれば、旧サイトに戻ります（旧サイトのファイルは削除しないため）。

---
layout: ../../layouts/Article.astro
title: "フォントの利用検討とライセンスの調査"
description: "Space Groteskを自分のサイトから配信できるか調べ、SIL Open Font License 1.1の概要とAstroでの利用手順をまとめました。"
date: "2026-12-19"
tags: [Astro, CSS, フォント]
---

ブログ「frain's inventory」のロゴには、Google Fontsの [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk)（Bold、700）を選びました。

# 自分のサイトから配信してもいいか

**Space Groteskは、著作権表示とライセンス全文を添えて、自分のサイトから配信できます。** 今回はフォントファイルと同じディレクトリに、両方を収めた `OFL.txt` を置きます。

CSSの `@font-face` を使うと、閲覧者のブラウザがサイトからフォントファイルを取得します。このため、ロゴへの利用に加えて、公開リポジトリにファイルを置き、GitHub Pagesから再配布できるかも確認しました。

実際に使うファイルは [FontsourceのSpace Grotesk 5.3.1](https://www.npmjs.com/package/@fontsource/space-grotesk/v/5.3.1) から入手しました。同梱の `LICENSE` を [Google FontsのOFL.txt](https://github.com/google/fonts/blob/main/ofl/spacegrotesk/OFL.txt) と照合すると、どちらも **SIL Open Font License 1.1（OFL）** で、次の著作権表示が記載されていました。

> Copyright 2020 The Space Grotesk Project Authors (https://github.com/floriankarsten/space-grotesk)

# SIL Open Font License 1.1の概要

OFLはフォントの利用、埋め込み、改変、再配布を認めています。今回のようにWebフォントを自分のサイトから配信する場合は、[ライセンス原文](https://openfontlicense.org/open-font-license-official-text/)の次の3点が関係します。

- **第1項**　フォント単体の販売は禁止されています。商用サイトで使うことはできます。
- **第2項**　配布するコピーには著作権表示とライセンスを含める必要があります。今回は同梱の `LICENSE` を内容ごと `OFL.txt` としてコピーしました。サイトのフッターに著者名を表示する義務はありません。
- **第5項**　配布するフォントには引き続きOFLが適用されます。ブログの記事やサイトのコードまでOFLに変更する必要はありません。

自分でフォントを改変して配る場合は、第3項の予約フォント名（Reserved Font Name）と、第4項の著作者名を使った宣伝に関する制限も確認します。今回はFontsourceが配布するWOFF2をそのまま使いました。

別の書体を選ぶときも、入手先とバージョンを控えて、その配布物のライセンスから確認すると判断しやすくなります。

# Astroでロゴだけに適用する

本文と見出しは端末の日本語ゴシック体、コードは `monospace` のままです。ロゴに必要なラテン文字の太字（700）だけを用意します。

## フォントとライセンスを一緒に置く

プロジェクトのルートで次のコマンドを実行します。パッケージは一時ディレクトリに取得するので、サイトの依存関係には追加されません。

```sh
tmp=$(mktemp -d)
npm install --prefix "$tmp" --ignore-scripts @fontsource/space-grotesk@5.3.1

src="$tmp/node_modules/@fontsource/space-grotesk"
dest="public/fonts/space-grotesk"
mkdir -p "$dest"
cp "$src/files/space-grotesk-latin-700-normal.woff2" "$dest/"
cp "$src/LICENSE" "$dest/OFL.txt"
```

Astroは [public ディレクトリ](https://docs.astro.build/ja/basics/project-structure/#public) の中身をそのままビルド先にコピーします。このサイトはドメイン直下にあるので、CSSのURLは `/fonts/` から始まります。

## ブログのヘッダーに指定する

`BlogHeader.astro` のロゴ用リンクに `class="logo"` を付け、同じコンポーネントの `<style>` に次のCSSを書きます。

```css
@font-face {
  font-family: "Space Grotesk";
  src: url("/fonts/space-grotesk/space-grotesk-latin-700-normal.woff2")
    format("woff2");
  font-weight: 700;
  font-display: swap;
}

.logo {
  font-family: "Space Grotesk", sans-serif;
  font-weight: 700;
}
```

最初の `700` は「このファイルは太字」、次の `700` は「この要素で太字を使う」という指定です。`swap` にしておくと、読み込み中は代替フォントで表示され、準備ができたら切り替わります。

## ブラウザで表示を確認する

1. `npm run build` のあと、`dist/fonts/space-grotesk/` にWOFF2と `OFL.txt` が両方あるか確認します。
2. `npm run preview` で記事一覧を開きます。Chromeの開発者ツールで **Network → Font** を選び、ページを再読み込みします。フォントの取得先が自分のサイトになっていれば問題ありません。
3. ロゴの文字を選択し、**Elements → Computed → Rendered Fonts** で実際に描画した書体を調べます。

最後の確認が特に大切です。CSSに書いた `font-family` は候補のリストなので、ファイルの取得に失敗しても指定自体は残ります。ロゴに Space Grotesk が使われ、本文やコードの書体が変わっていなければ完了です。

## 参考資料

- [SIL Open Font License 1.1 原文](https://openfontlicense.org/open-font-license-official-text/)
- [SIL公式FAQ](https://openfontlicense.org/ofl-faq/)
- [Space Grotesk 開発元](https://github.com/floriankarsten/space-grotesk)
- [MDN — @font-face](https://developer.mozilla.org/ja/docs/Web/CSS/@font-face)

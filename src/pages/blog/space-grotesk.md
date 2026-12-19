---
layout: ../../layouts/Article.astro
title: "Space Groteskを自分のサイトで配信してもいい？"
description: "ブログのロゴを例に、SIL Open Font License 1.1の読み方と、AstroでWebフォントをセルフホスティングする手順をまとめる。"
date: "2026-12-19"
tags: [Astro, CSS, フォント]
---

ブログのヘッダーにある「frain's inventory」。この短い英字だけ、少しゲームのメニューらしい雰囲気にしたい。そこで選んだのが [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) の太字だ。

気になったのは、フォントを公開リポジトリに入れて、GitHub Pagesから誰でもダウンロードできる状態にしていいのか、という点だった。

**Space Groteskの場合は、著作権表示とライセンス全文を添えて、自分のサイトから配信できる。** 今回はフォントと同じディレクトリに `OFL.txt` を置くことにした。

# ロゴを見せるとき、何を配っているか

同じ見た目のロゴでも、ブラウザが受け取るファイルには違いがある。

| ロゴの作り方 | 閲覧者に届くもの |
| --- | --- |
| 文字をPNGに書き出す | 画像 |
| 文字をパスに変換してSVGにする | 図形のデータ |
| CSSの `@font-face` で表示する | テキストとフォントファイル |

上の2つは、フォントを埋め込まない限り、作ったロゴだけを渡す。今回は3つ目だ。文字をブラウザで描画するため、閲覧者にもフォントそのものが届く。そこで、**フォントの再配布条件**を調べた。

# ライセンスのどこを読んだか

まず、実際に使った [Fontsourceの配布物](https://www.npmjs.com/package/@fontsource/space-grotesk/v/5.3.1) にある `LICENSE` を開いた。冒頭の著作権表示は次のとおり。

> Copyright 2020 The Space Grotesk Project Authors (https://github.com/floriankarsten/space-grotesk)

続いて [Google Fontsにある同書体のOFL.txt](https://github.com/google/fonts/blob/main/ofl/spacegrotesk/OFL.txt) と照合した。どちらも **SIL Open Font License 1.1**。利用や埋め込み、再配布を認めたうえで、いくつか条件を設けている。

## 今回の判断に関わる条項

- **第1項**　フォント単体の販売は禁止。商用サイトで使うことはできる。
- **第2項**　配布するコピーに著作権表示とライセンスを含める。今回は同梱の `LICENSE` を内容ごと `OFL.txt` としてコピーした。サイトのフッターに著者名を表示する義務はない。
- **第5項**　配布するフォントには引き続きOFLが適用される。ブログの記事やサイトのコードまでOFLに変更する必要はない。

自分でフォントを改変して配る場合は、第3項の予約フォント名（Reserved Font Name）と、第4項の著作者名を使った宣伝に関する制限も確認する。今回はFontsourceが配布するWOFF2をそのまま使った。

別の書体を選ぶときも、入手先とバージョンを控えて、その配布物のライセンスから確認すると判断しやすい。

# Astroでロゴだけに適用する

本文と見出しは端末の日本語ゴシック体、コードは `monospace` のまま。ロゴに必要なラテン文字の太字（700）だけを用意する。

## フォントとライセンスを一緒に置く

プロジェクトのルートで次のコマンドを実行する。パッケージは一時ディレクトリに取得するので、サイトの依存関係には追加されない。

```sh
tmp=$(mktemp -d)
npm install --prefix "$tmp" --ignore-scripts @fontsource/space-grotesk@5.3.1

src="$tmp/node_modules/@fontsource/space-grotesk"
dest="public/fonts/space-grotesk"
mkdir -p "$dest"
cp "$src/files/space-grotesk-latin-700-normal.woff2" "$dest/"
cp "$src/LICENSE" "$dest/OFL.txt"
```

Astroは [public ディレクトリ](https://docs.astro.build/ja/basics/project-structure/#public) の中身をそのままビルド先にコピーする。このサイトはドメイン直下にあるので、CSSのURLは `/fonts/` から始まる。

## ブログのヘッダーに指定する

`BlogHeader.astro` のロゴ用リンクに `class="logo"` を付け、同じコンポーネントの `<style>` に次のCSSを書く。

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

最初の `700` は「このファイルは太字」、次の `700` は「この要素で太字を使う」という指定だ。`swap` にしておくと、読み込み中は代替フォントで表示され、準備ができたら切り替わる。

# ブラウザで答え合わせ

1. `npm run build` のあと、`dist/fonts/space-grotesk/` にWOFF2と `OFL.txt` が両方あるか確認する。
2. `npm run preview` で記事一覧を開く。Chromeの開発者ツールで **Network → Font** を選び、ページを再読み込みする。フォントの取得先が自分のサイトになっていればよい。
3. ロゴの文字を選択し、**Elements → Computed → Rendered Fonts** で実際に描画した書体を調べる。

最後の確認が意外と大切だ。CSSに書いた `font-family` は候補のリストなので、ファイルの取得に失敗しても指定自体は残る。ロゴに Space Grotesk が使われ、本文やコードの書体が変わっていなければ完了だ。

## 参考資料

- [SIL Open Font License 1.1 原文](https://openfontlicense.org/open-font-license-official-text/)
- [SIL公式FAQ](https://openfontlicense.org/ofl-faq/)
- [Space Grotesk 開発元](https://github.com/floriankarsten/space-grotesk)
- [MDN — @font-face](https://developer.mozilla.org/ja/docs/Web/CSS/@font-face)

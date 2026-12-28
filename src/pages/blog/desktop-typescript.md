---
layout: ../../layouts/Article.astro
title: "AstroとTypeScriptでデスクトップ風のトップページを作る"
description: "時計をドラッグし、最小化して元の位置に戻すまでの操作を、Pointer Events、CSS変数、Web Animations APIの実装から読み解きます。"
date: "2026-12-20"
tags: [Astro, TypeScript, CSS]
---

[トップページ](/)のアナログ時計を左にドラッグして、ブログの入口に少し重ねてみてください。時計の「−」を押すと、時計はタスクバーに向かって小さくなります。下の `clock` を押せば、先ほど重ねた位置に戻ってきます。

このとき、時計の位置はどこに記録されているのでしょうか？

![homeの右端にclockを重ねたトップページ。画面下にはそれぞれのタスクが並んでいます](/blog/desktop-windows.png)

答えは、時計のウィンドウを表すHTML要素自身です。ドラッグするたびに、その要素のCSS変数を書き換えています。最小化しても要素はページに残るので、位置を保存し直す必要がありません。

# 2つのウィンドウをどう作るか

[トップページのソース](https://github.com/F0AIN/f0ain.github.io/blob/431ad598d57d20063d931ffc6f30bae8fcae9c9c/src/pages/index.astro#L1-L39)には、アプリの名前を並べた短い配列があります。

```ts
const apps = ['home', 'clock'];
```

Astroはビルド時にこの配列を使って、ウィンドウ本体、メニューの項目、タスクバーのボタンをそれぞれ生成します。時計に関係する部分だけ抜き出すと、次のような対応になります。

```html
<section class="window" id="clock">…</section>
<button id="open-clock">…</button>
<button class="task" aria-controls="clock">clock</button>
```

ブラウザで動くスクリプトは、各ウィンドウの `id` を手がかりに、対応するボタンを探します。`aria-controls` は支援技術に操作対象を伝える属性で、ここではボタンを探す目印も兼ねています。

```ts
const task = document.querySelector<HTMLButtonElement>(
  `[aria-controls=${panel.id}]`
)!;
```

この処理をウィンドウごとに `forEach` で実行します。各ボタンのイベントハンドラーは、その回の `panel` と `task` をクロージャーとして保持します。時計を最小化しても、隣の `home` が一緒に消えないのはこのためです。

# 重なり順だけは共有する

手前に出すには、もう片方のウィンドウよりも大きな `z-index` が必要になります。そこで、重なり順を決めるカウンターだけはループの外に置きます。

```ts
let layer = 0;
document.querySelectorAll<HTMLElement>('#desktop .window').forEach(panel => {
  function activate() {
    panel.style.zIndex = String(++layer);
  }
  panel.addEventListener('pointerdown', activate);
  panel.addEventListener('focusin', activate);
  // ここから各ウィンドウの操作を登録する
});
```

`pointerdown` はマウスのボタンを押した瞬間や、指が画面に触れた瞬間に発生します。ドラッグを始める時点で対象が手前に来ます。

もう一つの `focusin` は子要素から親に伝わります。Tabキーで背面のブログリンクに移動しても、リンクを含むウィンドウが前に出ます。時計を重ねた状態で試すと、この違いを確認できます。

# つかんだ場所をずらさずに動かす

時計の左端が画面の左から600pxの位置にあるとします。タイトルバーの左から40pxのところをつかむと、ポインターの座標は640pxです。この座標をそのまま時計の左端に使うと、動かし始めに時計が40px跳ねてしまいます。

そこで[ドラッグ開始時](https://github.com/F0AIN/f0ain.github.io/blob/431ad598d57d20063d931ffc6f30bae8fcae9c9c/src/pages/index.astro#L158-L172)に、つかんだ位置と左上の差を記録します。

```ts
const rect = panel.getBoundingClientRect();
dx = e.clientX - rect.left;
dy = e.clientY - rect.top;
bar.setPointerCapture(e.pointerId);
```

`getBoundingClientRect()` はCSSの移動を反映した表示位置を返します。`clientX` と `clientY` も同じビューポートを基準にしています。このページではデスクトップの左上がビューポートの原点と一致するので、差を引いた座標をそのまま使えます。

```ts
bar.onpointermove = e => {
  if (!bar.hasPointerCapture(e.pointerId)) return;
  panel.style.setProperty('--x', (e.clientX - dx) + 'px');
  panel.style.setProperty('--y', (e.clientY - dy) + 'px');
};
```

ポインターが500pxまで動くと、時計の左端は `500 - 40 = 460px`です。つかんだ点は指やマウスの下に残ります。[ポインターキャプチャ](https://developer.mozilla.org/ja/docs/Web/API/Element/setPointerCapture)を使うと、途中でポインターがタイトルバーから外れても移動イベントを受け取れます。ボタンを離すとキャプチャは自動で解除されます。

## 画面の端で止めるのはCSS

横方向だけに簡略化すると、ウィンドウの位置はこう決まります。

```css
transform: translateX(
  clamp(0px, var(--x, var(--start-x)), calc(100vw - 100%))
);
```

`100vw` は画面の幅、ここでの `100%` はウィンドウ自身の幅です。画面が1000px、時計が216pxなら、左端が動ける範囲は0〜784pxになります。初期位置には `--start-x` を使い、ドラッグ後は `--x` を優先します。

## リサイズでは反対側の辺を固定する

四辺と四隅には合計8つの操作領域があります。たとえば左上の `nw` は、上辺の `n` と左辺の `w` を同時に動かす指定です。

左端が100px、右端が400pxのウィンドウで、左端を右へ30px動かすと、左端は130px、幅は270pxになります。幅だけを変えると右端が動いてしまうので、位置とサイズを一緒に更新します。

```ts
panel.style.setProperty('--x', left + 'px');
panel.style.setProperty('--y', top + 'px');
panel.style.setProperty('--w', (right - left) + 'px');
panel.style.setProperty('--h', (bottom - top) + 'px');
```

[実際の計算](https://github.com/F0AIN/f0ain.github.io/blob/431ad598d57d20063d931ffc6f30bae8fcae9c9c/src/pages/index.astro#L128-L155)では、最小サイズとデスクトップの端も考慮しています。操作中に文字の範囲選択や画像のドラッグが始まらないよう、トップページでは `user-select: none` と `dragstart` のキャンセルを組み合わせています。

# 最小化と閉じる操作の違い

時計を動かしたあとで「−」と「×」を押し比べると、次に開いたときの位置が違います。

| 操作 | ウィンドウ | タスクバー | 位置とサイズ |
| --- | --- | --- | --- |
| 最小化 | 縮んでから非表示 | 残る | 保持 |
| 最大化 | デスクトップ全体に広がる | 残る | 通常時の値を保持 |
| 閉じる | 即座に非表示 | 消える | 初期化 |

最小化の処理では、まずフォーカスをタスクバーに移し、ウィンドウを `inert` にします。これで縮んでいる途中のリンクやボタンにフォーカスが入らなくなります。

```ts
function minimizeWindow() {
  task.setAttribute('aria-expanded', 'false');
  task.focus();
  panel.inert = true;
  moveBetween(panel.getBoundingClientRect(), task.getBoundingClientRect(), true);
}
```

[アニメーション処理](https://github.com/F0AIN/f0ain.github.io/blob/431ad598d57d20063d931ffc6f30bae8fcae9c9c/src/pages/index.astro#L59-L90)に渡すのは、時計とタスクボタンの2つの長方形です。それぞれの左上と幅・高さから移動量と拡大率を求め、[Web Animations API](https://developer.mozilla.org/ja/docs/Web/API/Element/animate)で240ミリ秒かけて変化させます。

アニメーションが終わってから `hidden` を設定します。復元するときは先に `hidden` を解除し、元の位置に現れた時計の寸法を測ります。今度はタスクボタンを始点に、時計を終点にします。端末で動きを減らす設定が有効な場合は、このアニメーションを省略します。

一方、「×」を押すと `--x`、`--y`、`--w`、`--h` を取り除き、最大化も解除します。メニューから時計を開き直すと、CSSで決めた初期配置に戻ります。

最初の疑問に戻ると、時計が元の場所を覚えているのは、**最小化のアニメーションが一時的に見た目を変える間も、通常時の座標とサイズを要素に残しているから**です。ブラウザの保存領域には書き込んでいないので、ページを再読み込みすると配置はリセットされます。

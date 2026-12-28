---
layout: ../../layouts/Article.astro
title: "AndroidにJoyrideを入れてみました"
description: "AndroidでSkydiveを使うためのアプリ、Joyrideの導入手順と、画面共有や操作の仕組みをまとめました。"
date: "2026-12-28"
tags: [Android, ChatGPT, Skydive]
---

MacでSkydiveを使ってみて楽しかったので、Androidでも同じことができるか試してみました。今回使ったのは、[Joyride（GitHub）](https://github.com/fundotinc/joyride)です。Joyrideは、fun.incが開発している非公式のAndroid向けアプリです。

# 東京で買える麦味噌を調べる

試しに、東京で買える麦味噌をChromeで検索し、候補をいくつか挙げて比較するように頼みました。

検索で見つかった吉祥寺のSOYBEAN FARMの「熊本無添加麦みそ　甘口」の商品ページに、3種類の麦味噌を比較した回答が吹き出しで表示されました。回答では、瀬戸内は甘口で野菜にそのままつけるのに向き、大分は中甘口で汁物や炒め物に合い、熊本は甘口で濃いうま味と麦麹の香りが特徴だと紹介されていました。

<a href="/blog/Screenshot_20261228-230215.png"><img src="/blog/Screenshot_20261228-230215.png" alt="Chromeで開いたSOYBEAN FARMの商品ページに、Joyrideが瀬戸内・大分・熊本の麦味噌の比較結果を表示している画面" width="1080" height="2400" style="display: block; width: 100%; max-width: 360px; height: auto; margin-inline: auto;" /></a>

# 導入手順

[v0.1.29のREADME](https://github.com/fundotinc/joyride/blob/v0.1.29/README.md)によると、対象はAndroid 13以降のARM端末です。Skydiveを利用できるChatGPTアカウントも必要です。対応プランや地域は[OpenAIの案内](https://openai.com/index/meet-skydive/)で確認できます。

1. [GitHub Releases](https://github.com/fundotinc/joyride/releases/latest)から `joyride.apk` をダウンロードし、Android端末にインストールします。
2. Joyrideを起動し、ChatGPTアカウントでサインインします。
3. **Enable app access** をタップし、Androidのユーザー補助設定で **Joyride Controls** を有効にします。
4. Joyrideに戻って **Start** をタップし、画面共有を開始します。

# 画面共有と操作の仕組み

JoyrideはAndroidの画面を取得し、[WebRTCを使って画面とマイク音声をOpenAIに送信します](https://github.com/fundotinc/joyride/blob/v0.1.29/kernel/service/src/inc/fun/joyride/skydive/SkydivePeer.kt)。[回答の表示](https://github.com/fundotinc/joyride/blob/v0.1.29/kernel/service/src/inc/fun/joyride/skydive/SkydiveOverlays.kt)にはAndroidのユーザー補助機能を使い、使用中のアプリの上に文字を重ねます。

ユーザー補助の権限は、[タップやスワイプの実行](https://github.com/fundotinc/joyride/blob/v0.1.29/kernel/service/src/inc/fun/joyride/skydive/SkydiveGesture.kt)にも使われます。**マイクをミュートしても、画面共有と遠隔操作は続きます。** 共有を終了するときは、Joyrideで **Stop** をタップします。

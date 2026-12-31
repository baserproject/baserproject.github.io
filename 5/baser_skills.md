# AIと開発する（baser-skills）

[baser-skills](https://github.com/baserproject/baser-skills){:target="_blank"} は、baserCMS の開発で AIエージェントが読む手引き（Agent Skills）を集めたものです。テーマやプラグインの作り方、baserCMS４からの移行の手順などを、baserプロジェクトがまとめて無償で公開しています。

手引きを入れておくと、AI は作業の内容に合うものを自分で選んで読みます。baserCMS の決まりに沿って進めるので、間違いが減ります。Claude Code、GitHub Copilot、Codex などで使えます。

## できること

| やりたいこと | AI が読む手引き |
|---|---|
| テーマを作る | `basercms5-theme-development` |
| プラグインを作る | `basercms5-plugin-development` |
| カスタムコンテンツを作る | `basercms5-custom-content-development` |
| MCPツールを追加する | `basercms5-mcp-development` |
| baserCMS４のサイトを baserCMS５に移行する | `basercms4-to-5-upgrade` |
| baserCMS４のプラグインを変換する | `basercms-plugin-4-to-5-upgrade` |
| baserCMS４のテーマを変換する | `basercms-theme-4-to-5-upgrade` |
| 5.2系のプラグインを5.3系に対応させる | `basercms-plugin-5x-update` |
| ユニットテストを実行する | `basercms-unittest` |
| 画面の動きをブラウザで確かめる | `basercms-playwright-check` |
| 変更したコードの安全性を点検する | `basercms-security-check` |

このほかに、開発の共通ルール、baserCMS４の開発、CakePHP や PHP のバージョンアップの手引きもあります。すべての手引きは、baser-skills の「[収録スキル](https://github.com/baserproject/baser-skills#収録スキル){:target="_blank"}」を見てください。

## 入れ方
baserCMS を設置したフォルダで、使っている AI アプリに合わせてコマンドを実行します。Node.js が必要です。手引きは互いに参照しているので、まとめて入れます。

Claude Code の場合は、次のコマンドを実行します。`.claude/skills/` に手引きが入ります。

```shell
npx -y skills@latest add baserproject/baser-skills --skill '*' --agent claude-code -y
```

GitHub Copilot の場合は、次のコマンドを実行します。`.agents/skills/` に手引きが入ります。Codex の場合は、`github-copilot` を `codex` に変えます。

```shell
npx -y skills@latest add baserproject/baser-skills --skill '*' --agent github-copilot -y
```

入れたあとは、AI アプリを起動し直してください。

手引きを新しくするときは、同じフォルダで次のコマンドを実行します。

```shell
npx -y skills@latest update -y
```

バージョンを固定する方法など、ほかの入れ方は、baser-skills の「[導入方法](https://github.com/baserproject/baser-skills#導入方法){:target="_blank"}」を見てください。

## 使い方
AI アプリで baserCMS を設置したフォルダを開き、やりたいことをいつもの言葉で伝えます。

```
お客様の声を管理するプラグインを作ってください。
管理画面で登録と編集ができて、公開ページに一覧を表示します。
```

```
このサイトを baserCMS４から baserCMS５に移行したいです。
まず今の状態を調べて、移行の計画を作ってください。
```

手引きを読まずに進めているようなら、「baser-skills の `basercms5-plugin-development` を読んでから始めてください」のように、名前を伝えます。

AI は、ファイルの書き換えやコマンドの実行も行います。公開中のサイトではなく、手元の開発環境で使ってください。AI が作ったものは、公開する前に人が確かめてください。

## MCPサーバーと一緒に使う
baser-skills は「作り方」を伝えるもので、動いているサイトの状態は分かりません。[AIエージェント連携（BcMcp）](functions/bc-mcp/) でサイトにつなぐと、AI がサイトの状態を調べたり、ページを追加したりできます。

どちらも必須ではなく、片方だけでも使えます。テーマを作るときは、両方を使うことをおすすめします。

## 関連するページ
- [AIとテーマを作る](theme/ai_theme)
- [独自のプラグインを作成する](plugin/develop_plugin)
- [MCPツールを追加する](plugin/mcp_tools)
- [アップグレードガイド](ver5_migration)

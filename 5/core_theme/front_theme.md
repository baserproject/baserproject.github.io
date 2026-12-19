# BcFrontの開発

BcFront は、デフォルトのbaserCMSのフロントテーマのプロジェクトです。

## 概要

baserCMSの基本機能を全て実装しているテーマです。
このテーマをベースにデザインを変更しやすいよう、極力シンプルなデザインとしています。
　
## 各ファイルの説明

このテーマは、baserCMSの全ての機能に対応している為、非常に多くのテンプレートを含んでいますが、
実装しない機能に関わるテンプレートは不要となります。
必要なものだけを調整します。

各ファイルの役割について以下に示します。

- /config/ --- 初期データ等
- /src/BcFrontPlugin.php --- テーマのプラグインクラス
- /src/css/ --- sass 用ファイル
- /src/js/ --- JavaScript のソースファイル（webpack でビルドして /webroot/js/ に出力）
- /webroot/css/ --- スタイルシート
- /webroot/img/ --- 画像ファイル
- /webroot/js/ --- JavaScriptファイル
- /webroot/files/ --- 初期データで使うブログのアイキャッチ等の画像（管理画面でアップロードしたファイルは、アプリの /webroot/files/ に保存されます）
- /templates/layout/ --- 大枠となるテンプレート
- /templates/element/ --- 各テンプレートより呼び出される部品となるテンプレート
- /templates/email/ --- メールのテンプレート
- /templates/Error/ --- Not Found 等エラー用のテンプレート
- /templates/Pages/ --- 固定ページのテンプレート
- /templates/Maintenance/ --- メンテナンス中時のテンプレート
- /templates/plugin/BcBlog/Blog/ --- ブログのテンプレート
- /templates/plugin/BcMail/Mail/ --- メールフォームのテンプレート
- /templates/plugin/BcSearchIndex/SearchIndexes/ --- サイト内検索のテンプレート
- /config.php --- テーマの説明を記載
- /README.md --- テーマの説明
- /screenshot.png --- テーマのスクリーンショット

また、各テンプレートのヘッダー部分には、簡単な説明と、
どこから呼び出されるかが記載されていますので参考にしてください。

　
## スタイルシートについて

独自のスタイルシートは4つ存在します。各ファイルの役割を以下に示します。

- config.css --- テーマ設定でメインカラーやサブカラーを設定する為の雛形（Sass ではなく、直接編集する静的なファイル）
- editor.css --- 管理画面のWYSIWYGエディタ上で参照する為に利用
- bge_style.css --- 「BurgerEditor」のブロックの見た目を整えるために利用（フロントでも自動で読み込まれます）
- style.css --- フロントで参照する為に利用

このほか `webroot/css/` には、外部ライブラリのスタイルシート（`megamenu.css`、`colorbox/`、`jquery-ui/` など）も含まれています。


## CSSの作成
CSS の作成は、Gulp でファイルを監視し、sass を利用して作成します。

事前に[CSSの作成](./css) について を参考し、Gulp や sass の準備をします。

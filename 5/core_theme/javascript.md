# Javascriptの作成

Javascript の開発は、Gulp でファイルを監視し Webpack を利用して開発します。
 
## 事前準備
事前に Node.js をインストールしておき、npm コマンドが利用できるようにしておきます。  
gulp と Webpack が動作するように、npm でライブラリをインストールします。

```shell
npm install
```
※ Node.js は v22 以上が必要です（v22.22.2 で動作確認）
 
## ファイル監視
gulpによる監視は、 npm workspace を利用するため、アプリケーションルートで次のコマンドを実行します。

```shell
npm run dev -w plugins/[プラグイン名]
```

監視対象は、`src/` 配下の Javascript ファイルとなります。 監視対象のファイルを更新すると、/webroot/ 配下のディレクトリ構造を維持した同階層に、`bundle` というサフィックス付のファイルにコンパイルします。

```shell
# ソース・ファイル
src/js/admin/startup.js
# コンパイル先のファイル
webroot/js/admin/startup.bundle.js
```

ソースとコンパイル先の対応は次のとおりです。

| ソース | コンパイル先 |
|---|---|
| `src/js/{パス}.js` | `webroot/js/{パス}.bundle.js` |
| `src/{プラグイン}/js/{パス}.js`（例：`src/bc_blog/js/admin/blog_posts/index.js`） | `webroot/{プラグイン}/js/{パス}.bundle.js`（例：`webroot/bc_blog/js/admin/blog_posts/index.bundle.js`） |

`npm run dev` はファイルの監視だけを行い、起動したときにはビルドしません。すべてのファイルをまとめてビルドする場合は、次のコマンドを実行します（CSS と Javascript の両方をビルドします）。

```shell
npm run build -w plugins/[プラグイン名]
```

## ライブラリの導入方針
外部ライブラリはできるだけ、npm でインストールして利用します。
npm でインストールできないものは、`webroot/js/vendor/` フォルダに配置して import や require で読み込みます。  
外部ライブラリは、自動で `webroot/js/admin/vendor.bundle.js` に出力します。

## 共通処理
全ての画面で読み込む共通処理などは、`src/js/admin/common.js` を利用します。  
共通処理は、自動で `webroot/js/admin/common.bundle.js` に出力します。
 
## jQueryの利用について
`bootstrap` の読み込みにおいて jQueryが必要となるため、`package.json` に定義していますが、jQuery 自体は、`vendor` に配置したものをテンプレートから直接読み込んでいます。
webpack でバンドルした jQuery を使うと、`vendor` に配置した jQuery プラグインが参照する `$` と別のインスタンスになり、正しく動作しないためです。




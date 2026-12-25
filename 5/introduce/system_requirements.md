# システム要件

baserCMS５を動かすために必要なサーバー環境です。

- Webサーバー：Apache
- 開発言語：PHP 8.1 以上（baserCMS 5.3.0 で PHP 8.5 に対応）
  - メモリ（memory_limit）：128MB 以上
- データベースサーバー：MySQL8以降 Or PostgreSQL10以降 Or SQLite3
  - MariaDB動作可能です。
- 必須Apacheモジュール：Rewrite
- 必須PHPモジュール：cURL、GD、intl、JSON、libxml（DOM）、mbstring、OpenSSL、PDO、SQLite3、Zip
  - cURLは、baserCMS5.4.0から必須です（AIエージェント連携で使うライブラリが必要とするため）。
- 推奨PHPモジュール：fileinfo
- 管理システム対応ブラウザ：Chrome・Firefox・Safari・Microsoft Edge最新版
- メール送信環境（sendmail or 外部SMTPサーバー）
  - Postfix、qmailなどのsendmail互換MTAでも可能です。

インストーラーでライブラリをインストールする場合は、サーバー上で `curl` コマンドを使って Composer を取得します。

## 開発環境
baserCMS 5.4 系は、下記の環境で開発しています（baserCMS本体のリポジトリにある `docker/docker-compose.yml.default` の構成）。  
※ 開発環境は随時更新されます

- Webサーバー：Apache2.4
- 開発言語：PHP 8.5
- データベースサーバー：MySQL 8.0、PostgreSQL 15.2

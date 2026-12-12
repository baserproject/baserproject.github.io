# baser CLI ガイド

baserCMSでは、開発を効率化するためコマンドラインインターフェイス（CLI）におけるいくつかのコマンドを提供しています。必要に応じてご利用ください。


## インストール関連
baserCMS本体のインストールに関するコマンドです。

### インストールチェック
インストールできる環境かどうかのチェックを行います。  
実行結果を標準出力に表示します。

```shell
bin/cake install check
```

### インストール実行
データベースのユーザー名、パスワードなどを指定してインストールを実行します。

```shell
bin/cake install https://localhost [管理者メールアドレス] [管理者パスワード] [データベース名] --host bc-db --username root --password root
```

オプション

| オプション        | 内容                                                             |
|--------------|----------------------------------------------------------------|
| --datasource | データベースタイプ ( mysql or postgres or sqlite )<br>指定しない場合は「mysql」 |
| --host       | データベースのホスト名。MySQL、PostgreSQLの場合に必須。                            |
| --username   | データベースのユーザー名。MySQL、PostgreSQLの場合に必須。                           |
| --password   | データベースのパスワード。MySQL、PostgreSQLの場合に必須。                           |
| --prefix     | データベースのテーブル名に付けるプレフィックス。                                       |
| --port       | データベースのポート番号。                                                  |
| --baseurl    | ベースとなるURL、サブフォルダに設置する場合に利用。<br>指定しない場合は、「/」                    |
| --sitename   | サイト名。指定しない場合は、「My Site」                                        |
| --data       | 初期データパターン。指定しない場合は、「BcThemeSample.default」                           |

### インストーラーのセットアップ
再インストールなどをスムーズにするため、インストーラーを実行するためのセットアップを実行します。主に次の処理を行います。

- `/config/.env` の `INSTALL_MODE` を `true` に変更
- `/config/install.php` を削除

```shell
bin/cake setup install
```

### オフィシャルのダウンロードパッケージを利用する場合の注意事項
オフィシャルの[ダウンロードパッケージ](https://basercms.net/download) を利用する場合、インストールを実行する前に、baserCMSのコアプラグインを composer でインストールする必要があります。配置後に、まず、次のコマンドを実行してください。  
※ baserCMS本体の開発が目的でない場合はオフィシャルのダウンロードパッケージの利用を推奨しています。

```shell
# composer によるコアプラグインのインストール
composer install
# 環境設定ファイルの準備
cp config/.env.example config/.env
```

### サイトのURLの設定
インストール後は、`/config/.env` の `SITE_URL` にサイトのURLを設定します。http で利用する場合は `http://` から始まるURLを設定してください。以前の `ADMIN_SSL`・`SSL_URL` は 5.1.0 で廃止されました。詳しくは [環境設定](../introduce/env_setting) をご覧ください。

```shell
export SITE_URL="https://localhost/"
```

## ユニットテスト関連
PHPUnitにおけるユニットテストに関するコマンドです。

### テストのセットアップ
テストを実行するためのセットアップを実行します。主に次の処理を行います。

- `/config/.env` の `DEBUG` を `true` に変更
- `/config/.env` の `USE_CORE_API` を `true` に変更
- `/config/.env` の `USE_CORE_ADMIN_API` を `true` に変更

```shell
bin/cake setup test
```

### ユニットテストの実行
こちらは、PHPUnitのコマンドになります。

```shell
vendor/bin/phpunit
```


## アップデート関連
baserCMS本体のアップデートのためのコマンドです。主に、ブラウザアプリケーション側から実行する事を想定されたコマンドで、そのほかであまり実行用途はないかもしれません。

### Composer実行

baserCMSのバージョンを指定して require する事ができます。  

```shell
bin/cake composer [baserCMSのバージョン番号]
```

| オプション   | 内容                                                  |
|---------|-----------------------------------------------------|
| --php   | PHPのパス。指定しない場合は「php」                               |
| --dir   | 実行対象ディレクトリ                                          |
| --force | 指定したバージョンを設定せず、composer.json の内容で update する          |

### アップデーター実行

現在のbaserCMSのソースコードのバージョンに合わせて、マイグレーションの実行と、アップデートスクリプトが存在する場合にはスクリプトの実行を行います。  

```shell
bin/cake update
```

| オプション        | 内容                               |
|--------------|----------------------------------|
| --connection | データベース接続名。指定しない場合は「default」 |

## その他のコマンド

| コマンド | 内容 |
|------|----|
| `bin/cake create jwt` | Web API の JWT 認証で利用する鍵ファイル（`/config/jwt.key`・`/config/jwt.pem`）を作成します。 |
| `bin/cake bc_utility restore_db <path> [--encoding UTF-8]` | バックアップZIPからデータベースを復元します。`--encoding` はバックアップの文字コード（指定しない場合は「UTF-8」）です。 |
| `bin/cake search_index reconstruct [--parent-content-id <コンテンツID>]` | 検索インデックスを再構築します。`--parent-content-id` を指定すると、そのコンテンツ配下に限定します。 |

## リリース関連
baserCMS本体のリリース時に利用するコマンドです。

### リリースパッケージ作成
baserCMSを Composer でアップデートすることができる構成として、リリースパッケージを作成し zip 化します。

```shell
# bin/cake create release {バージョン} [--branch {ブランチ名}]
bin/cake create release 5.4.3 --branch 5.4.x
```
バージョンは必須です。`--branch` を指定しない場合は `master` ブランチを元に作成します。
作成したパッケージは、 `/tmp/basercms.zip` として保存します。


## Composerで利用できるコマンド

上記のコマンドの組み合わせで Composer に次のコマンドを登録しています。  
GitHubActions で利用しています。

### インストール
インストールのセットアップを行い、インストールを実行します。
```shell
composer run-script app-install
```

### ユニットテスト
テストのセットアップを行い、テストを実行します。
```shell
composer run-script test
```


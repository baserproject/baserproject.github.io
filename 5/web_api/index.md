# Web API ガイド

baserCMS では、ヘッドレス化の仕組みとして外部のアプリケーションよりアクセス可能な REST API を備え、認証にはセキュアな [JWT](https://jwt.io/){:target="_blank"} を採用し、安全な通信を実現できます。

REST API を利用することでマルチデバイスにも対応が可能です。

## Web API の有効化
Web API を外部から利用するには、 `config/.env` の編集が必要です。どちらも初期値は `false`（無効）です。

```shell
# 認証不要の Web API（baser API）を有効にする
export USE_CORE_API="true"
# 認証が必要な Web API（baser Admin API）を有効にする
export USE_CORE_ADMIN_API="true"
```

- `USE_CORE_API` が `false` の場合、コアプラグインの baser API は、同じサイトのページから（同一オリジンで）呼び出したときだけ利用できます。独自のプラグインが提供する API は、この設定では止まりません（[独自のWeb API の開発](./develop_api) を参照）
- `USE_CORE_ADMIN_API` が `false` の場合、baser Admin API は管理システムにログインした状態（セッション認証）からだけ利用できます。ログインAPI（`users/login.json`）なども含め、JWT での利用はすべて 403 エラーになります

## 認証と認可
### ログインAPI とトークン取得

認証には、JWTを利用しており、Web APIにアクセスするためには、ログインをしてトークンを取得する必要があります。
トークンを取得するためには、次のURLに、POSTで、`email` と `password` を送信します。`email` には、メールアドレスのほか、アカウント名も指定できます。

```
https://localhost/baser/api/admin/baser-core/users/login.json
```

ログインが正常に完了すると、トークンを返却しますので、次のリクエスト以降はこのトークンを使って Web APIにアクセスします。

```
{
    "access_token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJpc3MiOiJiYXNlciIsInN1YiI6MSwiZXhwIjoxNjIyNTQ5MTYyfQ.CCiO_8_U5h98pbSLNIsWZsc591iQDEHMq8G75jPY-5yhVnGguUXl09Ie0Xm474o12Imij9Yo_7VbXt6DrOwhsbdvUq0iLKAOk8C5UmdKL2Tvx_7-TtUN0gkBTnMHD8YOFncUsWo8xrT0zBVd2h9YwaeYQwX5unBU0sgIzpmkMJo",
    "refresh_token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJ0b2tlbl90eXBlIjoicmVmcmVzaF90b2tlbiIsImlzcyI6ImJhc2VyIiwic3ViIjoxLCJleHAiOjE2MjM3OTY2MTF9.FukBypi80cftxf-zQOXVILchol6RIQtsCQ3ujrLNZTlFtUcR8nX7mxuwXs0pt4JzEjWJQNjjBxa7KZuhvPbYxBqqN1xbeAwo7x-FrkixA_5SojAMp9Db9Bz9dIDrpEBd46IC2FJuATv5qKrCnkdaziqbdSmgmheRdcSbHgFPy-k"
}
```

### 管理 API を利用できるユーザー
baser Admin API を JWT で利用できるのは、所属するユーザーグループの「認証プレフィックス設定」で「Admin Web API」を許可しているユーザーです。初期状態では、システム管理グループは許可されていますが、運営者グループは許可されていません。運営者などに利用させる場合は、`管理画面 > ユーザー管理 > ユーザーグループ` で許可してください。

なお、管理システムにログインした状態（セッション認証）からの利用では、「管理システム」を許可したユーザーグループであれば利用できます。

### 権限の定義
各 API のページの「実行可能な権限」は、次のように表します。

- 認証不要（公開されているデータのみ）：baser API。ログインしていないユーザーを含む全てのユーザーが利用できます
- 認証不要：ログインAPIなど、トークンを持っていなくても利用できる baser Admin API
- ログインしているユーザー（アクセスルールに関係なく利用可）：管理 API を利用できるユーザーであれば、アクセスルールに関係なく利用できます
- システム管理グループ、管理 API を許可したユーザーグループ（初期アクセスルールで許可）：システム管理グループのほか、管理 API を許可したユーザーグループのユーザーも、初期状態のアクセスルールで利用できます
- システム管理グループ（ほかのユーザーグループは初期アクセスルールで不可）：初期状態では、システム管理グループのユーザーだけが利用できます

アクセスルールは `管理画面 > ユーザー管理 > アクセスルール` で変更できます。スーパーユーザーは、インストール時に一番最初に作ったユーザーです。

## APIのリクエスト
Web APIへのリクエストは次のURL構成で行います。  
baserCMS コアについての APIリクエスト先の詳細については [baser API](baser_api/) 、または、[baser Admin Api](baser_admin_api/) を参照してください。

```shell
# 認証不要の領域
https://localhost/baser/api/baser-core/controller_name/action_name.json
# 認証が必要な領域
https://localhost/baser/api/admin/baser-core/controller_name/action_name.json
```

認証が必要な領域へリクエストする際には、ヘッダーに `Authorization` パラメーターとして、ログインAPIで取得した `access_token` を埋め込みます。トークンの前に `Bearer ` を付けても付けなくても利用できます。

```javascript
// jQueryの場合（固定ページの一覧を取得する）
$.ajax({
    headers: {"Authorization": "Bearer {アクセストークン}"},
    url: '/baser/api/admin/baser-core/pages/index.json'
});
```

もしくは、クエリパラメーターにトークンを引き渡すことでもアクセス可能です。

```
https://localhost/baser/api/admin/baser-core/controller_name/action_name.json?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJpc3MiOiJiYXNlciIsInN1YiI6MSwiZXhwIjoxNjIyNTQ5MTYyfQ.CCiO_8_U5h98pbSLNIsWZsc591iQDEHMq8G75jPY-5yhVnGguUXl09Ie0Xm474o12Imij9Yo_7VbXt6DrOwhsbdvUq0iLKAOk8C5UmdKL2Tvx_7-TtUN0gkBTnMHD8YOFncUsWo8xrT0zBVd2h9YwaeYQwX5unBU0sgIzpmkMJo
```

### 公開 API で指定できないパラメーター
baser API（認証不要の領域）では、公開されていないデータを取得するためのパラメーター（`status`、`contain`、`draft`、`withTrash`、`use_api`、`preview` など）は指定できません。指定すると 403 エラーになります。公開されていないデータを取得する場合は、baser Admin API を利用してください。

### CSRFトークン
CSRFトークンが必要かどうかは、認証の方法によって次のように変わります。

| リクエスト | CSRFトークン |
|---|---|
| baser Admin API を JWT（アクセストークン）で呼び出す | 不要 |
| ログインAPI（`users/login.json`）、トークンの更新（`users/refresh_token.json`） | 不要 |
| baser Admin API を管理システムにログインした状態（セッション認証）で呼び出す | POST などの送信には必要 |
| baser API の POST（メールフォームの送信など） | 必要 |

## APIのレスポンス
### ステータスコード
ステータスコードは主に次のものを利用します。  
`response.status` で取得できます。

- 200：正常
- 400：バリデーション入力エラー、BadRequest
- 401：認証エラー
- 403：権限エラー
- 404：NotFound
- 500：サーバーエラー

### 戻り値
戻り値について基本的に次のキーをベースとして都度必要なものを定義します。
`response.data` で取得できます。

- リソース名（ロウワーキャメル、単数形、複数形）
  user / users など
- message：アプリケーションメッセージ
- errors：バリデーションエラー時のエラーメッセージ（配列）  
  主に add / edit アクションに利用

## トークンの更新
アクセストークンの有効期限はデフォルトで30分です。アクセストークンの有効期限が切れた場合は、リフレッシュトークンを利用することで新しいアクセストークンを取得できます。新しいトークンを取得する場合は、次のURLより取得します。

```
https://localhost/baser/api/admin/baser-core/users/refresh_token.json
```

リクエストの際には、通常のAPIと同樣に、ヘッダーかクエリパラメーターに有効なリフレッシュトークンを仕込みます。  
リフレッシュトークンの有効期限が切れた場合は、再度、ログインが必要です。  
リフレッシュトークンの有効期限はデフォルトで14日間です。

### トークンの有効期限を変更する
`Configure` で、 トークンの有効期限を変更できます。

- `Jwt.accessTokenExpire`: アクセストークンの有効期限（デフォルト30分）
- `Jwt.refreshTokenExpire`: リフレッシュトークンの有効期限（デフォルト14日間）

### JWT の検証用の公開鍵（JWKS）
外部のアプリケーションでアクセストークンを検証する場合は、次のURLから公開鍵（JWKS）を取得できます。`USE_CORE_ADMIN_API` が `true` の場合だけ利用できます。

```
https://localhost/baser/baser-core/.well-known/jwks.json
```

## 管理システムからWeb APIへのアクセス
管理システムでは内部的にAJAXによるWeb APIへのアクセスを行っており、`USE_CORE_API`・`USE_CORE_ADMIN_API` が `false` でも、次の場合は例外的にアクセスを許容します。

- baser Admin API：管理システムにログインした状態（セッション認証）からのリクエストで、CSRFトークンのチェックをパスする場合
- baser API（コアプラグイン）：同じサイトのページからのリクエスト（`Origin` ヘッダー、無い場合は `Referer` で、スキーム・ホスト・ポートが一致するもの）の場合

## AIエージェント連携（MCP）
AIエージェントから baserCMS を操作する仕組みは、REST API ではなく MCP（Model Context Protocol）で提供しています（BcMcp プラグイン）。設定と使い方は [AIエージェント連携](../operation/application/ai_agent) をご覧ください。

なお、BcSeo・BcBurgerEditor など、REST API を持たないコアプラグインもあります。

## サンプルを参考にする
vue.js で作成した SPA（シングルページアプリケーション）のサンプルアプリケーションを BcSpaSample プラグインとして提供しています。  
READMEを参考にしてみてください。

[BcSample SPA](https://github.com/baserproject/BcSpaSample)

## 独自の Web API を開発する

[独自のWeb API の開発](./develop_api) をご覧ください。

## APIの処理の流れ

![APIの処理の流れ](./img/api_flow.jpg)

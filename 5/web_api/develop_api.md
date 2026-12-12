# 独自の Web API を開発する



## プレフィックス認証
独自の Web APIを開発するには、[プレフィックス認証](../plugin/prefix_auth) を利用すると JWT認証と RESTful なルーティングを簡単に実装する事ができます。  
標準では、`Api`、`Api/Admin` というプレフィックスが定義済です。[Web API を有効化](./index#web-api-の有効化) するだけで特別な設定をせずともプレフィックス認証が利用可能です。

## コントローラーを作成する
`Api` というプレフィックス認証を利用する場合は、 Controller 内に、`Api` フォルダを作成し、その中にコントローラーを作成します。コントローラーは、`BaserCore\Controller\Api\BcApiController` を継承します。

```php
class SampleController extends BcApiController
{

}
```

その際、次のURLでアクセスすることができます。
```
https://localhost/baser/api/plugin-name/controller_name/action_name.json
```

また、`Api/Admin` というプレフィックスは、認証が必要となる領域となります。こちらを利用する場合は、Controller 内に、`Api/Admin` フォルダを作成し、その中にコントローラーを作成します。コントローラーは、`BaserCore\Controller\Api\Admin\BcAdminApiController` を継承します。

```php
class SampleController extends BcAdminApiController
{

}
```

その際、次のURLでアクセスすることができます。
```
https://localhost/baser/api/admin/plugin-name/controller_name/action_name.json
```

### 有効化の設定との関係
- `Api`（`BcApiController` を継承）：`USE_CORE_API` で止まるのはコアプラグインの API だけです。独自のプラグインの API は、`USE_CORE_API` が `false` でも公開されたままになります。設定に合わせて止めたい場合は、コントローラーで判定してください
- `Api/Admin`（`BcAdminApiController` を継承）：`USE_CORE_ADMIN_API` が `false` の場合は、独自のプラグインの API も、管理システムにログインした状態（セッション認証）からしか利用できません

```php
// 独自の公開 API を USE_CORE_API に合わせて止める例
public function beforeFilter(\Cake\Event\EventInterface $event)
{
    parent::beforeFilter($event);
    if (!filter_var(env('USE_CORE_API', false), FILTER_VALIDATE_BOOLEAN)) {
        throw new \Cake\Http\Exception\ForbiddenException();
    }
}
```

## 特定のアクションを認証対象から外す
認証が必要な領域において、特定のアクションを認証なしでアクセスできるようにするためには、 `initialize` メソッドで許可するメソッドを定義します。

```php
public function initialize(): void
{
    parent::initialize();
    $this->Authentication->allowUnauthenticated(['allowed_action_name']);
}
```

なお、認証の対象から外したアクションも、`USE_CORE_ADMIN_API` が `false` の場合は 403 エラーになります。

## システム管理グループ以外のユーザーに利用させる
`Api/Admin` の API は、初期状態ではシステム管理グループのユーザーだけが利用できます。ほかのユーザーグループにも利用させる場合は、プラグインの `config/permission.php` に、`type` を `Api/Admin` にしたアクセスルールを定義します。

```php
// plugins/YourPlugin/config/permission.php
return [
    'permission' => [
        'YourPluginSamplesApi' => [
            'title' => 'サンプルAPI',
            'plugin' => 'YourPlugin',
            'type' => 'Api/Admin',
            'items' => [
                'Index' => ['title' => '一覧', 'url' => '/baser/api/admin/your-plugin/samples/index.json', 'method' => 'GET', 'auth' => true],
                'Add' => ['title' => '新規追加', 'url' => '/baser/api/admin/your-plugin/samples/add.json', 'method' => 'POST', 'auth' => true],
            ]
        ],
    ]
];
```

利用するユーザーのユーザーグループでは、「認証プレフィックス設定」で「Admin Web API」を許可しておく必要があります（[管理 API を利用できるユーザー](./index#管理-api-を利用できるユーザー)）。アクセスルールについては [アクセスルール](../plugin/access_rule) もご覧ください。

## データベースの処理と Exception の対応
コントローラーにおいて、データーベースの処理における Exception は次のようにコントロールします。

- PersistenceFailedException
  - ステータスコード：400
  - メッセージ：入力エラーです。内容を修正してください。
- RecordNotFoundException
  - ステータスコード：404
  - データが見つかりません。
- Throwable（それ以外は基本的にThrowableでキャッチします）
  - ステータスコード：500
  - メッセージ：データベース処理中にエラーが発生しました。

`Throwable` の場合、`$e->getMessage()` はレスポンスに含めず、ログに出力します。内部の情報（SQL やファイルのパスなど）が外部に漏れるのを防ぐためです。

```php
} catch (\Throwable $e) {
    $this->log($e->getMessage());
    $message = __d('baser_core', 'データベース処理中にエラーが発生しました。');
    $this->setResponse($this->response->withStatus(500));
}
```

## 認証が必要なAPIが利用可能かどうかを判定 
`BcAdminApiController` を継承している場合、コントローラー内において、次のメソッドでログイン状態、かつ、 `USE_CORE_ADMIN_API` が有効になっているかを確認する事ができます。
```php
if(!$this->isAdminApiEnabled()) {
    throw new ForbiddenException();
}
```

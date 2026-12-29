# MCPツールを追加する

プラグインから、AIエージェントが使うツール（MCPツール）を追加できます。ツールは「[AIエージェント連携（BcMcp）](../functions/bc-mcp/)」のMCPサーバーに加わるため、接続先のURLや、AI アプリ側の設定は変わりません。

この機能は baserCMS 5.4.4 以降で使えます。

次の例では、`MyPlugin` というプラグインに、商品の一覧を返す `MyPlugin_getItems` を追加します。

## 1. サーバーを登録する
プラグインの `config/setting.php` で、プラグイン名をキーにして登録します。

```php
<?php
return [
    'BcMcp' => [
        'availableServers' => [
            'MyPlugin' => \MyPlugin\Mcp\MyPluginServer::class,
        ],
    ],
];
```

BcMcp が無効なサイトでは、何も起こりません。

## 2. ツールのクラスを並べる
`src/Mcp/MyPluginServer.php` で、ツールのクラス名を返します。

```php
<?php
namespace MyPlugin\Mcp;

class MyPluginServer
{
    public static function getToolClasses(): array
    {
        return [ItemsTool::class];
    }
}
```

## 3. ツールを作る
`src/Mcp/ItemsTool.php` に、ツールの内容、権限、処理を書きます。

```php
<?php
namespace MyPlugin\Mcp;

use BcMcp\Mcp\BaseMcpTool;
use Mcp\Server\McpServer;

class ItemsTool extends BaseMcpTool
{
    public function registerTools(McpServer $server): McpServer
    {
        return $server->tool(
            name: 'MyPlugin_getItems',
            description: '商品の一覧を取得します',
            callback: [$this, 'getItems'],
            annotations: self::ANNOTATION_READ,
            outputSchema: self::OUTPUT_SCHEMA,
            inputSchema: [
                'type' => 'object',
                'properties' => [
                    'keyword' => ['type' => 'string', 'description' => '商品名の一部'],
                ],
            ]
        );
    }

    public static function getPermissionUrl($action, $args = [])
    {
        return match ($action) {
            'MyPlugin_getItems' => ['GET' => '/my-plugin/items/index.json'],
            default => false
        };
    }

    public function getItems(string $keyword = ''): array
    {
        return $this->executeWithErrorHandling(function() use ($keyword) {
            // 本来は、ここでサービスクラスなどから取得する
            $items = ['りんご', 'みかん'];
            if ($keyword !== '') {
                $items = array_filter($items, fn($item) => str_contains($item, $keyword));
            }
            return $this->createSuccessResponse(['items' => array_values($items)]);
        });
    }
}
```

`annotations` には、処理に合わせて `ANNOTATION_READ`（取得）、`ANNOTATION_CREATE`（追加）、`ANNOTATION_UPDATE`（変更）、`ANNOTATION_DELETE`（削除）を指定します。AI アプリが、実行前に確認を出すかどうかの判断に使います。

処理を書くメソッドの引数名は、`inputSchema` の項目名とそろえてください。値は、名前で対応づけて渡されます。配列を返すツールには、`outputSchema: self::OUTPUT_SCHEMA` が必要です。

プラグインを有効にすると、「MCPサーバー管理」のツールの一覧に、提供元のプラグイン名と一緒に表示されます。

## 権限の決まり方
`getPermissionUrl()` は、そのツールと同じ操作をする管理用 API の、HTTP メソッドと URL を返します。URL は `/baser/api/admin` より後ろを書きます。

- システム管理グループのユーザーは、アクセスルールに関係なく実行できます
- ほかのユーザーは、その URL がアクセスルールで許可されているときだけ実行できます。プラグインに、その URL の管理用 API が必要です
- `GET` 以外を返したツールは、読み取りだけを許可した連携では実行できません。データを変えるツールで `GET` を返さないでください
- `false` を返したツールは、だれも実行できません

ID の一覧を受け取るなど、複数のものをまとめて扱うツールでは、この判定だけでは1件ずつの権限を確かめられません。ツールの処理の中で、対象ごとに確かめてください。

## 編集するツールの作り方
AI は、変えたい項目だけを送ります。送られなかった項目が消えたり、初期値に戻ったりしないように作ります。

- 送られなかった項目は変更しません。空文字が送られたら、その項目を空にします。区別できるように、PHP の引数の初期値は `null` にします
- `inputSchema` に `default` を書かないでください。AI が、その値を付けて送ることがあります

```php
public function editItem(int $id, ?string $name = null, ?string $description = null): array
{
    return $this->executeWithErrorHandling(function() use ($id, $name, $description) {
        // 送られた項目だけを残す（空文字は残る）
        $data = array_filter(compact('name', 'description'), fn($value) => $value !== null);
        // $data を保存する処理
        return $this->createSuccessResponse(['id' => $id] + $data, [], '商品を変更しました。');
    });
}
```

## 使える共通の処理
`BaseMcpTool` を継承すると、次の処理を使えます。

| メソッド | 内容 |
|---|---|
| `executeWithErrorHandling()` | 処理を実行し、例外が起きたら、AI に返すエラーに変えます |
| `createSuccessResponse()` | 戻り値を作ります。3つ目の引数にメッセージを渡すと、操作ログに残します |
| `createErrorResponse()` | 指定した文章を、エラーとして返します |
| `clampLimit()` | 一覧で受け取った件数を、上限に収めます。標準は20件、上限は100件です |
| `resolveLoginUserId()` | 操作しているユーザーの ID を取得します。操作したユーザーは、AI から引数で受け取らず、必ずこのメソッドで決めてください |
| `resolveActorId()` | 作成者として保存するユーザーの ID を決めます。ほかのユーザーを指定できるのは、システム管理グループだけです |

次のトレイト（`BcMcp\Mcp` 名前空間）も使えます。

| トレイト | 内容 |
|---|---|
| `ContentPlacementTrait` | コンテンツ一覧の中の置き場所（親フォルダ、サイト）を決めたり、移動できるか確かめたりします |
| `ContentUsageTrait` | 画像やファイルを使っている固定ページとブログ記事を探します |
| `SortTrait` | 並べ替えた後の順番を計算します |
| `UploadedImageTrait` | 引数で渡された画像を、保存できるファイルに変えます |

### 手元の画像やファイルを受け取る
AI に、ファイルの中身を文字列（`data:` で始まる形式）で送らせないでください。長い文字列になり、途中で止まることがあります。

標準のツールの `addImageUploadLink`（画像）と `addFileUploadLink`（PDF など。BcUploader が有効なサイトのみ）が、利用者がファイルをアップロードするためのリンクを作ります。画像を受け取るツールでは、`addImageUploadLink` が返した `upload:` で始まる値を引数で受け取り、`UploadedImageTrait` でファイルに変えます。

## 登録の処理で気をつけること
`getToolClasses()` と `registerTools()` は、ツールの一覧を作るときと、権限を確かめるときに、何度も呼ばれます。

- データベースの検索や、外部との通信など、時間のかかる処理を書かないでください
- ツールのクラスのコンストラクタに、必須の引数を付けないでください
- 別のプラグインが必要なツールは、`getToolClasses()` で、有効なときだけ返します

```php
public static function getToolClasses(): array
{
    $classes = [ItemsTool::class];
    if (\Cake\Core\Plugin::isLoaded('BcBlog')) {
        $classes[] = ItemPostsTool::class;
    }
    return $classes;
}
```

コマンドでの接続（stdio）では、1つのプロセスが動き続け、標準出力を MCP の通信に使います。ツールの中で画面への出力をしないでください。また、権限、ユーザー、設定の値を `static` 変数に控えると、変更が反映されないため、控えないでください。

## テストで確かめる
プラグインのユニットテストで、ツールが公開されることを確かめられます。

```php
use BcMcp\Mcp\McpToolRegistry;
use BcMcp\Mcp\PermissionManager;

public function testMcpTools()
{
    $registry = new McpToolRegistry();
    // 公開しなかったツールがない
    $this->assertSame([], $registry->getProblems());
    // 自分のプラグインのツールとして公開されている
    $this->assertSame('MyPlugin', $registry->getServerName('MyPlugin_getItems'));
    // 権限の URL が決まっている
    $this->assertNotFalse((new PermissionManager())->getPermissionUrl('MyPlugin_getItems', []));
}
```

このほかに、アクセスルールで許可したグループ、許可していないグループ、システム管理グループの3通りで、実行できるかどうかを確かめてください。

## 知っておくこと
- ツール名は、`MyPlugin_getItems` のように、プラグイン名を頭に付けてください。使える文字は、半角の英数字と `_`、`-` です。同じ名前のツールがあると、標準のツールが優先され、あとから読み込まれたツールは公開されません
- 次のどれかが1つでもあると、そのプラグインのツールは、すべて公開されません。ほかのプラグインのツールは、そのまま使えます
  - サーバーやツールのクラスが見つからない
  - 登録の途中で例外が起きた
  - ツールのクラスに `getPermissionUrl()` がない
  - ツール名に使えない文字がある
- 一覧に出ないときは、`logs/bc_mcp_error.log` に理由が記録されています
- 追加できるのはツールだけです。MCP のリソースとプロンプトは、権限を判定できないため公開しません
- ツールを止めたいサイトでは、サイトの `config/setting.php` で `BcMcp.disabledServers` にプラグイン名を指定します

```php
'BcMcp' => [
    'disabledServers' => ['MyPlugin'],
],
```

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

プラグインを有効にすると、「MCPサーバー管理」のツールの一覧に、提供元のプラグイン名と一緒に表示されます。

## 権限の決まり方
`getPermissionUrl()` は、そのツールと同じ操作をする管理用 API の、HTTP メソッドと URL を返します。URL は `/baser/api/admin` より後ろを書きます。

- システム管理グループのユーザーは、アクセスルールに関係なく実行できます
- ほかのユーザーは、その URL がアクセスルールで許可されているときだけ実行できます。プラグインに、その URL の管理用 API が必要です
- `GET` 以外を返したツールは、読み取りだけを許可した連携では実行できません。データを変えるツールで `GET` を返さないでください
- `false` を返したツールは、だれも実行できません

## 知っておくこと
- ツール名は、`MyPlugin_getItems` のように、プラグイン名を頭に付けてください。使える文字は、半角の英数字と `_`、`-` です。同じ名前のツールがあると、標準のツールが優先され、あとから読み込まれたツールは公開されません
- エラーなどで読み込めないプラグインは、そのプラグインのツールだけが公開されません。ほかのツールはそのまま使えます
- 一覧に出ないときは、`logs/bc_mcp_error.log` に理由が記録されています
- 追加できるのはツールだけです。MCP のリソースとプロンプトは、権限を判定できないため公開しません
- ツールを止めたいサイトでは、サイトの `config/setting.php` で `BcMcp.disabledServers` にプラグイン名を指定します

```php
'BcMcp' => [
    'disabledServers' => ['MyPlugin'],
],
```

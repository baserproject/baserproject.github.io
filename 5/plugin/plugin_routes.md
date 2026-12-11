# プラグインルーティング

プラグイン内にルーティング設定を記述する為のファイルを配置する事ができます。

プラグインフォルダ内に次のファイルを設置すると自動的に読み込まれます。

```shell
/plugins/{YourPluginName}/config/routes.php
```

`routes.php` では、`RouteBuilder` を受け取る無名関数を `return` します。

```php
<?php
// /plugins/{YourPluginName}/config/routes.php
use Cake\Routing\RouteBuilder;

return function (RouteBuilder $routes): void {
    $routes->connect('/your-plugin-name/hello', [
        'plugin' => 'YourPluginName',
        'controller' => 'Hello',
        'action' => 'index'
    ]);
};
```

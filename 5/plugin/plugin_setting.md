# プラグイン設定ファイル

baserCMSでは、CakePHP形式の設定ファイルを `config` ディレクトリに `setting.php` として配置すると自動的に読み込まれます。

```php
// 例
// /plugins/{YourPluginName}/config/setting.php
return ['Sample' => [
    'key1' => 'value1',
    'key2' => 'value2'
]];
```

- 設定は配列を `return` してください。baserCMS4 のように `$config = [...]` と書くだけでは読み込まれず、エラーになります。
- 返した配列は、そのまま Configure にマージされます（プラグイン名のキーは自動では付きません）。上記の例では `Configure::read('Sample.key1')` で値を取得できます。
- `setting.php` は、[プラグインブートストラップ](plugin_bootstrap)（`config/bootstrap.php`）より先に読み込まれます。

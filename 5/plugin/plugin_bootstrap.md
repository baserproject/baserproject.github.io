# プラグインブートストラップ

プラグイン用の起動処理を記述する為のファイルを配置する事ができます。

コントローラーが呼出される前に読み込まれますので、関数定義や、定数定義、Configure クラスの設定値書き換えなど自由自在に行えます。

利用するには、プラグインフォルダ内に次のファイルを設置します。

```shell
/plugins/{YourPluginName}/config/bootstrap.php
```

`bootstrap.php` は、[プラグイン設定ファイル](plugin_setting)（`config/setting.php`）を読み込んだ後に実行されるため、`setting.php` で定義した値を参照できます。

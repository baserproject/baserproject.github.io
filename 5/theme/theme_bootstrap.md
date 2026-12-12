# テーマブートストラップ

テーマブートストラップとは、そのテーマ内で利用する独自の関数や定数を定義したり、アプリケーション設定を再設定するなど出来る仕組みのことです。  

関数や定数の定義については通常のPHP構文で記述します。アプリケーション設定については、 Configure クラスを利用します。

具体的な設定は以下のファイルを作成して、そこに記述を行えば、自動的に読み込まれるようになります。

```shell
/plugins/{テーマのフォルダ}/config/bootstrap.php
```

Configure クラスによる設定の書き換えは次のように行います。

```php
\Cake\Core\Configure::write('SettingKey', 'SettingValue');
```

## 設定値は config/setting.php に書く

テーマの `config/setting.php` も、プラグインと同じように自動で読み込まれます。
アプリケーション設定の値や、[ショートコード](short_code) の登録は、`bootstrap.php` で `Configure::write()` を使うよりも、`config/setting.php` に配列を `return` する形で書くのが一般的です。

```php
<?php
// /plugins/{テーマのフォルダ}/config/setting.php
return [
    'SettingKey' => 'SettingValue',
];
```

詳しくは [プラグイン設定ファイル](../plugin/plugin_setting) をご覧ください。

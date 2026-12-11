# 5.2系のプラグインを 5.3系・5.4系 に移行

baserCMS 5.3 では、土台の CakePHP が 5.0 から 5.2 に上がりました。そのため、5.2系向けに作ったプラグインは、5.3系・5.4系でそのままでは動かなかったり、非推奨の警告が出たりする場合があります。

このページでは、5.2系のプラグインを 5.3系・5.4系に対応させるときに確認するところをまとめます。

- 対象：baserCMS 5.2系で動いていたプラグイン（コアプラグイン以外）
- 確認した版：baserCMS 5.3.3・5.4.3

5.0系から移行する場合は、先に [5.0系のプラグインを 5.1系 に移行](./migration_plugin_from_ver50) を確認してください。

## 版ごとの違い

| 版 | PHP | CakePHP | 主な変更 |
|---|---|---|---|
| 5.2系 | 8.1 以上 | 5.0 | |
| 5.3系 | 8.1 以上（8.5 まで対応） | 5.2 | PHP 8.5 と CakePHP 5.2 への対応 |
| 5.4系 | 8.1 以上（8.5 まで対応） | 5.2 | 5.3 の内容に加え、BurgerEditor と MCP サーバー（BcMcp）をコアプラグインとして同梱 |

5.3系と 5.4系は並行して更新されています。5.3.2 と 5.4.2 では、同じセキュリティ修正が両方に入っています。

## composer.json

プラグインの `composer.json` で baserCMS の版を指定している場合は、対応する版に変えます。

```json
"require-dev": {
    "baserproject/baser-core": "5.4.*"
}
```

PHP の要件は、5.2系と同じ `"php": ">=8.1"` のままで構いません。

## CakePHP 5.2 への対応（5.3 以降）

CakePHP 5.0 から 5.2 への変更のうち、プラグインで直すことが多いものです。詳しくは、ページ末尾の CakePHP の移行ガイドを参照してください。

### イベントリスナーから値を返さない
CakePHP 5.2 では、イベントリスナーの戻り値で結果を返す書き方が非推奨になりました。値を返すと、非推奨の警告が出ます。結果は `$event->setResult()` で設定します。

baserCMS のイベント（`BcModelEventListener` などを継承したリスナー）も同じです。

```php
// 5.2系までの書き方
public function baserCorePagesBeforeSave(Event $event)
{
    if (!$this->isValid($event->getData('entity'))) {
        return false;
    }
    return true;
}

// 5.3系以降の書き方
public function baserCorePagesBeforeSave(Event $event): void
{
    if (!$this->isValid($event->getData('entity'))) {
        $event->setResult(false);
    }
}
```

`false` を設定すると、それ以降のリスナーは呼ばれません。これは、これまで `false` を返した場合と同じです。

コントローラーの `beforeFilter()` でリダイレクトする場合も、レスポンスを返す代わりに `$event->setResult()` を使います。

```php
public function beforeFilter(EventInterface $event)
{
    parent::beforeFilter($event);
    if ($event->getResult()) return;

    if (!$this->isAllowed()) {
        $event->setResult($this->redirect(['action' => 'index']));
        return;
    }
}
```

### find() と get() には名前付き引数を使う
`find()` と `get()` に、オプションを配列で渡す書き方は非推奨です。名前付き引数を使います。

```php
// 非推奨
$this->Posts->find('all', ['conditions' => ['status' => true], 'order' => ['id' => 'DESC']]);
$this->Posts->get($id, ['contain' => ['Users']]);

// 推奨
$this->Posts->find()->where(['status' => true])->orderBy(['id' => 'DESC']);
$this->Posts->get($id, contain: ['Users']);
```

あわせて、`order()` は `orderBy()` に、`group()` は `groupBy()` に置き換えます。

### 検索結果の型を ResultSetInterface にする
`find()->all()` が返すクラスが変わりました。引数や戻り値の型に `ResultSetDecorator` を指定している場合は、`ResultSetInterface` か `iterable` にします。

baserCMS のメソッドでも、次の戻り値と引数の型が変わっています。これらを継承したり、型を指定して受け取ったりしている場合は合わせてください。

| メソッド | 5.2系 | 5.3系以降 |
|---|---|---|
| `BcContentsHelper::getTree()` の戻り値 | `ResultSetDecorator` | `ResultSetInterface` |
| `BcPageHelper::getPageList()` の戻り値 | `ResultSetDecorator` | `ResultSetInterface` |
| `MailFrontService::getUserMail()` などの `$mailFields` 引数 | `ResultSetInterface` | `iterable` |

### 同じ名前の関連や入力チェックを二度設定しない
CakePHP 5.2 では、次の場合に例外が出るようになりました。これまでは、後から設定したもので上書きされていました。

- `initialize()` で設定した関連（`hasMany()` や `belongsTo()` など）を、別の場所で同じ名前でもう一度設定する
  - 例外：`Association alias ... is already set.`
- 同じ項目に、同じ名前の入力チェックを二度設定する
  - 例外：`A validation rule with the name ... already exists`

関連を設定し直す場合は、先に削除します。

```php
if ($this->Posts->associations()->has('Comments')) {
    $this->Posts->associations()->remove('Comments');
}
$this->Posts->hasMany('Comments')->setFinder('published');
```

### マイグレーションの基底クラスを BaseMigration にする
cakephp/migrations 4.5 から、`AbstractMigration` と `AbstractSeed` が非推奨になりました。`BaseMigration` と `BaseSeed` を使います。

```php
// 5.2系まで
use Migrations\AbstractMigration;

class CreateYourPluginPosts extends AbstractMigration

// 5.3系以降
use Migrations\BaseMigration;

class CreateYourPluginPosts extends BaseMigration
```

`table()` の戻り値の型は `Migrations\Db\Table` です。

## baserCMS の変更

### キャプチャの描画は文字列を返す（5.3.0）
`BcCaptchaServiceInterface::render()` は、画像をそのまま出力する代わりに、画像のデータを文字列で返すようになりました。独自のキャプチャを実装している場合は、戻り値の型を `string` にして、画像のデータを返します。

### 同一オリジンの判定には isSameOriginAsCurrent() を使う（5.3.0）
`BcUtil::isSameReferrerAsCurrent()` は非推奨になりました。Referer だけを見ていて、スキームとポートを確かめないためです。`BcUtil::isSameOriginAsCurrent()` を使います。

### mark() は初期状態でエスケープする（5.3.2・5.4.2）
`BcBaserHelper::mark()` の第5引数 `$escape` の初期値が、`false` から `true` になりました。HTML を含む文字列を渡していて、エスケープせずに出したい場合は、`false` を指定します。その場合は、渡す文字列が安全かどうかを、呼び出す側で確かめてください。

### アクセスルールファイルを用意する（5.3.2・5.4.2）
アクセスルールファイル（`config/permission.php`）が無いプラグインの扱いが変わりました。

- 5.2系まで：アクセスルールを作り直すと、すべてのユーザーグループに、そのプラグインの全画面を許可するルールが作られました
- 5.3.2・5.4.2 以降：プラグインのインストール画面で「全てのユーザーで利用」を選んだときだけ、すべてを許可するルールが作られます。アクセスルールを作り直しても、作られません

管理者以外のユーザーにも使ってもらうプラグインは、アクセスルールファイルを用意してください。書き方は [アクセスルール](./access_rule#アクセスルールファイル) を参照してください。

### キャッシュクリアは POST で呼ぶ（5.3.2・5.4.2）
キャッシュクリア（`/baser/admin/baser-core/utilities/clear_cache`）は、POST だけを受け付けるようになりました。プラグインの画面からリンクしている場合は、`postLink()` を使います。

```php
<?php echo $this->BcAdminForm->postLink(
    'キャッシュクリア',
    ['plugin' => 'BaserCore', 'controller' => 'Utilities', 'action' => 'clear_cache']
) ?>
```

## 5.4系で変わること

### 標準のエディタが BurgerEditor になった（5.4.0）
5.4.0 以降に新しくインストールしたサイトでは、標準のエディタが BurgerEditor です。CKEditor を前提にしている（CKEditor のスタイルや設定を使っている）プラグインは、BurgerEditor のサイトでも動くか確認してください。

### テーブル構造をキャッシュする（5.4.2）
5.4.2 から、テーブル構造（カラムやインデックス）をキャッシュするようになりました（`config/install.php` の `cacheMetadata`）。

プラグインのインストールとアップデートでは、キャッシュが自動で消えます。それ以外の方法で、プラグインのテーブルにカラムを足した場合は、キャッシュを消してください。

```shell
bin/cake cache clear _cake_model_
```

### フォルダとファイルの権限は設定に従う（5.4.3）
`BcFolder::create()` と `BcFolder::copy()` で権限を省略したときの値が、`0777` から設定の値に変わりました。設定は、`BcApp.folderPermission`（フォルダ）と `BcApp.filePermission`（ファイル）です。

プラグインでフォルダやファイルを作るときは、`0777` を書かずに、権限を省略するか、`BcFolder::getFolderPermission()` の値を使ってください。

```php
// 5.2系まで
$folder = new BcFolder($path);
$folder->create(0777);

// 5.4.3 以降
$folder = new BcFolder($path);
$folder->create();
```

## ユニットテスト

プラグインに単体でユニットテストを流す仕組み（`tests/TestApp`）がある場合は、次の2点を直します。

### plugins.php の値を空の配列にする
CakePHP 5.2 では、`config/plugins.php` に書くプラグインの設定は配列でなければなりません。`null` を書いていると、`PluginCollection::create(): Argument #2 ($config) must be of type array, null given` のエラーになります。

```php
// tests/TestApp/config/plugins.php
return [
    'BaserCore' => [],
];
```

### テストで読み込むプラグインは BcApp.testAppPluginsToLoad に書く（5.3.0）
5.3.0 から、テストで読み込むプラグインは `BcApp.testAppPluginsToLoad` に書きます。`plugins.php` には `BaserCore` だけを書き、対象のプラグイン自身と、使うコアプラグインは `BcApp.testAppPluginsToLoad` に書きます。

```php
// tests/bootstrap.php
Configure::write('BcApp.testAppPluginsToLoad', [
    'YourPlugin',
    'BcBlog',
]);
```

両方に同じプラグインを書くと、`Plugin named 'YourPlugin' is already loaded` のエラーになります。

テストの流し方は [独自プラグインのユニットテスト](./unittest) を参照してください。

## 参考

- [CakePHP 5.1 移行ガイド](https://book.cakephp.org/5/ja/appendices/5-1-migration-guide.html)
- [CakePHP 5.2 移行ガイド](https://book.cakephp.org/5/ja/appendices/5-2-migration-guide.html)
- [Migrations 4.5 以降の BaseMigration](https://book.cakephp.org/migrations/4/ja/index.html)

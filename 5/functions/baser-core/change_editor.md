# エディタタイプ切り替え

baserCMSではCKEditorが標準のWYSIWYGエディタですが、エディタを利用しない設定にしたり、プラグインから別のエディタに切り替える事ができます。

## エディタの作成方法

### ヘルパーの作成
下記の場所にヘルパーを作成します。

```shell
/plugins/{PluginName}/src/View/Helper/{HelperNameHelper}.php
```

### editorメソッド定義
ヘルパー内には、editorメソッドを定義し、エディタを出力するコードを記述します。
その際、JavaScript等により $fieldName をベースとしたフォームコントロールに入力値が格納されるように実装します。

```php
// 例）/plugins/{PluginName}/src/View/Helper/SampleEditorHelper.php
<?php
namespace PluginName\View\Helper;

use Cake\View\Helper;

class SampleEditorHelper extends Helper {

    protected array $helpers = ['BaserCore.BcForm'];

    public function editor($fieldName, $options) {

        $editor = $this->build($fieldName, $options);
        $textarea = $this->BcForm->textarea($fieldName);
        return $editor . $textarea;
        
    }

    protected function build($fieldName, $options = []) {
        // エディタ生成処理
        return $editor;
    }

}
```

### 設定ファイル設置

設定ファイルを設定し、エディタ選択リストに作成したエディタを定義します。
 
```php
// /plugins/{PluginName}/config/setting.php
return ['BcApp' => [
    'editors' => ['PluginName.HelperName' => 'エディタ名']
]];
```

※ HelperNameには末尾のHelperは含めないようにします。  
※ {エディタ名}は選択リストに表示される名称です。  
※ 設定は配列を `return` してください。`$config = [...]` と書くだけでは読み込まれません。

実際の例として、コアプラグインの BurgerEditor（`/plugins/bc-burger-editor/`）では、`config/setting.php` で `'editors' => ['BcBurgerEditor.BurgerEditor' => 'BurgerEditor']` を定義し、`BurgerEditorHelper::editor()` でエディタを出力しています。

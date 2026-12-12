# テーマヘルパー

ヘルパーをテーマに同梱できる仕組みです。  
設置するだけで初期化せずともすぐに利用できます。

利用するには、テーマフォルダ内に次のフォルダを作成し、そこにヘルパーファイルを配置します。

```shell
/plugins/{テーマのフォルダ}/src/View/Helper/
```

なお、テーマヘルパーは以下のように「Helper」を継承して作成し、クラス名のサフィックスに `Helper` とつける必要があります。
namespace は `{テーマのフォルダ名}\View\Helper` とします。

```php
<?php
// /plugins/CorpTheme/src/View/Helper/SampleHelper.php
namespace CorpTheme\View\Helper;

use Cake\View\Helper;

class SampleHelper extends Helper
{
      public function display()
      {
          // 処理を書きます
      }
}
```

こうして作られた個別のヘルパーは、レイアウトテンプレートやエレメントテンプレート、固定ページなどから呼び出すことが出来ます。呼び出す場合はテンプレートの中で次のように記述します。

```php
<?php $this->Sample->display() ?>
```

## 自動で読み込まれる条件

- 読み込まれるのは、フロント画面で、現在適用しているテーマの `src/View/Helper/` にある `*Helper.php` だけです
- 管理画面や、適用していないテーマのヘルパーは読み込まれません
- namespace やクラス名が間違っているなどで読み込めなかったヘルパーは、エラーにならずに読み飛ばされます。`$this->Sample` が使えないときは、namespace・クラス名・ファイル名がそろっているか確かめてください


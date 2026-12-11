# エイリアスの追加

指定したコンテンツのエイリアスを作成します。

### 実行可能な権限
```
システム管理グループ、管理 API を許可したユーザーグループ（初期アクセスルールで許可）
```
 
### リクエスト
```
POST /baser/api/admin/baser-core/contents/add_alias.json
``` 

### リクエストボディ

| パラメーター名            | 型    | 必須  | 内容                             |
|--------------------|------|-----|--------------------------------|
| content[alias_id]  | 数値   | ●   | エイリアスの元になるコンテンツのID              |
| content[title]     | 文字列  | ●   | エイリアスのタイトル                     |
| content[name]      | 文字列  |     | URL上のファイル名<br>指定しない場合は title の値を使います。 |
| content[parent_id] | 数値   |     | 親となるコンテンツID                    |
| content[site_id]   | 数値   |     | サイトID                          |
| content[url]       | 文字列  |     | parent_id を指定しない場合に、このURLのフォルダの構成を site_id のサイトに作成し、その最下層のフォルダを親にします。 |

指定しない項目は、元のコンテンツの値を引き継ぎます。
content[alias_id] を指定しない場合は、ステータスコード 500 を返します。

### レスポンス例
#### レスポンスボディ
```json
{
    "content": {
        "alias_id": 5,
        "name": "about-alias",
        "plugin": "BaserCore",
        "type": "Page",
        "entity_id": 2,
        "url": "/about-alias",
        "site_id": 1,
        "main_site_content_id": null,
        "parent_id": 1,
        "title": "会社案内（エイリアス）",
        "description": "",
        "eyecatch": "",
        "author_id": 1,
        "layout_template": "",
        "status": true,
        "publish_begin": null,
        "publish_end": null,
        "self_status": true,
        "self_publish_begin": null,
        "self_publish_end": null,
        "exclude_search": false,
        "modified_date": null,
        "site_root": false,
        "deleted_date": null,
        "exclude_menu": false,
        "blank_link": false,
        "created_date": "2023-03-21T15:10:22+09:00",
        "created": "2023-03-21T15:10:22+09:00",
        "modified": "2023-03-21T15:10:22+09:00",
        "id": 12,
        "lft": 22,
        "rght": 23,
        "level": 1
    },
    "message": "会社案内（エイリアス） を作成しました。",
    "errors": null
}
```

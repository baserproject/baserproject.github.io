# カスタムエントリーの一覧取得

カスタムエントリーの一覧取得します。

## 実行に必要な権限

```
認証不要（公開されているデータのみ）
```

## リクエスト
```
GET /baser/api/bc-custom-content/custom_entries.json
```

### クエリパラメーター

| パラメーター名   | 型   | 必須  | 内容                     |
|-----------|-----|-----|------------------------|
| custom_table_id            | 数値 |  ● | カスタムテーブルID |
| limit             | 数値  |  | 取得件数                   |
| page              | 数値  |  | ページ数（limit と一緒に指定）                   |
| order             | 文字列 |  | ソートに使用するフィールド名（指定しない場合は並び替えをしません）            |
| direction         | 文字列 |  | ソートの方向 asc or desc（初期値：desc）  |
| custom_content_id | 数値  |  | カスタムコンテンツID              |
| title   | 文字列 |  | タイトル、または、スラッグ（あいまい検索）           |
| creator_id   | 文字列 |  | 作成者                    |
| published         | 文字列 |  | 公開日（完全一致）                  |
| publishedYear     | 数値  |  | 公開日の年                  |
| {フィールド名}     | 文字列 |  | 関連フィールドの設定で「テーマ、Web API において検索対象にする」にチェックを入れたフィールドの値で絞り込みます。パラメーター名は関連フィールドのフィールド名です |

> 公開されていないデータを取得するためのパラメーター（status など）は、公開 API では指定できません。指定すると 403 エラーになります。管理 API をご利用ください。

## レスポンス例

レスポンスに含まれるカスタムフィールドは、関連フィールドの設定で「Web API の返却値に含める」にチェックを入れたものだけです。

### レスポンスボディ

```json
{
  "entries": [
    {
      "id": 3,
      "custom_table_id": 5,
      "name": "工業",
      "title": "工業",
      "parent_id": null,
      "lft": 1,
      "rght": 2,
      "level": 0,
      "status": false,
      "publish_begin": null,
      "publish_end": null,
      "published": null,
      "creator_id": null,
      "modified": "2023-04-06T13:10:10+09:00",
      "created": "2023-04-06T13:00:12+09:00",
      "custom_table": {
        "id": 5,
        "type": "1",
        "name": "country",
        "title": "国",
        "display_field": "1",
        "has_child": true,
        "created": "2023-04-06T10:30:45+09:00",
        "modified": "2023-04-06T10:30:45+09:00"
      }
    },
    ...
  ],
  "message": null
}

```

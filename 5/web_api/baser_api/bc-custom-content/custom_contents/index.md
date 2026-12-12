# カスタムコンテンツの一覧取得

カスタムコンテンツの一覧情報を取得します。

## 実行に必要な権限

```
認証不要（公開されているデータのみ）
```

## リクエスト
```
GET /baser/api/bc-custom-content/custom_contents.json
```

### クエリパラメーター

| パラメーター名   | 型   | 必須  | 内容                |
|-----------|-----|-----|-------------------|
| limit             | 数値  |  |  取得件数                                     |
| page              | 数値  |  | ページ数                                     |
| description   | 文字列 |  |  説明文（あいまい検索）                      |

> 公開されていないデータを取得するためのパラメーター（status など）は、公開 API では指定できません。指定すると 403 エラーになります。管理 API をご利用ください。

## レスポンス例

### レスポンスボディ

```json
{
  "customContents": [
    {
      "id": 2,
      "custom_table_id": 5,
      "description": "",
      "template": "default",
      "widget_area": null,
      "list_count": 10,
      "list_order": "id",
      "list_direction": "DESC",
      "created": "2023-04-06T10:48:12+09:00",
      "modified": "2023-04-06T10:48:12+09:00"
    },
    ...
  ]
}
```

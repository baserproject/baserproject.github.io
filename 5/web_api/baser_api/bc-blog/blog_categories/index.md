# ブログカテゴリ一覧の取得

ブログカテゴリの一覧を取得します。

### 実行可能な権限
```
認証不要（公開されているデータのみ）
```

### URL
```
GET /baser/api/bc-blog/blog_categories.json
``` 

### クエリパラメーター

| パラメーター名 | 型 | 内容 |
| --- | --- | --- |
| blog_content_id | 数値 | ブログコンテンツID（必須。指定しない場合はエラーになります） |

> 公開されていないデータを取得するためのパラメーター（status など）は、公開 API では指定できません。指定すると 403 エラーになります。管理 API をご利用ください。

### レスポンス例
#### レスポンスボディ
```json
{
  "blogCategories": [
    {
      "id": 1,
      "blog_content_id": 2,
      "no": 1,
      "name": "release",
      "title": "プレスリリース",
      "status": true,
      "parent_id": null,
      "lft": 1,
      "rght": 2,
      "created": "2023-03-29T21:50:36+09:00",
      "modified": "2023-03-30T16:02:15+09:00"
    },
    ...
  ],
  "message": null
}

```

# ブログカテゴリ一覧の取得

ブログカテゴリの一覧を取得します。

### 実行可能な権限
```
システム管理グループ、管理 API を許可したユーザーグループ（初期アクセスルールで許可）
```

### URL
```
GET /baser/api/admin/bc-blog/blog_categories.json
```

認証なしで公開されているデータを取得する場合は、[公開 API](/5/web_api/baser_api/bc-blog/blog_categories/index) をご利用ください。

### クエリパラメーター

| パラメーター名 | 型 | 必須 | 内容 |
| --- | --- | --- | --- |
| blog_content_id | 数値 | ● | ブログコンテンツID |
| status | 文字列 | | publish：公開状態の記事のみ<br>all：全て |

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

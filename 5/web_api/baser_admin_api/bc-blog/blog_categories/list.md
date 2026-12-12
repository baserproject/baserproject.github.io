# ブログカテゴリ一覧の取得

ブログカテゴリの一覧を取得します。

### 実行可能な権限
```
システム管理グループ、管理 API を許可したユーザーグループ（初期アクセスルールで許可）
```

### URL
```
GET /baser/api/admin/bc-blog/blog_categories/list.json
```

認証なしで公開されているデータを取得する場合は、[公開 API](/5/web_api/baser_api/bc-blog/blog_categories/list) をご利用ください。

### クエリパラメーター

| パラメーター名 | 型 | 必須 | 内容 |
| --- | --- | --- | --- |
| blog_content_id | 数値 | ● | ブログコンテンツID |

### レスポンス例
#### レスポンスボディ
```json
{
  "blogCategories": {
    "3": "test title",
    ...
  },
  "message": null
}

```

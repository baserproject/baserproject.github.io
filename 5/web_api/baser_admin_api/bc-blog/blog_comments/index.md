# ブログコメント一覧の取得

ブログコメントの一覧を取得します。

### 実行可能な権限
```
システム管理グループ、管理 API を許可したユーザーグループ（初期アクセスルールで許可）
```

### URL
```
GET /baser/api/admin/bc-blog/blog_comments.json
```

認証なしで公開されているデータを取得する場合は、[公開 API](/5/web_api/baser_api/bc-blog/blog_comments/index) をご利用ください。

### クエリパラメーター

### クエリパラメーター

| パラメーター名 | 型 | 内容                          |
| --- | --- |-----------------------------|
| status | 文字列 | publish：公開状態の記事のみ<br>all：全て |
| limit | 数値 | 取得件数                        |
| blog_post_id | 数値 | ブログポストID                    |

### レスポンス例
#### レスポンスボディ
```json
{
  "blogComments": [
    {
      "id": 1,
      "blog_content_id": 1,
      "blog_post_id": 1,
      "no": 1,
      "status": true,
      "name": "ベトナムくん",
      "email": "",
      "url": "",
      "message": "最高！",
      "created": "2023-03-30T19:33:00+09:00",
      "modified": "2023-03-30T19:33:00+09:00"
    },
    ...
  ]
}

```

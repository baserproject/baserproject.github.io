# ブログタグの単一取得

指定したブログタグのを取得します。

### 実行可能な権限
```
システム管理グループ、管理 API を許可したユーザーグループ（初期アクセスルールで許可）
```

### URL
```
GET /baser/api/admin/bc-blog/blog_tags/{blogTagId}.json
```

認証なしで公開されているデータを取得する場合は、[公開 API](/5/web_api/baser_api/bc-blog/blog_tags/view) をご利用ください。

### クエリパラメーター

| パラメーター名 | 型 | 内容 |
| --- | --- | --- |
| blogTagId | 数値 | ブログタグID |

### レスポンス例
#### レスポンスボディ
```json
{
  "blogTag": {
    "id": 1,
    "name": "新製品",
    "created": "2023-03-29T21:50:36+09:00",
    "modified": "2023-03-30T17:30:45+09:00"
  },
  "message": null
}

```

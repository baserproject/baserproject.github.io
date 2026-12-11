# 検索インデックスの再構築

検索インデックスを再構築します。

### 実行可能な権限
```
システム管理グループ（ほかのユーザーグループは初期アクセスルールで不可）
```

### リクエスト
```
POST /baser/api/admin/bc-search-index/search_indexes/reconstruct.json
```

### レスポンス例
#### レスポンスボディ
```json
{
  "message": "検索インデックスの再構築に成功しました。",
  "errors": null
}

```

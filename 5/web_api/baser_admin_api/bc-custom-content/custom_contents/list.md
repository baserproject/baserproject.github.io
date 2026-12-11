# カスタムコンテンツのリスト取得

カスタムコンテンツをリストします。

## 実行に必要な権限

```
システム管理グループ、管理 API を許可したユーザーグループ（初期アクセスルールで許可）
```

## リクエスト
```
GET /baser/api/admin/bc-custom-content/custom_contents/list.json
```

## レスポンス例

### レスポンスボディ

```json
{
  "customContents": {
    "1": "ベトナム",
    ...
  }
}

```

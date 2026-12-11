# エディターテンプレートのリスト取得

エディターテンプレートのリストを取得します

## 実行に必要な権限

```
システム管理グループ、管理 API を許可したユーザーグループ（初期アクセスルールで許可）
```

## リクエスト
```
GET /baser/api/admin/bc-editor-template/editor_templates/list.json
```

## レスポンス例

### レスポンスボディ

```json
{
  "editorTemplates": {
    "1": "画像（左）とテキスト",
    ...
  }
}
```

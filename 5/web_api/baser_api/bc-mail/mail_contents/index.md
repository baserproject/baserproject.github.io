# メールコンテンツの一覧取得

メールコンテンツの一覧を表示します。

### 実行可能な権限
```
認証不要（公開されているデータのみ）
```

### リクエスト
```
GET /baser/api/bc-mail/mail_contents.json
``` 

### クエリパラメーター

| パラメーター名           | 型 | 内容                                  |
|-------------------| --- |-------------------------------------|
| limit             | 数値 | 取得件数                                |
| page              | 数値 | ページ数                                |
| order   | 文字列 | 並び替え                                |

> 公開されていないデータを取得するためのパラメーター（status など）は、公開 API では指定できません。指定すると 403 エラーになります。管理 API をご利用ください。


### レスポンス例
#### レスポンスボディ
```json
{
  "mailContents": [
    {
      "id": 1,
      "description": "<p>このコンテンツはメールフォーム機能により作られており、この文章については管理画面の [お問い合わせ] &rarr; [設定] より更新ができます。また、メールフォームは [コンテンツ管理] よりいくつでも作成することができます。</p>",
      "sender_1": "",
      "sender_2": "",
      "sender_name": "テスト名",
      "subject_user": "テストユーザー",
      "subject_admin": "テストアドミン",
      "form_template": "default",
      "mail_template": "mail_default",
      "redirect_url": "/",
      "widget_area": null,
      "ssl_on": false,
      "save_info": true,
      "auth_captcha": true,
      "publish_begin": null,
      "publish_end": null,
      "created": "2023-03-29T21:50:36+09:00",
      "modified": "2023-04-03T15:27:27+09:00"
    },
    ...
  ]
}

```

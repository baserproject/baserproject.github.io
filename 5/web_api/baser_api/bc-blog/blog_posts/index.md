# ブログ記事一覧の取得

ブログ記事の一覧を取得します。

### 実行可能な権限
```
認証不要（公開されているデータのみ）
```
 
### URL
```
GET /baser/api/bc-blog/blog_posts.json
``` 

### クエリパラメーター

| パラメーター名 | 型 | 内容 |
| --- | --- | --- |
| limit | 数値 | 取得件数（別名：num） |
| page | 数値 | ページ数 |
| order | 文字列 | ソートに使用する属性名 （初期値：posted、別名：sort）|
| direction | 文字列 | ソートの方向 asc、desc、random（初期値：desc）|
| id | 数値 | ブログ記事ID（別名：postId） |
| no | 数値 | ブログ記事NO（ブログごとの記事番号のため、blog_content_id か contentUrl と一緒に指定してください） |
| title | 文字列 | タイトル（あいまい検索） |
| user_id | 数値 | 作成者のユーザーID |
| blog_content_id | 数値 | ブログコンテンツID |
| site_id | 数値 | サイトID（別名：siteId） |
| contentUrl | 文字列 | URL |
| blog_tag_id | 数値 | ブログタグID |
| blog_category_id | 数値 | ブログカテゴリID |
| category | 文字列 | ブログカテゴリ名 |
| tag | 文字列 | ブログタグ名 |
| year | 文字列 | 作成年 |
| month | 文字列 | 作成月 |
| day | 文字列 | 作成日にち |
| keyword | 文字列 | タイトル、概要、詳細より検索をするための文字列を指定（あいまい検索） |

> 公開されていないデータを取得するためのパラメーター（status など）は、公開 API では指定できません。指定すると 403 エラーになります。管理 API をご利用ください。

### レスポンス例
#### レスポンスボディ
```json
{
    "blogPosts": [
        {
            "id": 2,
            "blog_content_id": 1,
            "no": 2,
            "name": null,
            "title": "ブログ機能について説明します",
            "content": "<p>この文章はブログ記事の [概要] 欄に入力されています。...",
            "blog_category_id": 1,
            "user_id": 1,
            "status": true,
            "posted": "2022-10-01T09:00:00+09:00",
            "content_draft": "",
            "detail_draft": "",
            "publish_begin": null,
            "publish_end": null,
            "exclude_search": false,
            "eye_catch": "2016/08/00000002_eye_catch.jpg",
            "created": "2022-10-01T09:00:00+09:00",
            "modified": "2022-10-01T09:00:00+09:00",
        },
        ...    
    ]
}
```

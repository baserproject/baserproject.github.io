# AIエージェント連携（BcMcp）

AIエージェント連携の、サーバーの準備と仕組みを説明します。サイトを作る人やサーバーを管理する人に向けたページです。管理画面での使い方とAIエージェントの設定は、運用ガイドの「[AIエージェント連携](../../operation/application/ai_agent)」を見てください。

このページの内容は baserCMS 5.4.4 の BcMcp プラグインで確かめています。

## 仕組みの概要
BcMcp プラグインは、baserCMS を MCP（Model Context Protocol）のサーバーにします。AIエージェントは HTTP で baserCMS につなぎ、OAuth 2.0 で認可を受けてから、ツール（固定ページやブログ記事を操作する機能）を呼び出します。

MCPサーバーは、baserCMS へのリクエストの中で動きます。常駐するプロセスを立てる必要はありません。手元の開発環境では、HTTP の代わりにコマンドでつなぐこともできます。

## サーバーの準備
### HTTPS で公開する
AIエージェントをつなぐには、サイトを HTTPS で公開している必要があります。多くのAIエージェントは、自己署名証明書のサーバーにつなげません。正式な証明書を設置してください。手元の開発環境では、公開せずにコマンドでつなげます。「[ローカル環境につなぐ](#ローカル環境につなぐ)」を見てください。

### サーバーの設定
サーバーによっては、`.htaccess` などの設定を足す必要があります。設定のしかたは、運用ガイドの「[接続できないとき](../../operation/application/ai_agent#接続できないとき)」を見てください。

- PHP に `Authorization` ヘッダーが届かないサーバー（CGI 方式など）
- サイト全体に Basic 認証をかけている環境
- CDN やリバースプロキシの後ろで動かしている環境

### 書き込みの権限
BcMcp をインストールするとき、次のファイルに書き込みます。ルート直下の「config」フォルダと「config/.env」に、書き込みの権限を付けてからインストールしてください。

| ファイル | 書き込む内容 |
|---|---|
| `config/.env` | `OAUTH2_ENC_KEY`（OAuth 2.0 で使う暗号化キー）、`USE_CORE_API=true`、`USE_CORE_ADMIN_API=true` |
| `config/jwt.key`・`config/jwt.pem` | Web API の認証に使う鍵。無いときだけ作ります |

```shell
chmod 777 config
chmod 666 config/.env
```

`OAUTH2_ENC_KEY` を書き込めなかったときは、インストールが失敗します。理由はログに記録されます。

`USE_CORE_API` と `USE_CORE_ADMIN_API` を書き込むので、BcMcp をインストールすると、Web API も有効になります。Web API については「[REST API](../baser-core/rest_api)」を見てください。

## 接続の窓口
BcMcp は、次の URL を用意します。

| URL | 用途 |
|---|---|
| `/bc-mcp` | MCPサーバーの接続先（AIエージェント設定用URL） |
| `/.well-known/oauth-protected-resource` | 保護リソースのメタデータ |
| `/.well-known/oauth-authorization-server` | 認可サーバーのメタデータ |
| `/bc-mcp/oauth2/register` | 動的クライアント登録 |
| `/bc-mcp/oauth2/authorize` | 認可。ログインしたユーザーが「許可」を押す画面です |
| `/bc-mcp/oauth2/token` | トークンの発行 |
| `/bc-mcp/oauth2/revoke` | トークンの取り消し |
| `/bc-mcp/oauth2/verify` | トークンの確認（イントロスペクション） |

AIエージェントには `/bc-mcp` だけを登録します。ほかの URL は、AIエージェントがメタデータを読んで自動で使います。

## 認可の流れ
1. AIエージェントが、トークンを付けずに `/bc-mcp` につなぎます。baserCMS は 401 を返し、`WWW-Authenticate` ヘッダーで保護リソースのメタデータの場所を伝えます
2. AIエージェントは、メタデータを読んで、動的クライアント登録でクライアントを登録します
3. ブラウザで認可の画面が開きます。管理画面にログインしたユーザーが「許可」を押すと、認可コードが発行されます
4. AIエージェントは、認可コードをアクセストークンと交換し、以降は `Authorization` ヘッダーにトークンを付けてツールを呼び出します

認可の方式は次のとおりです。

| 項目 | 内容 |
|---|---|
| 方式 | 認可コード（PKCE の `S256` が必須）とリフレッシュトークン |
| クライアントの認証 | なし（クライアントシークレットを使わない、公開クライアント） |
| スコープ | `mcp:read`・`mcp:write` |
| アクセストークンの有効期限 | 3600秒（1時間）。切れたらリフレッシュトークンで取り直します |
| リダイレクト先 | `https` の URL か、`127.0.0.1`・`[::1]`・`localhost` の `http` の URL だけを登録できます |
| 対応する MCP の版 | 2026-07-28・2025-11-25・2025-06-18・2025-03-26・2024-11-05 |

## 利用できるツール
5.4.4 の BcMcp が提供するツールは次のとおりです。管理画面の「MCPサーバー管理」の「利用可能なツール」でも確かめられます。

| 対象 | ツール |
|---|---|
| サーバーの情報 | `serverInfo`（システム管理グループだけ） |
| サーバーキャッシュ | `clearServerCache` |
| 操作ログ | `getOperationLogs` |
| システム基本設定 | `getSiteConfigs` `editSiteConfigs`（システム管理グループだけ） |
| サイト | `getSites` `getSite` `addSite` `editSite` |
| テーマ設定 | `getThemeConfigs` `editThemeConfigs`（「BcThemeConfig」が有効なサイトで、システム管理グループだけ） |
| テーマ作り | `checkTheme` `getThemeHelpers` `diagnosePage`（システム管理グループだけ。使い方は「[AIとテーマを作る](../../theme/ai_theme)」） |
| SEO設定 | `getSeoMeta` `editSeoMeta`（「BcSeo」が有効なサイトだけ） |
| 固定ページ | `getPages` `getPage` `addPage` `editPage` `deletePage` |
| コンテンツの並び順 | `getContents` `sortContents` |
| ゴミ箱 | `getTrashContents` `restoreContent` |
| コンテンツの複製 | `copyContent`（固定ページ・ブログ・メールフォーム） |
| エイリアス | `addContentAlias` `editContentAlias` `deleteContentAlias` |
| リンク | `getContentLinks` `getContentLink` `addContentLink` `editContentLink` `deleteContentLink`（「BcContentLink」が有効なサイトだけ） |
| プレビュー | `getPreviewLink` |
| コンテンツフォルダ | `getContentFolders` `getContentFolder` `addContentFolder` `editContentFolder` `deleteContentFolder` |
| ブログ | `getBlogContents` `getBlogContent` `addBlogContent` `editBlogContent` `deleteBlogContent` |
| ブログ記事 | `getBlogPosts` `getBlogPost` `addBlogPost` `editBlogPost` `deleteBlogPost` `copyBlogPost` |
| ブログカテゴリ | `getBlogCategories` `getBlogCategory` `addBlogCategory` `editBlogCategory` `deleteBlogCategory` |
| ブログタグ | `getBlogTags` `getBlogTag` `addBlogTag` `editBlogTag` `deleteBlogTag` |
| カスタムコンテンツ | `getCustomContents` `getCustomContent` `addCustomContent` `editCustomContent` `deleteCustomContent` |
| カスタムエントリー | `getCustomEntries` `getCustomEntry` `addCustomEntry` `editCustomEntry` `deleteCustomEntry` |
| カスタムフィールド | `getCustomFields` `getCustomField` `addCustomField` `editCustomField` `deleteCustomField` |
| カスタムテーブル | `getCustomTables` `getCustomTable` `addCustomTable` `editCustomTable` `deleteCustomTable` |
| カスタムリンク | `getCustomLinks` `getCustomLink` `addCustomLink` `editCustomLink` `deleteCustomLink` |
| メールフォーム | `getMailContents` `getMailContent` `addMailContent` `editMailContent` `deleteMailContent` |
| メールフォームの入力項目 | `getMailFields` `getMailField` `addMailField` `editMailField` `deleteMailField` `sortMailFields` |
| 画像のアップロード | `addImageUploadLink` |
| アップロード管理のファイル | `addFileUploadLink` `getUploaderFiles` `addUploaderFiles` `editUploaderFile` `deleteUploaderFile` `getUploaderCategories`（「BcUploader」が有効なサイトだけ） |
| BurgerEditor の画像 | `getBurgerEditorImages` `addBurgerEditorImages` `deleteBurgerEditorImage`（「BcBurgerEditor」が有効なサイトだけ） |
| ユーザー・ユーザーグループ | `getUsers` `getUser` `getUserGroups` |
| ユーザーの追加・編集 | `addUser` `editUser`（初期状態では使えません。「[設定](#設定)」の `allowUserManagement` で有効にします） |

ツールは、連携を許可したユーザーの権限で動きます。権限は Admin Web API の設定に従います。設定のしかたは、運用ガイドの「[AIエージェント連携](../../operation/application/ai_agent)」の「権限について」を見てください。

`serverInfo` と、システム基本設定、テーマ設定、テーマ作り、ユーザー・ユーザーグループのツールを使えるのは、システム管理グループのユーザーが許可した連携だけです。ほかのグループは、アクセスルールで許可していても使えません。`getUser` は、メールアドレスとアカウント名も返します。

`editSiteConfigs` で変更できるのは、GoogleMaps住所、Google Analytics のトラッキングID、標準ウィジェットエリア、コンテンツフォルダの一覧機能、初期一覧件数、ログインページのクレジット表示、サイドバーのバナー表示、エディタの改行モードです。メールの送信設定、セキュリティ、公開状態など、ほかの項目は管理画面で変更してください。

`getSites` はサイトの一覧を、`getSite` は指定したサイトを取得します。`getSite` で ID を省略すると、メインサイトを取得します。どちらも、URL、公開状態、言語、デバイス、テーマ名、選べるテーマ（`selectableThemes`）も返します。

`addSite` は、英語版やスマートフォン版などのサブサイトを追加します。識別名称、サイト名、サイトタイトルが必須です。公開状態を省略すると、非公開で作ります。

`editSite` で変更できるのは、サイト名（50文字まで）、サイトタイトル（255文字まで）、説明文（255文字まで）、テーマです。サイト名とサイトタイトルは空にできません。説明文は、空にすると消去します。サブサイトでは、公開状態、言語、デバイス、メインサイトとの連携も変更できます。変更前と変更後の値を返し、操作ログに記録します。サブサイトの削除、識別名称とエイリアスの変更、ドメインの設定は、管理画面で行ってください。

- テーマは `selectableThemes` から選びます。サブサイトでは、空文字を指定するとメインサイトのテーマに従います。テーマに付属するプラグインがあれば、一緒にインストールします。初期データは読み込みません
- メインサイトのテーマを変えると、テーマ設定の色は、新しいテーマの標準の色に戻ります
- 言語とデバイスは、システム基本設定でそれぞれの機能を有効にしているときだけ指定できます
- 説明文は、SEO設定（BcSeo）のディスクリプションです。「BcSeo」が有効なサイトだけで扱えます

アクセスルールの初期状態では、サイトのツールを使えるのはシステム管理グループだけです。`addSite` と `editSite` には、書き込みの許可（`mcp:write`）が必要です。

`editThemeConfigs` は、テーマの4つの色、ロゴ、5つまでのメインイメージを変更します。設定はすべてのサイトで共通で、すぐに公開ページへ反映されます。色を変更できるのは、`css/config.css` を持つテーマです。画像を差し替えたり外したりすると、前の画像には戻せません。

`getSeoMeta` と `editSeoMeta` は、サイト、フォルダ、固定ページ、ブログ、ブログカテゴリ、ブログ記事、メールフォーム、カスタムコンテンツ、カスタムエントリーの SEO設定を扱います。対象によって、使えない項目があります。`getSeoMeta` が返すのは、対象に直接設定した値です。取得には対象を閲覧する権限、変更には対象を編集する権限が必要です。

`getContents` は、フォルダの直下にあるコンテンツを、固定ページ・フォルダ・ブログ・メールフォームなどの種類を問わず、今の並び順で取得します。`sortContents` は、同じフォルダの中で、コンテンツの並び順を変更します。ナビゲーションメニューの順番も変わりますが、URL は変わりません。メインサイトと連携しているサブサイトでは、対応するコンテンツも同じ順番に並びます。別のフォルダへ移すときは、`editPage` や `editContentFolder` などで親フォルダを変えてください。

`sortMailFields` は、メールフォームの入力項目の並び順を変更します。フォームの表示が崩れるため、同じグループの入力項目が離れる並べ方はできません。

`sortContents` と `sortMailFields` は、変更前と変更後の並びを返し、操作ログに記録します。管理画面での並べ替えと同じアクセスルールに従い、書き込みの許可（`mcp:write`）が必要です。アクセスルールの初期状態では、入力項目の並べ替えを使えるのはシステム管理グループだけです。

固定ページ、フォルダ、ブログ、メールフォーム、カスタムコンテンツ、リンクを削除すると、ゴミ箱に入ります。`restoreContent` で1件ずつ戻せますが、サイトルートの直下に、非公開で戻ることがあります。中にコンテンツがあるフォルダは、`includeChildren` を指定したときだけ、中身ごとゴミ箱へ移します。ブログ記事やカスタムエントリーなど、ほかのものは、ゴミ箱に入らずに削除されます。

`copyContent` と `copyBlogPost` は、非公開の状態で複製します。`copyContent` で複製できるのは、同じサイトの中だけです。ブログは記事ごと、メールフォームは入力項目ごと複製します。

`deleteContentAlias` で削除したエイリアスは、ゴミ箱に入らず、すぐに削除されます。元のコンテンツは残ります。

`getPreviewLink` は、公開する前の見た目を確かめる、管理画面のプレビューのリンクを返します。対象を閲覧する権限が必要です。リンクを開けるのは管理画面にログインできる人で、表示できる範囲は、その人の管理画面の権限によります。`draft` を指定すると、固定ページとブログ記事では、保存した草稿を表示します。

`getOperationLogs` は、操作ログを新しい順に返します。言葉、ユーザー、期間のほか、`onlyMcp` で MCP からの操作だけに絞り込めます。`clearServerCache` は、管理画面の「サーバーキャッシュを削除する」と同じです。どちらも、対応するアクセスルールがあるユーザーが使えます。

`addImageUploadLink` は、画像をアップロードするページのリンクを作ります。上げた画像は、使うまで `tmp/bc_mcp/uploads/` に保管します。複数台のサーバーで運用していて `tmp` を共有していない場合は、画像が見つからないことがあります。

`addFileUploadLink` は、「アップロード管理」に登録するファイルをアップロードするページのリンクを作ります。上げたファイルは、登録するまで `tmp/bc_mcp/files/` に保管します。受け付ける形式は `BcUploader.allowedExt` に従いますが、SVG や HTML などは、設定していても受け付けません。`editUploaderFile` でファイルを差し替えると、URL は変わらず、差し替える前の中身には戻せません。

`addBurgerEditorImages` で登録した画像には、BurgerEditor の `afterImageSave` イベントが発行されません。このイベントで画像を加工するプラグインを使っている場合は、管理画面からアップロードしてください。

## 設定
BcMcp の設定は、プラグインの `config/setting.php` の `BcMcp` キーにあります。

| キー | 標準の値 | 内容 |
|---|---|---|
| `allowedOrigins` | `[]` | ブラウザから送られた Origin ヘッダーを許可するリスト。空のときは、自サイトのオリジン（`SITE_URL`）だけを許可します。Origin ヘッダーの無いリクエスト（サーバーどうしの通信）は確かめません |
| `availableServers` | `BaserCore`・`BcBlog`・`BcCustomContent`・`BcMail`・`BcBurgerEditor`・`BcContentLink`・`BcSeo`・`BcThemeConfig`・`BcUploader` | 提供するMCPサーバー（ツールのまとまり）の一覧。プラグインからも追加できます（「[MCPツールを追加する](../../plugin/mcp_tools)」） |
| `disabledServers` | `[]` | ツールを提供しないMCPサーバーの一覧。`availableServers` のキー（プラグイン名）を、サイトの `config/setting.php` で指定します |
| `allowUserManagement` | `false` | ユーザーを追加・編集するツールを提供するかどうか。有効にするときは、サイトの `config/setting.php` の `BcMcp` キーに `true` を設定します。追加したユーザーは、必ず無効な状態になります |
| `registration.maxPerHour` | `10` | 同じ IP アドレスから、1時間に動的クライアント登録できる件数 |
| `registration.unusedClientRetentionDays` | `30` | 一度も認可に使われなかったクライアントを残しておく日数 |

## ログ
MCPサーバーのログは `logs/mcp.log` に記録されます（info と error）。接続がうまくいかないときは、管理画面の「MCPサーバー管理」の「直近の接続状況」とあわせて確かめてください。

## ローカル環境につなぐ
手元の開発環境の baserCMS には、AI アプリからコマンドでつなげます。サイトの公開も、証明書の用意も、OAuth の許可も要りません。

使えるのは、手元のパソコンで動く AI アプリ（Claude のデスクトップアプリ、Claude Code、Visual Studio Code、Codex など）です。Web 版の Claude.ai やスマートフォンのアプリからは、この方法ではつなげません。

この機能は baserCMS 5.4.4 以降で使えます。

### つなぎ方
先に、管理画面の「プラグイン管理」で BcMcp を有効にしておきます。有効でないと、コマンドが見つからないというエラーになります。

AI アプリの設定に、次のコマンドを登録します。コマンドの起動と終了は AI アプリが行うので、自分で実行する必要はありません。

```shell
php -d display_errors=stderr /path/to/basercms/bin/cake.php bc_mcp.server --user 1
```

| 指定 | 内容 |
|---|---|
| `/path/to/basercms` | baserCMS を設置したフォルダ。絶対パスで書きます |
| `--user` | 操作するユーザーの ID（必須）。このユーザーの権限で動きます |
| `-d display_errors=stderr` | PHP の警告が通信に混ざって、接続が切れるのを防ぎます。外さないでください |

Docker で動かしている場合は、同じコマンドの前に `docker exec` を付けます。`bc-php` は、使っているコンテナの名前に置き換えてください。

```shell
docker exec -i -u www-data bc-php php -d display_errors=stderr /var/www/html/bin/cake.php bc_mcp.server --user 1
```

`-u www-data` は、作られるファイルの所有者を Web サーバーとそろえるための指定です。付けないと、管理画面から画像などを変更できなくなることがあります。Docker を使わない場合も、Web サーバーと別のユーザーで動かすときは、`tmp`・`logs`・`webroot/files` に両方から書き込めるようにしてください。

### AI アプリの設定例
**Claude のデスクトップアプリ**（`claude_desktop_config.json`）

```json
{
  "mcpServers": {
    "basercms": {
      "command": "php",
      "args": ["-d", "display_errors=stderr", "/path/to/basercms/bin/cake.php", "bc_mcp.server", "--user", "1"]
    }
  }
}
```

Docker の場合は、次のように書きます。

```json
{
  "mcpServers": {
    "basercms": {
      "command": "docker",
      "args": [
        "exec", "-i", "-u", "www-data", "bc-php",
        "php", "-d", "display_errors=stderr", "/var/www/html/bin/cake.php", "bc_mcp.server", "--user", "1"
      ]
    }
  }
}
```

**Claude Code**

```shell
claude mcp add basercms -- php -d display_errors=stderr /path/to/basercms/bin/cake.php bc_mcp.server --user 1
```

**Visual Studio Code**（`mcp.json`）

```json
{
  "servers": {
    "basercms": {
      "type": "stdio",
      "command": "php",
      "args": ["-d", "display_errors=stderr", "/path/to/basercms/bin/cake.php", "bc_mcp.server", "--user", "1"]
    }
  }
}
```

**Codex**（`~/.codex/config.toml`）

```toml
[mcp_servers.basercms]
command = "php"
args = ["-d", "display_errors=stderr", "/path/to/basercms/bin/cake.php", "bc_mcp.server", "--user", "1"]
```

### 知っておくこと
- 使えるツールと権限は、URL でつないだときと同じです。`--user` のユーザーに許可されたことは、読み取りも書き込みもすべてできます。必要な権限だけを持つユーザーを指定してください
- PHP のコード、設定ファイル、プラグインの有効・無効を変えたときは、AI アプリからつなぎ直すと反映されます
- 画像のアップロード用リンクは、`config/.env` の `SITE_URL` をもとに作ります。開発環境の URL と合わせてください
- `php` や `docker` が見つからないというエラーになるときは、`/usr/local/bin/php` のようにフルパスで書いてください
- つながらないときは、登録したコマンドをターミナルで実行してみてください。何も表示されずに待っている状態なら、起動できています（`Ctrl+C` で終了します）。エラーの内容は `logs/bc_mcp_error.log` と `logs/cli-error.log` にも残ります
- 開発環境で使うための機能です。コマンドを実行できる人は、パスワードなしで、指定したユーザーとして操作できます

## Visual Studio Code から使う
Visual Studio Code では、`mcp.json` に次のように書きます。ファイルの場所は、ユーザーの設定か、プロジェクトの `.vscode` フォルダです。

```json
{
    "servers": {
        "basercms": {
            "url": "AIエージェント設定用URL",
            "type": "http"
        }
    }
}
```

ほかのMCPクライアントでも、HTTP での接続に対応していれば使えます。「AIエージェント設定用URL」をMCPサーバーの URL として登録してください。

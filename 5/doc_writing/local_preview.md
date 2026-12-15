# 手元でサイトと PDF を確かめる

ドキュメントを直したあと、プルリクエストを出す前に、手元のパソコンで表示を確かめる手順です。  
公開されるサイトとほぼ同じ表示と、ユーザーマニュアル（PDF）を、手元で作れます。

確かめなくてもプルリクエストは出せます。プルリクエストでも、自動で PDF が作られます（「[ユーザーマニュアル（PDF）の作り方](./manual_pdf)」を参照）。

## 必要なもの

| もの | 使い道 | 入れ方 |
|---|---|---|
| Git | リポジトリを手元に持ってくる | <https://git-scm.com/> |
| Docker（Docker Desktop など） | サイトを作る（Jekyll を動かす） | <https://www.docker.com/> |
| Node.js（20 以上） | PDF を作る（サイトの確認だけなら要りません） | <https://nodejs.org/> |
| Ghostscript | PDF を小さくする（なくても PDF は作れます） | <https://www.ghostscript.com/>（macOS では `brew install ghostscript`） |

どれも、インターネットにつながった状態で使います（サイトのテーマを GitHub から取得するためです）。

## 準備（初めのときだけ）

1. リポジトリを手元に持ってきます。フォーク（自分用の複製）から持ってくるときは、URL を自分のものに変えてください。

   ```shell
   git clone https://github.com/baserproject/baserproject.github.io.git
   cd baserproject.github.io
   ```

2. PDF も作るときは、PDF を作る道具（Playwright）を、リポジトリの外のフォルダに入れます。リポジトリの中には入れないでください。

   ```shell
   mkdir -p ~/manual-pdf-tools && cd ~/manual-pdf-tools
   npm init -y
   npm install playwright@1.66.0
   npx playwright install chromium
   cd -
   ```

   Chromium（PDF を作るためのブラウザ）を取ってくるので、数百MB の空きが要ります。

## サイトを確かめる

1. リポジトリのフォルダで、次のコマンドを実行します。

   ```shell
   docker compose up --build
   ```

   初めてのときは、準備に数分かかります。「Server running...」と出たら準備ができています。

2. ブラウザで <http://localhost:4000/5/> を開きます。運用ガイドは <http://localhost:4000/5/operation/> です。

3. Markdown を保存すると、自動でサイトを作り直し、ブラウザも再読み込みします。作り直しには数十秒かかります。

4. 終わったら、コマンドを実行した画面で `Ctrl + C` を押して止めます。片付けるときは、次のコマンドを実行します。

   ```shell
   docker compose down
   ```

## PDF を作って確かめる

`docker compose up` で動かしているときは、先に `Ctrl + C` で止めてから行います。

1. サイトを `_site` フォルダに書き出します（30秒〜1分ほど）。

   ```shell
   docker compose run --rm app jekyll build --config _config.yml,_config_local.yml
   ```

2. PDF を作ります（1分ほど）。

   ```shell
   PLAYWRIGHT_MODULE=~/manual-pdf-tools/node_modules/playwright/index.mjs node bin/build-pdf.mjs --site _site --out usermanual.pdf
   ```

   「PDF を作りました」と出たら完了です。

   公開するときと同じように小さくした PDF を作るときは、最後に `--compress` を付けます。Ghostscript（`gs`）が必要です（macOS では `brew install ghostscript`）。

   ```shell
   PLAYWRIGHT_MODULE=~/manual-pdf-tools/node_modules/playwright/index.mjs node bin/build-pdf.mjs --site _site --out usermanual.pdf --compress
   ```

3. リポジトリのフォルダにできた `usermanual.pdf` を開いて、次のことを確かめます。
   - 直したページが、正しい章に入っているか
   - 画像の大きさや、ページのまたがり方がおかしくないか
   - 開発者向けの補足（`dev-only` で囲んだところ）が載っていないか

`_site` フォルダと `usermanual.pdf` は、コミットしないでください。`_site` は Git の管理から外してあります。`usermanual.pdf` は、確かめ終わったら消してください。

## うまくいかないとき

| こんなとき | 確かめること |
|---|---|
| `docker compose` が見つからないと出る | Docker（Docker Desktop）が起動しているか |
| `port is already allocated`（4000 番が使われている）と出る | 別の画面で `docker compose up` が動いたままになっていないか。止めてからやり直します |
| テーマが読み込めない・見た目が崩れる | インターネットにつながっているか |
| 直したのに表示が変わらない | ブラウザで再読み込みする。それでも変わらないときは `Ctrl + C` で止めて、もう一度 `docker compose up` |
| PDF を作るときに `Cannot find module` と出る | 準備の 2 を行ったか。`PLAYWRIGHT_MODULE` のパスが合っているか |
| PDF を作るときに「ページが見つかりません」と出る | 先に「サイトを `_site` に書き出す」を行ったか。`_data/manual.yml` に書いたパスが正しいか |
| PDF の日本語が四角（□）になる | パソコンに日本語のフォントがあるか（Linux では `fonts-noto-cjk` などを入れます） |

<div class="dev-only" markdown="1">

## 補足（開発者向け）

- 手元の確認では、`_config.yml` に `_config_local.yml` を重ねて読み込みます。GitHub Pages が自動で有効にしているプラグインを、`_config_local.yml` で指定して、本番と同じ表示にしています。
- PDF を作る仕組みは「[ユーザーマニュアル（PDF）の作り方](./manual_pdf)」の「仕組み」を参照してください。

</div>

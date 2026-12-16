# ユーザーマニュアル（PDF）の作り方

baserCMS のユーザーマニュアル（PDF）は、[運用ガイド](../operation/)のページから自動で作ります。マニュアル専用の原稿はありません。  
運用ガイドのページを直してプルリクエストを出し、master にマージされると、数分で PDF も新しくなります。

最新の PDF は、次の URL で配っています。

- ブラウザで読むとき：<https://basercms.net/pdf/manual/usermanual.pdf>
- もとの置き場所（GitHub のリリース）：<https://github.com/baserproject/baserproject.github.io/releases/download/manual/usermanual.pdf>

GitHub のリリースに置いた PDF は、開くと必ずダウンロードになります（GitHub の決まりで、変えられません）。そのため、basercms.net が1日1回リリースから最新の PDF を取ってきて、ブラウザで直接読める形で配っています（下の「[basercms.net に置く](#basercmsnet-に置くサーバーの管理者が一度だけ)」を参照）。

## サイトのページと PDF の公開の違い

サイトのページの公開のしかたは、これまでと同じです。PDF だけが、GitHub の「リリース」のページに置かれます。

| | 公開のしかた | 公開される場所 |
|---|---|---|
| サイトのページ | master にマージすると、GitHub Pages が自動で公開します（これまでと同じ） | `https://baserproject.github.io/5/…` |
| ユーザーマニュアル（PDF） | master にマージすると、GitHub Actions が PDF を作り、リリース「manual」の PDF を置き換えます。basercms.net は、1日1回それを取ってきます | [リリースのページ](https://github.com/baserproject/baserproject.github.io/releases/tag/manual)と basercms.net |

「リリース」は、GitHub でソフトの配布ファイルを置くための場所です。ここでは「最新の PDF の置き場所」として使っています。リポジトリのファイルに PDF は入れません（PDF を直すたびに履歴が重くなるのを避けるためです）。

## 全体の流れ

1. 運用ガイドのページを書く・直す
2. （手元で確かめたいときだけ）サイトと PDF を手元で作る
3. プルリクエストを出し、自動で作られた PDF を確かめる
4. レビューを受けて、master にマージする
5. 自動で PDF が作られ、リリースのページの PDF が置き換わる（数分）
6. 新しい PDF になったことを確かめる
7. 翌日までに、basercms.net の PDF も新しくなる（自動）

## 1. ページを書く・直す

- 運用ガイドのページは `5/operation/application/` に、画像は `5/img/` にあります。
- 書き方は「[ドキュメント校正ルール](./document_writing_rules)」に従います。運用ガイドのページは、次の形でそろえています。
  - 見出し（`#`）の下に、画面の場所を「管理画面のメニュー：「設定」＞「…」」の1行で書きます。
  - プラグインが提供する機能のページには、「利用の準備」の節を置き、標準で有効か無効か、無効なら有効にする方法を書きます。
- 開発者向けの補足は、次のように囲みます。サイトには表示されますが、PDF には載りません。

  ```html
  <div class="dev-only" markdown="1">

  開発者向けの補足

  </div>
  ```

- ページの `.md` には front matter（先頭の `---` で囲んだ設定）を付けないでください。

### 新しいページを足すとき

新しいページを足したら、次のファイルにも書き足します。

| ファイル | 書くこと |
|---|---|
| `5/operation/index.md` | 運用ガイドの目次にリンクを足す |
| `_includes/menu_guide.html` | 左のメニューにリンクを足す |
| `_data/pages.yml` | ページのパス・名前・説明文を足す（meta description と `/llms.txt` に使います） |
| `_data/manual.yml` | PDF に載せるなら、載せたい章の `pages` にページのパスを足す |

`_data/manual.yml` に書かなかったページは、サイトには出ますが PDF には載りません。

## 2. 手元で確かめる（任意）

プルリクエストを出す前に、手元のパソコンでサイトの表示と PDF を確かめられます。手順は「[手元でサイトと PDF を確かめる](./local_preview)」を見てください。

## 3. プルリクエストを出して PDF を確かめる

運用ガイドのページ・画像・`_data/manual.yml` を変えたプルリクエストでは、自動で「manual-pdf」という処理が動き、PDF を作ります。この PDF は確認用で、公開はされません。

1. プルリクエストの下の方にあるチェックの欄で、「manual-pdf / build」の「Details」をクリックします。
2. 開いた画面の左の「Summary」をクリックします。
3. 下の方の「Artifacts」にある「usermanual」をクリックすると、PDF が入った zip をダウンロードできます。
4. zip を開き、PDF の中身（直したページ、画像の大きさ、ページのまたがり方）を確かめます。

処理には5分ほどかかります。確認用の PDF は30日で消えます。

チェックが失敗（赤い ×）になったときは、「Details」からログを見て原因を直します。よくある原因は次のとおりです。

- `_data/manual.yml` に書いたページのパスが間違っている（ファイルが無い）
- サイトのビルドに失敗している（Markdown や HTML の書き間違い）

## 4. master にマージする

レビューを受けて、問題がなければ master にマージします。マージのしかたは、これまでと変わりません。

## 5. 自動で PDF が公開される

master にマージされると、「manual-pdf」がもう一度動き、次の順に進みます。

1. **build**：サイトをビルドして PDF を作ります。
2. **publish**：リリース「manual」の `usermanual.pdf` を、新しい PDF に置き換えます。

ふだんは、何もしなくて構いません。全体で5分ほどかかります。

運用ガイドに関係のないファイル（README など）だけを変えたときは、PDF は作り直しません。PDF を作り直すのは、次のファイルが変わったときです。

- `5/operation/` の下のファイル
- `5/img/` の下の画像
- `_data/manual.yml`（PDF の構成）
- `bin/build-pdf.mjs`・`bin/manual-print.css`（PDF を作るスクリプトと見た目）
- `.github/workflows/manual-pdf.yml`（この処理の設定）

## 6. 新しい PDF になったことを確かめる

1. リポジトリの「Actions」タブを開き、左の「manual-pdf」をクリックします。いちばん上の実行が緑のチェックになっていれば完了です。
2. [リリースのページ](https://github.com/baserproject/baserproject.github.io/releases/tag/manual)を開きます。説明に書かれた「作った日時」と「もとにしたコミット」が、マージしたときのものになっていることを確かめます。
3. PDF の URL を開いて、中身を確かめます。ブラウザに古い PDF が残っているときは、再読み込みしてください。
4. basercms.net の PDF は、1日1回の取り込みのあとで新しくなります。急ぐときは、basercms.net のサーバーの管理者に、取り込みを手で実行してもらいます。

## うまくいかないとき

### PDF を手で作り直す

リポジトリに書き込める権限のある人は、手で PDF を作り直せます。

1. 「Actions」タブを開き、左の「manual-pdf」をクリックします。
2. 右の「Run workflow」をクリックし、ブランチが「master」になっていることを確かめて、緑の「Run workflow」をクリックします。

### publish が失敗する

- 「Resource not accessible by integration」などと出るときは、処理にリポジトリへの書き込みの権限がありません。下の「初めて使うときの準備」を確かめてください。
- 同じ時間に続けてマージしたときは、古い方の処理が自動で止まり、最後のマージの PDF だけが公開されます。止まった処理は失敗ではありません。

## basercms.net に置く（サーバーの管理者が一度だけ）

basercms.net のサーバーに、1日1回、リリースから最新の PDF を取ってきて置き換える処理（cron）を登録します。GitHub に basercms.net のパスワードや鍵を預ける必要はありません。

1. サーバーに、次の内容のスクリプトを置きます（例：`~/bin/update-usermanual.sh`）。`DEST` は、basercms.net の公開フォルダの `pdf/manual/usermanual.pdf` の場所に合わせます。

   ```shell
   #!/bin/sh
   # GitHub のリリースから最新のユーザーマニュアル（PDF）を取ってきて、basercms.net に置く
   set -eu
   SRC=https://github.com/baserproject/baserproject.github.io/releases/download/manual/usermanual.pdf
   DEST=/path/to/basercms.net/pdf/manual/usermanual.pdf
   TMP="$DEST.new"
   # 取れたときだけ置き換える（取り損ねても、今の PDF は壊れない）
   curl -fsSL -o "$TMP" "$SRC"
   # 中身が PDF かを確かめてから置き換える
   if head -c 5 "$TMP" | grep -q '%PDF-'; then
     mv "$TMP" "$DEST"
   else
     rm -f "$TMP"
     echo "PDF ではないファイルが届いたので、置き換えませんでした" >&2
     exit 1
   fi
   ```

2. 実行できるようにして、一度手で動かし、`https://basercms.net/pdf/manual/usermanual.pdf` が新しくなったことを確かめます。

   ```shell
   chmod +x ~/bin/update-usermanual.sh
   ~/bin/update-usermanual.sh
   ```

3. cron に登録します（例：毎日 午前5時）。

   ```shell
   0 5 * * * $HOME/bin/update-usermanual.sh
   ```

取り込みを急ぐときは、2 のスクリプトを手で実行します。

## 初めて使うときの準備（管理者が一度だけ）

1. リポジトリの「Settings」＞「Actions」＞「General」で、GitHub Actions を使えるようにします。
   - 「Actions permissions」で、GitHub が作った処理（`actions/checkout` など）を使えるようにします。
   - 「Workflow permissions」が「Read repository contents and packages permissions」のままでも動きます（処理の設定で、公開のときだけ書き込みの権限を求めています）。組織の設定で書き込みが禁止されているときは、許可が必要です。
2. この処理の設定（`.github/workflows/manual-pdf.yml`）が master に入ると、最初の実行で、リリース「manual」とタグ「manual」が自動で作られます。
3. リリース「manual」とタグ「manual」は消さないでください。消すと、次に処理が動いて作り直されるまで、PDF の URL が開けなくなります。

<div class="dev-only" markdown="1">

## 仕組み（開発者向け）

- PDF の章の並びと、各章に載せるページは `_data/manual.yml` に書きます。Jekyll がこれを `5/operation/manual.json` に書き出します。
- `bin/build-pdf.mjs` が、ビルドした `_site` を手元のサーバーで配り、Playwright（Chromium）で各ページの本文（`.contents-body`）を取り出して、表紙・目次・章扉を付けた A4 の PDF にします。`.dev-only` とパンくず・目次は外します。
- PDF の見た目は `bin/manual-print.css` で決めます。
- `--compress` を付けると、作った PDF を Ghostscript で小さくします。文字・リンク・しおりはそのままで、写真の解像度だけを 200dpi に下げます。写真の形式は、PNG と同じ劣化しない圧縮のままです（約10MB → 約6MB）。自動の処理では、いつも付けています。
- リリースの PDF の置き換えには `gh release upload --clobber` を使います。リリースは「最新のリリース」の扱いにはしていません。

</div>

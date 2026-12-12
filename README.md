baserCMSのドキュメントです。  
このリポジトリの内容は https://baserproject.github.io/ にて公開されます。  

## ローカルで確認する

Docker を使って、公開されるサイトとほぼ同じ表示を手元で確認できます。

```shell
docker compose up --build
```

起動したら、ブラウザで http://localhost:4000/5/ を開きます。  
初回は、イメージの作成とサイトの生成に数分かかります。Markdown を保存すると、自動で生成し直してブラウザを再読み込みします。

- GitHub Pages が自動で有効にしているプラグインとテーマ（pages-themes/minimal）は、`_config_local.yml` で指定しています。`_config.yml` だけで起動すると、本番と表示が変わります
- テーマは起動のたびに GitHub から取得するため、インターネットへの接続が必要です
- 止めるときは `Ctrl + C`、片付けるときは `docker compose down` を実行します

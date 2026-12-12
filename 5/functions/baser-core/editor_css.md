# エディタCSS

WYSIWYGエディタ領域に指定したCSSを適用する事ができる機能です。

初期状態において、WYSIWYGエディタ領域には最低限のCSSしか適用されていませんが、テーマフォルダの決まった場所にCSSを配置するだけで、エディタ内にCSSを適用する事ができます。
CSSの配置場所は次のとおりです。

```shell
/plugins/{YourThemeName}/webroot/css/editor.css
```

サブサイトの場合は、サイトのエイリアスのフォルダに配置したCSSも読み込まれます。

```shell
/plugins/{YourThemeName}/webroot/css/{サイトのエイリアス}/editor.css
```

なお、この機能の対象は CKEditor です。BurgerEditor など、他のエディタには適用されません。

# 夕凪の港町

止まった時を、斬り開け。  
ブラウザで無料で遊べる、三人称の3D剣戟アクションです。インストールは要りません。

**▶ 遊ぶ：https://sazitor.github.io/yunagi-harbor/**

![夕凪の港町](media/cover.jpg)

[紹介動画（36秒）](media/trailer.mp4)

## あらすじ

時間が止まった港町。闇をまとった四つの時計を壊し、時計塔を登り、頂上の大鐘を鳴らせば、時が動き出します。

## 操作

| | スマホ | パソコン |
|---|---|---|
| 移動 | 画面の左側をなぞる | W A S D（Shiftで走る） |
| 視点 | 画面の右側をなぞる | マウス |
| 斬る（3連撃で円形の斬撃） | 「斬る」 | 左クリック |
| 受け（直前なら受け流し） | 「受け」を押し続ける | 右クリックを押し続ける |
| 回避 | 左側を素早くはじく | Shiftを短く押す |
| 飛ぶ斬撃 | 「飛ぶ斬撃」 | Q |
| 大技「時断ち」（光が3つたまったとき） | 「飛ぶ斬撃」を長押し | F |
| 突き／薙ぎ払い | 敵の近くで右側を上へ／横へはじく | E／R |
| 跳ぶ | 「跳ぶ」 | スペース |
| アイテム | 丸い枠を押す | 1〜4 |
| 一人称と三人称の切り替え | 「視点」 | V |

- 盾には耐久力があります。0になると砕けて、10秒間使えません。
- 難しさは4段階です。一度着いた場所からは、いつでも始められます。

## 作り

- [three.js](https://threejs.org/) 0.160（`vendor/` に同梱）。町も人物も敵も、ほとんどをコードで作っています
- `src/` のファイルをつなぐと `index.html` になります

```sh
sh src/build.sh
python3 -m http.server   # http://localhost:8000 を開く
```

## 使わせてもらったもの

- three.js（MIT）
- 効果音の一部：[Kenney](https://kenney.nl/)（CC0）
- 宝箱・松明・魔導書の台の3Dモデル：[CC0 PROPS](https://nayuengin.github.io/cc0-props/)（CC0）。軽くして使っています
- 斬撃表現の考え方：[slashfx](https://github.com/KanghyuckMoon/slashfx)（MIT）
- フォント：Zen Old Mincho、Zen Kaku Gothic New（SIL Open Font License）
- 音楽はこのゲームのためのオリジナルです

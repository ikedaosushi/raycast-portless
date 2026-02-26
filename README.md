# Portless for Raycast

[portless](https://github.com/nicholasgasior/portless) のルート一覧を Raycast から確認・ブラウザで開くことができる Raycast Extension です。

## 前提条件

- [Raycast](https://www.raycast.com/) がインストールされていること
- [portless](https://github.com/nicholasgasior/portless) がインストールされ、`portless start` で起動していること

## インストール

```bash
git clone https://github.com/ikedaosushi/raycast-portless.git
cd raycast-portless
npm install
npm run dev
```

`npm run dev` を実行すると Raycast に Extension が読み込まれます。

## 使い方

1. Raycast を開き `List Portless Routes` コマンドを実行する
2. 現在アクティブな portless のルート一覧が表示される

### ルートに対して行えるアクション

| アクション | ショートカット | 説明 |
|---|---|---|
| Open in Browser | `Enter` | ルートの URL をブラウザで開く |
| Copy URL | `⌘ C` | ルートの URL をクリップボードにコピー |
| Refresh | `⌘ R` | ルート一覧を再取得する |

### portless が起動していない場合

`Portless is not running` と表示されます。以下のコマンドで portless を起動してください。

```bash
portless start
```

### ルートが登録されていない場合

`No active routes` と表示されます。以下のコマンドでルートを追加してください。

```bash
portless add <name> <port>
```

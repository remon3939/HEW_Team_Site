# ロゴ画像の配置方法

ロゴ画像を表示するには、以下の手順に従ってください：

## 1. ロゴ画像を配置

ロゴ画像ファイル（PNG、SVG、JPG など）を `public` フォルダに配置してください。

例：

- `public/logo.png`
- `public/images/logo.png`
- `public/assets/logo.svg`

## 2. 環境変数で設定（推奨）

`.env` ファイルを作成して、ロゴのパスを設定します：

```
REACT_APP_LOGO_PATH=/logo.png
```

または、`public/images/` フォルダに配置した場合：

```
REACT_APP_LOGO_PATH=/images/logo.png
```

## 3. 直接コードで指定

`App.tsx` の `logoPath` 変数を直接変更することもできます：

```typescript
const logoPath = "/logo.png"; // publicフォルダ内のパス
```

## 注意事項

- `public` フォルダ内のファイルは、パスが `/` から始まります
- 画像が見つからない場合は、「ロゴ」というテキストが表示されます
- 推奨サイズ：高さ 40px 以下、幅 120px 以下（自動的にリサイズされます）

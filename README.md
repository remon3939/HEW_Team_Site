# EC サイト

React + TypeScript + Django で構築された EC サイトです。

## セットアップ

### バックエンド（Django）

1. 仮想環境を作成してアクティベート:

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
```

2. 依存関係をインストール:

```bash
pip install -r requirements.txt
```

3. マイグレーションを実行:

```bash
python manage.py makemigrations
python manage.py migrate
```

4. 開発サーバーを起動:

```bash
python manage.py runserver
```

バックエンドは `http://localhost:8000` で起動します。

### フロントエンド（React）

1. 依存関係をインストール:

```bash
cd frontend
npm install
```

2. 開発サーバーを起動:

```bash
npm start
```

フロントエンドは `http://localhost:3000` で起動します。

## 機能

- 商品一覧表示（カード形式）
- 商品検索
- 商品の並び替え（新着順、価格順、名前順）
- 商品出品（商品名、価格、画像、説明）
- サイドバー（MENU ボタンから開閉、お問い合わせ・よくある質問）

## 技術スタック

- **フロントエンド**: React 18, TypeScript
- **バックエンド**: Django 4.2, Django REST Framework
- **データベース**: SQLite（開発環境）

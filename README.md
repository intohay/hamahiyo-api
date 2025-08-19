# Hamahiyo API

ハマヒヨちゃんAIモデルへのアクセスを提供するRESTful APIサーバー

## 概要

このAPIは、ハマヒヨちゃんというAIモデルに対して、テキスト生成と音声生成の機能を提供します。Web、Discord bot、モバイルアプリ、Twitter Botなど、様々なクライアントから利用可能です。

## 主な特徴

- 🤖 **複数AIモデル対応**: テキスト生成・音声生成それぞれで複数のモデルを切り替え可能
- 📝 **テキスト生成**: 通常レスポンスとストリーミングの両方に対応
- 🎵 **音声合成**: 複数の声質と感情表現に対応
- 🔐 **JWT認証**: セキュアなトークンベース認証
- ⚡ **レート制限**: APIの過剰使用を防止
- 🐳 **Docker対応**: 簡単なデプロイとスケーリング
- 📊 **ロギング**: 詳細なリクエスト/エラーログ

## 技術スタック

- **Runtime**: Node.js 20+
- **Language**: TypeScript
- **Framework**: Express.js
- **Authentication**: JWT (jsonwebtoken)
- **Security**: Helmet, CORS, bcrypt
- **Validation**: Joi
- **Logging**: Winston
- **Container**: Docker & Docker Compose

## クイックスタート

### 必要要件

- Node.js 20.0.0以上
- npm 9.0.0以上（またはyarn）
- Docker & Docker Compose（オプション）

### インストール

1. リポジトリのクローン
```bash
git clone https://github.com/yourusername/hamahiyo-api.git
cd hamahiyo-api
```

2. 依存関係のインストール
```bash
npm install
```

3. 環境変数の設定
```bash
cp .env.example .env
```

`.env`ファイルを編集して必要な設定を行います：
```env
NODE_ENV=development
PORT=3000
JWT_SECRET=your-super-secret-key-change-this
CORS_ORIGIN=http://localhost:3000,http://localhost:8080
```

### 開発環境での実行

```bash
# 開発サーバー（ホットリロード対応）
npm run dev

# サーバーは http://localhost:3000 で起動します
```

### 本番環境での実行

```bash
# TypeScriptをビルド
npm run build

# 本番サーバーを起動
npm start
```

### Dockerでの実行

```bash
# Docker Composeで起動
docker-compose up -d

# ログの確認
docker-compose logs -f api

# 停止
docker-compose down
```

## API使用例

### 1. ユーザー登録

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepassword123"
  }'
```

### 2. ログイン

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepassword123"
  }'
```

### 3. テキスト生成

```bash
curl -X POST http://localhost:3000/api/text/generate \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "ハマヒヨちゃんについて教えて",
    "model": "hamahiyo-text-v2",
    "maxTokens": 1000
  }'
```

### 4. 音声生成

```bash
curl -X POST http://localhost:3000/api/voice/synthesize \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "こんにちは、ハマヒヨです",
    "model": "hamahiyo-voice-v2",
    "voiceId": "hamahiyo-normal",
    "format": "mp3"
  }' \
  --output hamahiyo.mp3
```

## 利用可能なモデル

### テキスト生成モデル

| モデルID | 説明 | 最大トークン | 対応言語 |
|---------|------|-------------|---------|
| hamahiyo-text-v1 | 標準モデル | 2000 | 日本語、英語 |
| hamahiyo-text-v2 | 高性能モデル | 4000 | 日本語、英語、中国語、韓国語 |
| hamahiyo-text-lite | 軽量・高速モデル | 1000 | 日本語、英語 |

### 音声生成モデル

| モデルID | 説明 | 対応音声 | 特徴 |
|---------|------|---------|------|
| hamahiyo-voice-v1 | 標準音声モデル | normal, soft | 基本的な感情表現 |
| hamahiyo-voice-v2 | 高品質音声モデル | normal, soft, energetic | 豊富な感情表現、歌唱対応 |

## プロジェクト構造

```
hamahiyo-api/
├── src/
│   ├── index.ts                 # アプリケーションエントリーポイント
│   ├── routes/                  # APIルート定義
│   │   ├── index.ts            # ルートインデックス
│   │   ├── auth.ts             # 認証ルート
│   │   ├── text.ts             # テキスト生成ルート
│   │   ├── voice.ts            # 音声生成ルート
│   │   └── models.ts           # モデル管理ルート
│   ├── controllers/             # リクエストハンドラー
│   │   ├── authController.ts   # 認証コントローラー
│   │   ├── textController.ts   # テキスト生成コントローラー
│   │   ├── voiceController.ts  # 音声生成コントローラー
│   │   └── modelsController.ts # モデル管理コントローラー
│   ├── services/                # ビジネスロジック
│   │   ├── textGenerationService.ts  # テキスト生成サービス
│   │   ├── voiceGenerationService.ts # 音声生成サービス
│   │   └── modelManager.ts     # モデル管理サービス
│   ├── middleware/              # Expressミドルウェア
│   │   ├── auth.ts             # 認証ミドルウェア
│   │   ├── errorHandler.ts     # エラーハンドリング
│   │   ├── requestLogger.ts    # リクエストロギング
│   │   └── rateLimiter.ts      # レート制限
│   ├── validators/              # 入力検証
│   │   ├── authValidator.ts    # 認証バリデーター
│   │   ├── textValidator.ts    # テキスト生成バリデーター
│   │   └── voiceValidator.ts   # 音声生成バリデーター
│   └── utils/                   # ユーティリティ
│       └── logger.ts            # ロガー設定
├── dist/                        # ビルド出力ディレクトリ
├── logs/                        # ログファイル
├── package.json                 # プロジェクト設定
├── tsconfig.json               # TypeScript設定
├── .eslintrc.json              # ESLint設定
├── .env.example                # 環境変数テンプレート
├── .gitignore                  # Git無視ファイル
├── Dockerfile                  # Dockerイメージ定義
├── docker-compose.yml          # Docker Compose設定
├── README.md                   # このファイル
└── API.md                      # API詳細ドキュメント
```

## 開発

### 利用可能なスクリプト

```bash
# 開発サーバー（ホットリロード）
npm run dev

# TypeScriptビルド
npm run build

# 本番サーバー起動
npm start

# Lintチェック
npm run lint

# Lint自動修正
npm run lint:fix

# 型チェック
npm run typecheck

# テスト実行
npm test

# テスト（ウォッチモード）
npm run test:watch
```

### コーディング規約

- TypeScriptの厳格モードを使用
- ESLintルールに従う
- 関数には明示的な戻り値の型を指定
- エラーハンドリングを適切に行う
- 環境変数を使用して設定を管理

## API仕様

詳細なAPI仕様は[API.md](./API.md)を参照してください。

### 主要エンドポイント

- `POST /api/auth/register` - ユーザー登録
- `POST /api/auth/login` - ログイン
- `POST /api/text/generate` - テキスト生成
- `POST /api/text/stream` - ストリーミングテキスト生成
- `POST /api/voice/synthesize` - 音声合成
- `GET /api/models` - 利用可能モデル一覧

## セキュリティ

- JWT認証によるAPIアクセス制御
- パスワードのbcryptハッシュ化
- Helmetによるセキュリティヘッダー設定
- CORS設定による不正なオリジンからのアクセス防止
- レート制限による過剰リクエスト防止
- 入力値の厳格なバリデーション

## トラブルシューティング

### ポートが既に使用されている

```bash
# 別のポート番号を指定
PORT=3001 npm run dev
```

### Dockerコンテナが起動しない

```bash
# ログを確認
docker-compose logs api

# コンテナを再ビルド
docker-compose build --no-cache
docker-compose up -d
```

### 認証エラー

- JWTトークンの有効期限を確認
- 環境変数`JWT_SECRET`が正しく設定されているか確認

## 貢献

プルリクエストを歓迎します。大きな変更の場合は、まずissueを開いて変更内容について議論してください。

## ライセンス

MIT

## 作者

[Your Name]

## お問い合わせ

- GitHub Issues: [https://github.com/yourusername/hamahiyo-api/issues](https://github.com/yourusername/hamahiyo-api/issues)
- Email: your-email@example.com

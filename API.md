# API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication

すべてのAPIエンドポイント（認証エンドポイントを除く）はJWT認証が必要です。

### Headers
```
Authorization: Bearer {jwt_token}
```

## エンドポイント詳細

### 認証 API

#### POST /auth/register
新規ユーザー登録

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "role": "user" // optional: "user" | "admin"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "user"
  },
  "token": "jwt_token"
}
```

#### POST /auth/login
ユーザーログイン

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "user"
  },
  "token": "jwt_token"
}
```

### テキスト生成 API

#### POST /text/generate
テキスト生成（通常レスポンス）

**Request Body:**
```json
{
  "prompt": "ハマヒヨちゃんについて教えて",
  "model": "hamahiyo-text-v2",
  "maxTokens": 1000,
  "temperature": 0.7,
  "topP": 0.9,
  "systemPrompt": "あなたは親切なアシスタントです",
  "conversationId": "uuid" // optional
}
```

**Response:**
```json
{
  "requestId": "uuid",
  "conversationId": "uuid",
  "response": "生成されたテキスト",
  "model": "hamahiyo-text-v2",
  "usage": {
    "promptTokens": 20,
    "completionTokens": 100,
    "totalTokens": 120
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### POST /text/stream
テキスト生成（ストリーミング）

**Request Body:** 
`/text/generate`と同じ

**Response:**
Server-Sent Events形式
```
data: {"text": "生成", "isComplete": false}
data: {"text": "された", "isComplete": false}
data: {"text": "テキスト", "isComplete": false}
data: {"text": "", "isComplete": true}
data: [DONE]
```

#### GET /text/history/:userId
ユーザーの生成履歴取得

**Query Parameters:**
- `limit`: 取得件数（デフォルト: 50）
- `offset`: オフセット（デフォルト: 0）

**Response:**
```json
{
  "userId": "uuid",
  "history": [
    {
      "id": "uuid",
      "conversationId": "uuid",
      "prompt": "質問内容",
      "response": "生成された回答",
      "model": "hamahiyo-text-v2",
      "timestamp": "2024-01-01T00:00:00.000Z"
    }
  ],
  "count": 1,
  "limit": 50,
  "offset": 0
}
```

### 音声生成 API

#### POST /voice/synthesize
音声合成

**Request Body:**
```json
{
  "text": "こんにちは、ハマヒヨです",
  "model": "hamahiyo-voice-v2",
  "voiceId": "hamahiyo-normal",
  "speed": 1.0,
  "pitch": 1.0,
  "format": "mp3",
  "emotion": "happy"
}
```

**Response:**
音声ファイル（バイナリ）

**Response Headers:**
```
Content-Type: audio/mp3
Content-Disposition: attachment; filename="hamahiyo_uuid.mp3"
X-Request-Id: uuid
X-Audio-Duration: 3.5
```

#### GET /voice/voices
利用可能な音声一覧

**Response:**
```json
{
  "voices": [
    {
      "id": "hamahiyo-normal",
      "name": "Hamahiyo Normal",
      "language": "ja-JP",
      "gender": "female",
      "description": "Standard Hamahiyo-chan voice",
      "emotions": ["neutral", "happy", "sad", "excited", "calm"]
    }
  ],
  "count": 3
}
```

### モデル管理 API

#### GET /models
利用可能なモデル一覧

**Query Parameters:**
- `type`: "text" | "voice"（オプション）

**Response:**
```json
{
  "models": [
    {
      "id": "hamahiyo-text-v2",
      "name": "Hamahiyo Text v2",
      "type": "text",
      "version": "2.0.0",
      "enabled": true,
      "description": "Advanced text generation model",
      "capabilities": {
        "maxTokens": 4000,
        "supportedLanguages": ["ja", "en", "zh", "ko"],
        "features": ["conversation", "completion", "translation"]
      },
      "pricing": {
        "inputTokens": 0.0002,
        "outputTokens": 0.0004
      }
    }
  ],
  "count": 5,
  "type": "text"
}
```

#### GET /models/:modelId
特定モデルの詳細取得

**Response:**
```json
{
  "id": "hamahiyo-text-v2",
  "name": "Hamahiyo Text v2",
  "type": "text",
  "version": "2.0.0",
  "enabled": true,
  "description": "Advanced text generation model",
  "capabilities": {
    "maxTokens": 4000,
    "supportedLanguages": ["ja", "en", "zh", "ko"],
    "features": ["conversation", "completion", "translation"]
  }
}
```

#### PUT /models/:modelId/enable
モデルを有効化（管理者のみ）

**Response:**
```json
{
  "message": "Model enabled successfully",
  "modelId": "hamahiyo-text-v2"
}
```

#### PUT /models/:modelId/disable
モデルを無効化（管理者のみ）

**Response:**
```json
{
  "message": "Model disabled successfully",
  "modelId": "hamahiyo-text-v2"
}
```

## エラーレスポンス

すべてのエラーは以下の形式で返されます：

```json
{
  "error": "Error type",
  "message": "Detailed error message",
  "statusCode": 400,
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 一般的なエラーコード

- `400`: Bad Request - リクエストが不正
- `401`: Unauthorized - 認証が必要
- `403`: Forbidden - アクセス権限なし
- `404`: Not Found - リソースが見つからない
- `429`: Too Many Requests - レート制限超過
- `500`: Internal Server Error - サーバーエラー

## レート制限

- 一般エンドポイント: 15分あたり100リクエスト
- テキスト生成: 1分あたり10リクエスト
- 音声生成: 1分あたり5リクエスト
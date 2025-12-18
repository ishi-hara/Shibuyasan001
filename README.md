# 夢のまち - AIと一緒にまちをえがこう

## プロジェクト概要
- **名前**: 夢のまち
- **目的**: ユーザーがAIと対話しながら、理想のまちを描くインタラクティブなWebアプリケーション
- **主な特徴**: 
  - スマートフォン最優先のUI/UX設計
  - 説明なしで即体験に入れるシンプルなLP画面
  - LINE風のチャット入力画面で直感的な対話
  - 1画面1質問で迷わせない設計

## 公開URL
- **開発環境**: https://3000-i95ghjoie9q0hlhe2ebj6-b9b802c4.sandbox.novita.ai
- **本番環境**: （未デプロイ）
- **GitHub**: （未設定）

## 現在完成している機能

### ✅ LP画面（入口）
- スマートフォン縦画面最適化
- レスポンシブデザイン（PC表示でも崩れない）
- キャッチコピー: 「AIと一緒に、夢のまちをえがこう。」
- 「はじめる」ボタン（1タップで/chatへ遷移）
- タップアニメーション対応

### ✅ チャット画面（LINE風）
- **ヘッダー**: 戻るボタン / タイトル「ゆめまち」 / やり直しボタン
- **チャットログ**: LINE風吹き出し（左:ボット、右:ユーザー）
- **自動スクロール**: 新規メッセージで最下部へ自動遷移
- **入力エリア**: 下部固定、質問ごとにUIが切り替わる

### ✅ 入力フロー（モード①②完全実装）

**モード① お任せ（かんたん）**
1. モード選択
2. 場所入力（任意・スキップ可）
3. アイデア入力（必須）
4. 「生成する」ボタン → /loading へ遷移

**モード② ちょい足し（少しこだわる）**
1. モード選択
2. 場所入力（任意・スキップ可）
3. アイデア入力（必須）
4. 追加オプション（4つの質問）
   - 利用者（だれ向け？）
   - 雰囲気（どんな雰囲気？）
   - 視点（どこから見たい？）
   - 作風（どんな絵のテイスト？）
5. 「生成する」ボタン → /loading へ遷移

### ✅ API実装
- `POST /api/generate`: 画像生成リクエスト（現在はモックレスポンス）

### ✅ ローディング画面
- グラデーション背景
- スピナーアニメーション
- 「画像を生成しています...」表示

## 機能URIサマリー
| パス | メソッド | 説明 | 状態 |
|------|----------|------|------|
| `/` | GET | LP画面（入口） | ✅ 完成 |
| `/chat` | GET | チャット入力画面（LINE風） | ✅ 完成 |
| `/loading` | GET | ローディング画面 | ✅ 完成 |
| `/api/generate` | POST | 画像生成API | 🚧 モック実装 |

## データアーキテクチャ

### 送信データ構造（draft）
```json
{
  "mode": "dreamer" | "arranger",
  "placeText": "場所テキスト（任意）",
  "userText": "アイデアテキスト（必須）",
  "options": {
    "users": ["家族"],
    "atmosphere": ["ナチュラル"],
    "viewpoint": "目の高さ",
    "style": "リアル写真風"
  }
}
```

### ストレージ
- **フロントエンド**: localStorage（生成結果の一時保存）
- **バックエンド**: （未実装）

## 未実装の機能
- ❌ 実際の画像生成（AI統合）
  - OpenAI DALL-E / Stable Diffusion等との連携
  - プロンプト生成ロジック
- ❌ 生成結果表示画面（画面③）
- ❌ 生成履歴の保存（D1/KV）
- ❌ ユーザー認証・セッション管理
- ❌ 画像のダウンロード・共有機能
- ❌ エラーハンドリングの強化

## 推奨される次のステップ

### 1. 画像生成AI統合（最優先）
```javascript
// OpenAI DALL-E 3 統合例
app.post('/api/generate', async (c) => {
  const { mode, placeText, userText, options } = await c.req.json()
  
  // プロンプト生成
  const prompt = generatePrompt(placeText, userText, options)
  
  // OpenAI API呼び出し
  const response = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${c.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'dall-e-3',
      prompt: prompt,
      size: '1024x1024',
      quality: 'standard',
      n: 1
    })
  })
  
  const data = await response.json()
  return c.json({ success: true, imageUrl: data.data[0].url })
})
```

### 2. 生成結果表示画面（画面③）
- 生成された画像の表示
- ダウンロードボタン
- 「もう一度作る」ボタン
- 共有機能（Twitter/LINE等）

### 3. データ永続化
- Cloudflare D1で生成履歴を保存
- KVで一時セッション管理

### 4. エラーハンドリング
- API呼び出し失敗時の処理
- ネットワークエラー対応
- リトライ機能

## ユーザーガイド
1. **LP画面**: 「はじめる」をタップ
2. **チャット画面**: 
   - モードを選択（①お任せ / ②ちょい足し）
   - 質問に答えていく（1画面1質問）
   - スキップ可能な質問はスキップボタンで飛ばせる
3. **生成**: 「生成する」をタップ → ローディング画面へ
4. **やり直し**: ヘッダー右上の「やり直し」で最初から再入力可能

## 技術スタック
- **フレームワーク**: Hono v4.11.1
- **ランタイム**: Cloudflare Workers
- **ビルドツール**: Vite v6.3.5
- **デプロイ**: Cloudflare Pages
- **スタイリング**: カスタムCSS（LINE風デザイン）
- **フロントエンド**: Vanilla JavaScript（状態管理）
- **開発環境**: PM2（プロセス管理）

## デプロイ状況
- **プラットフォーム**: Cloudflare Pages
- **ステータス**: 🟡 開発中
- **最終更新**: 2025-12-18

## ローカル開発
```bash
# ビルド
npm run build

# 開発サーバー起動（PM2）
pm2 start ecosystem.config.cjs

# ログ確認
pm2 logs webapp --nostream

# サーバー停止
pm2 delete webapp

# ポートクリーンアップ
npm run clean-port
```

## 本番デプロイ
```bash
# Cloudflare Pagesへデプロイ
npm run deploy:prod
```

## プロジェクト構造
```
webapp/
├── src/
│   ├── index.tsx          # ルーティング（/, /chat, /loading）
│   └── renderer.tsx       # HTMLテンプレート
├── public/
│   └── static/
│       ├── style.css      # スタイルシート（LP + チャット）
│       └── chat.js        # チャットフロー管理
├── ecosystem.config.cjs   # PM2設定
├── package.json           # 依存関係とスクリプト
└── README.md              # このファイル
```

## 受け入れ条件（Done）
- ✅ モード①で「場所(任意)→アイデア(必須)→生成する」まで完走できる
- ✅ モード②で「場所→アイデア→4選択→生成する」まで完走できる
- ✅ 「生成する」で/loadingへ遷移する
- ✅ スマホで入力しやすく、ボタンが大きい（48px以上）
- ✅ LINE風のチャットUI
- ✅ 1画面1質問で迷わない設計
- ✅ やり直し機能完備

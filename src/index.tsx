import { Hono } from 'hono'
import { renderer } from './renderer'

const app = new Hono()

app.use(renderer)

// LP画面（入口）
app.get('/', (c) => {
  return c.render(
    <div class="lp-container">
      <div class="lp-content">
        <h1 class="lp-catchcopy">
          AIと一緒に、<br />夢のまちをえがこう。
        </h1>
        <button class="lp-button" onclick="window.location.href='/chat'">
          はじめる
        </button>
      </div>
    </div>
  )
})

// チャット画面（LINE風）
app.get('/chat', (c) => {
  return c.render(
    <div class="chat-page">
      {/* ヘッダー */}
      <header class="chat-header">
        <button class="header-back" onclick="window.location.href='/'">
          ← 戻る
        </button>
        <h1 class="header-title">ゆめまち</h1>
        <button class="header-reset" id="resetBtn">
          やり直し
        </button>
      </header>

      {/* チャットログエリア */}
      <div class="chat-log" id="chatLog">
        {/* メッセージはJavaScriptで動的追加 */}
      </div>

      {/* 入力エリア（下部固定） */}
      <div class="chat-input-area" id="inputArea">
        {/* 動的に切り替わる */}
      </div>

      {/* JavaScript読み込み */}
      <script src="/static/chat.js"></script>
    </div>
  )
})

// ローディング画面
app.get('/loading', (c) => {
  return c.render(
    <div class="loading-container">
      <div class="loading-content">
        <div class="loading-spinner"></div>
        <p class="loading-text">画像を生成しています...</p>
      </div>
    </div>
  )
})

// API: 画像生成
app.post('/api/generate', async (c) => {
  try {
    const body = await c.req.json()
    console.log('Generate request:', body)
    
    // TODO: 実際の画像生成処理を実装
    // 今はモックレスポンスを返す
    return c.json({
      success: true,
      imageUrl: 'https://placehold.co/800x600/667eea/white?text=Dream+Town',
      data: body
    })
  } catch (error) {
    return c.json({ success: false, error: 'Generation failed' }, 500)
  }
})

export default app

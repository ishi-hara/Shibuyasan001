import { Hono } from 'hono'
import { renderer } from './renderer'

// 環境変数の型定義
type Bindings = {
  OPENAI_API_KEY: string
}

const app = new Hono<{ Bindings: Bindings }>()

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
      <script src="/static/loading.js"></script>
    </div>
  )
})

// 生成結果表示画面
app.get('/result', (c) => {
  return c.render(
    <div class="result-page">
      {/* ヘッダー */}
      <header class="result-header">
        <button class="header-back" onclick="window.location.href='/'">
          ← トップへ
        </button>
        <h1 class="header-title">完成！</h1>
        <button class="header-retry" onclick="window.location.href='/chat'">
          もう一度
        </button>
      </header>

      {/* 画像表示エリア */}
      <div class="result-content" id="resultContent">
        {/* JavaScriptで動的に画像を表示 */}
      </div>

      {/* JavaScript読み込み */}
      <script src="/static/result.js"></script>
    </div>
  )
})

// ============================================
// ヘルパー関数：プロンプト生成
// ============================================
function buildPrompt(placeText: string, userText: string, options: any): string {
  let prompt = ''
  
  // ベースプロンプト
  prompt += 'Create a detailed cityscape illustration. '
  
  // 場所の指定
  if (placeText && placeText.trim()) {
    prompt += `Location: ${placeText}. `
  }
  
  // ユーザーのアイデア（最も重要）
  prompt += `${userText}. `
  
  // モード②の追加オプション
  if (options.users && options.users.length > 0) {
    const targetMap: Record<string, string> = {
      'こども': 'children',
      'ティーン': 'teenagers',
      '大人': 'adults',
      '高齢者': 'elderly people',
      '家族': 'families',
      '全世代': 'all generations'
    }
    prompt += `Target audience: ${targetMap[options.users[0]] || options.users[0]}. `
  }
  
  if (options.atmosphere && options.atmosphere.length > 0) {
    const atmosphereMap: Record<string, string> = {
      'ナチュラル': 'natural and organic',
      'カラフル': 'colorful and vibrant',
      '落ち着いた': 'calm and peaceful',
      'にぎやか': 'lively and bustling',
      'レトロ': 'retro and nostalgic',
      '先進的': 'futuristic and modern'
    }
    prompt += `Atmosphere: ${atmosphereMap[options.atmosphere[0]] || options.atmosphere[0]}. `
  }
  
  if (options.viewpoint) {
    const viewpointMap: Record<string, string> = {
      '目の高さ': 'eye-level perspective',
      '鳥の目': 'bird\'s eye view',
      'ななめ上': 'diagonal aerial view'
    }
    prompt += `${viewpointMap[options.viewpoint] || options.viewpoint}. `
  }
  
  if (options.style) {
    const styleMap: Record<string, string> = {
      'リアル写真風': 'photorealistic style',
      'イラスト風': 'illustrated style',
      '水彩画風': 'watercolor painting style',
      'アニメ風': 'anime art style'
    }
    prompt += `${styleMap[options.style] || options.style}. `
  }
  
  // 品質向上のための追加
  prompt += 'High quality, detailed, professional architectural visualization, vibrant colors, beautiful lighting.'
  
  return prompt
}

// ============================================
// API: 画像生成（OpenAI DALL-E 3）
// ============================================
app.post('/api/generate', async (c) => {
  try {
    const body = await c.req.json()
    const { mode, placeText, userText, options } = body
    
    console.log('Generate request:', body)
    
    // プロンプト生成
    const prompt = buildPrompt(placeText || '', userText || '', options || {})
    console.log('Generated prompt:', prompt)
    
    // OpenAI API Key取得
    const apiKey = c.env.OPENAI_API_KEY
    if (!apiKey) {
      return c.json({ 
        success: false, 
        error: 'OpenAI API key not configured' 
      }, 500)
    }
    
    // OpenAI DALL-E 3 API呼び出し
    const openaiResponse = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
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
    
    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json()
      console.error('OpenAI API error:', errorData)
      return c.json({ 
        success: false, 
        error: 'Image generation failed',
        details: errorData
      }, openaiResponse.status)
    }
    
    const openaiData = await openaiResponse.json()
    const imageUrl = openaiData.data[0].url
    const revisedPrompt = openaiData.data[0].revised_prompt
    
    console.log('Image generated successfully:', imageUrl)
    
    return c.json({
      success: true,
      imageUrl: imageUrl,
      prompt: prompt,
      revisedPrompt: revisedPrompt,
      data: body
    })
  } catch (error) {
    console.error('Generation error:', error)
    return c.json({ 
      success: false, 
      error: 'Unexpected error occurred',
      message: error instanceof Error ? error.message : String(error)
    }, 500)
  }
})

export default app

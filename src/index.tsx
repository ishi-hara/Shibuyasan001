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

// チャット画面（仮実装）
app.get('/chat', (c) => {
  return c.render(
    <div class="chat-container">
      <h2>チャット画面</h2>
      <p>この画面は次のステップで実装します</p>
    </div>
  )
})

export default app

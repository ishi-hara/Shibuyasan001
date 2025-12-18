// ============================================
// チャットフロー管理（LINE風）
// ============================================

// 状態管理
const state = {
  stepIndex: 0,
  draft: {
    mode: '',
    placeText: '',
    userText: '',
    options: {
      users: [],
      atmosphere: [],
      viewpoint: '',
      style: ''
    }
  },
  messages: []
}

// DOM要素
const chatLog = document.getElementById('chatLog')
const inputArea = document.getElementById('inputArea')
const resetBtn = document.getElementById('resetBtn')

// ============================================
// フロー定義
// ============================================

const steps = [
  // Step 0: 初回メッセージ
  {
    type: 'bot',
    text: 'こんにちは！"夢のまち"を一緒に描こう。\nまず作り方を選んでね。',
    input: null
  },
  // Step 1: モード選択
  {
    type: 'input',
    text: null,
    input: {
      type: 'buttons',
      options: [
        { label: '①お任せ（かんたん）', value: 'dreamer' },
        { label: '②ちょい足し（少しこだわる）', value: 'arranger' }
      ],
      onSelect: (value) => {
        state.draft.mode = value
        addUserMessage(value === 'dreamer' ? '①お任せ（かんたん）' : '②ちょい足し（少しこだわる）')
        nextStep()
      }
    }
  },
  // Step 2: 場所入力（任意）
  {
    type: 'bot',
    text: '場所はどこにする？（未入力でもOK）',
    input: {
      type: 'text',
      placeholder: '例：川西能勢口駅前、池田市役所周辺',
      skipable: true,
      onSubmit: (value) => {
        state.draft.placeText = value
        if (value) {
          addUserMessage(value)
        } else {
          addUserMessage('（スキップ）')
        }
        nextStep()
      }
    }
  },
  // Step 3: アイデア入力（必須）
  {
    type: 'bot',
    text: 'どんな"夢のまち"にしたい？自由に教えてね',
    input: {
      type: 'textarea',
      placeholder: '80〜200文字目安、短くてもOK',
      required: true,
      onSubmit: (value) => {
        if (!value.trim()) {
          alert('1行でもいいので入力してね')
          return false
        }
        state.draft.userText = value
        addUserMessage(value)
        nextStep()
        return true
      }
    }
  }
]

// モード②専用の追加ステップ
const arrangerSteps = [
  // Step 4-1: 利用者
  {
    type: 'bot',
    text: 'だれ向けのまち？',
    input: {
      type: 'buttons',
      options: [
        { label: 'こども', value: 'こども' },
        { label: 'ティーン', value: 'ティーン' },
        { label: '大人', value: '大人' },
        { label: '高齢者', value: '高齢者' },
        { label: '家族', value: '家族' },
        { label: '全世代', value: '全世代' }
      ],
      onSelect: (value) => {
        state.draft.options.users = [value]
        addUserMessage(value)
        nextStep()
      }
    }
  },
  // Step 4-2: 雰囲気
  {
    type: 'bot',
    text: 'どんな雰囲気？',
    input: {
      type: 'buttons',
      options: [
        { label: 'ナチュラル', value: 'ナチュラル' },
        { label: 'カラフル', value: 'カラフル' },
        { label: '落ち着いた', value: '落ち着いた' },
        { label: 'にぎやか', value: 'にぎやか' },
        { label: 'レトロ', value: 'レトロ' },
        { label: '先進的', value: '先進的' }
      ],
      onSelect: (value) => {
        state.draft.options.atmosphere = [value]
        addUserMessage(value)
        nextStep()
      }
    }
  },
  // Step 4-3: 視点
  {
    type: 'bot',
    text: 'どこから見たい？',
    input: {
      type: 'buttons',
      options: [
        { label: '目の高さ', value: '目の高さ' },
        { label: '鳥の目', value: '鳥の目' },
        { label: 'ななめ上', value: 'ななめ上' }
      ],
      onSelect: (value) => {
        state.draft.options.viewpoint = value
        addUserMessage(value)
        nextStep()
      }
    }
  },
  // Step 4-4: 作風
  {
    type: 'bot',
    text: 'どんな絵のテイスト？',
    input: {
      type: 'buttons',
      options: [
        { label: 'リアル写真風', value: 'リアル写真風' },
        { label: 'イラスト風', value: 'イラスト風' },
        { label: '水彩画風', value: '水彩画風' },
        { label: 'アニメ風', value: 'アニメ風' }
      ],
      onSelect: (value) => {
        state.draft.options.style = value
        addUserMessage(value)
        nextStep()
      }
    }
  }
]

// 最終ステップ
const finalStep = {
  type: 'bot',
  text: 'いいね！画像をつくるよ。',
  input: {
    type: 'generate',
    onGenerate: async () => {
      try {
        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(state.draft)
        })
        
        const result = await response.json()
        
        if (result.success) {
          // 結果をlocalStorageに保存
          localStorage.setItem('generationResult', JSON.stringify(result))
          // ローディング画面へ遷移
          window.location.href = '/loading'
        } else {
          alert('生成に失敗しました。もう一度お試しください。')
        }
      } catch (error) {
        console.error('Generation error:', error)
        alert('エラーが発生しました。もう一度お試しください。')
      }
    }
  }
}

// ============================================
// メッセージ管理
// ============================================

function addBotMessage(text) {
  const messageDiv = document.createElement('div')
  messageDiv.className = 'message bot'
  messageDiv.innerHTML = `
    <div class="message-bubble">${text.replace(/\n/g, '<br>')}</div>
  `
  chatLog.appendChild(messageDiv)
  scrollToBottom()
}

function addUserMessage(text) {
  const messageDiv = document.createElement('div')
  messageDiv.className = 'message user'
  messageDiv.innerHTML = `
    <div class="message-bubble">${text.replace(/\n/g, '<br>')}</div>
  `
  chatLog.appendChild(messageDiv)
  scrollToBottom()
}

function scrollToBottom() {
  setTimeout(() => {
    chatLog.scrollTop = chatLog.scrollHeight
  }, 100)
}

// ============================================
// 入力UI生成
// ============================================

function renderInput(inputConfig) {
  inputArea.innerHTML = ''

  if (!inputConfig) return

  if (inputConfig.type === 'text' || inputConfig.type === 'textarea') {
    const container = document.createElement('div')
    container.className = 'input-text-container'

    const textarea = document.createElement('textarea')
    textarea.className = 'input-text'
    textarea.placeholder = inputConfig.placeholder || ''
    textarea.rows = inputConfig.type === 'textarea' ? 3 : 1

    const sendBtn = document.createElement('button')
    sendBtn.className = 'input-send-btn'
    sendBtn.textContent = '➤'
    sendBtn.disabled = inputConfig.required

    textarea.addEventListener('input', () => {
      if (inputConfig.required) {
        sendBtn.disabled = !textarea.value.trim()
      }
    })

    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && inputConfig.type === 'text') {
        e.preventDefault()
        sendBtn.click()
      }
    })

    sendBtn.addEventListener('click', () => {
      const value = textarea.value.trim()
      if (inputConfig.onSubmit(value) !== false) {
        textarea.value = ''
      }
    })

    container.appendChild(textarea)
    container.appendChild(sendBtn)
    inputArea.appendChild(container)

    // スキップボタン
    if (inputConfig.skipable) {
      const skipBtn = document.createElement('button')
      skipBtn.className = 'input-skip-btn'
      skipBtn.textContent = 'スキップ'
      skipBtn.addEventListener('click', () => {
        inputConfig.onSubmit('')
      })
      inputArea.appendChild(skipBtn)
    }

    textarea.focus()
  } else if (inputConfig.type === 'buttons') {
    const container = document.createElement('div')
    container.className = 'input-buttons-container'

    inputConfig.options.forEach(option => {
      const btn = document.createElement('button')
      btn.className = 'input-option-btn'
      btn.textContent = option.label
      btn.addEventListener('click', () => {
        inputConfig.onSelect(option.value)
      })
      container.appendChild(btn)
    })

    inputArea.appendChild(container)
  } else if (inputConfig.type === 'generate') {
    const btn = document.createElement('button')
    btn.className = 'input-generate-btn'
    btn.textContent = '生成する'
    btn.addEventListener('click', () => {
      btn.disabled = true
      btn.textContent = '生成中...'
      inputConfig.onGenerate()
    })
    inputArea.appendChild(btn)
  }
}

// ============================================
// ステップ進行
// ============================================

function nextStep() {
  state.stepIndex++

  // モード②の場合、追加ステップを挿入
  let allSteps = [...steps]
  if (state.draft.mode === 'arranger' && state.stepIndex === 4) {
    allSteps = [...steps, ...arrangerSteps, finalStep]
  } else if (state.draft.mode === 'dreamer' && state.stepIndex === 4) {
    allSteps = [...steps, finalStep]
  }

  const currentStep = allSteps[state.stepIndex]

  if (!currentStep) {
    console.log('フロー完了')
    return
  }

  // ボットメッセージを追加
  if (currentStep.type === 'bot') {
    setTimeout(() => {
      addBotMessage(currentStep.text)
      if (currentStep.input) {
        renderInput(currentStep.input)
      } else {
        nextStep()
      }
    }, 500)
  } else if (currentStep.type === 'input') {
    renderInput(currentStep.input)
  }
}

// ============================================
// リセット機能
// ============================================

resetBtn.addEventListener('click', () => {
  if (confirm('最初からやり直しますか？')) {
    state.stepIndex = -1
    state.draft = {
      mode: '',
      placeText: '',
      userText: '',
      options: {
        users: [],
        atmosphere: [],
        viewpoint: '',
        style: ''
      }
    }
    chatLog.innerHTML = ''
    inputArea.innerHTML = ''
    nextStep()
  }
})

// ============================================
// 初期化
// ============================================

// 初回メッセージ表示
nextStep()

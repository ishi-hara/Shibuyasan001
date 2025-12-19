// ============================================
// 生成結果表示画面
// ============================================

const resultContent = document.getElementById('resultContent')

// localStorageから生成結果を取得
const resultData = localStorage.getItem('generationResult')

if (!resultData) {
  // データがない場合はエラー表示
  showError('生成結果が見つかりませんでした', 'もう一度最初からお試しください')
} else {
  try {
    const result = JSON.parse(resultData)
    
    if (result.success && result.imageUrl) {
      // 成功：画像を表示
      showResult(result)
    } else {
      // 失敗：エラー表示
      showError(
        '画像の生成に失敗しました',
        result.error || result.message || '不明なエラーが発生しました'
      )
    }
  } catch (error) {
    console.error('Parse error:', error)
    showError('データの読み込みに失敗しました', 'もう一度お試しください')
  }
}

// ============================================
// 結果表示関数
// ============================================

function showResult(result) {
  resultContent.innerHTML = `
    <!-- 画像表示 -->
    <div class="result-image-container">
      <img src="${result.imageUrl}" alt="生成された夢のまち" class="result-image" />
    </div>

    <!-- プロンプト表示（オプション） -->
    ${result.revisedPrompt ? `
      <div class="result-prompt">
        <div class="result-prompt-title">生成に使用したプロンプト</div>
        <div class="result-prompt-text">${result.revisedPrompt}</div>
      </div>
    ` : ''}

    <!-- アクションボタン -->
    <div class="result-actions">
      <button class="result-action-btn primary" onclick="downloadImage('${result.imageUrl}')">
        画像をダウンロード
      </button>
      <button class="result-action-btn secondary" onclick="window.location.href='/chat'">
        もう一度作る
      </button>
    </div>
  `
}

function showError(title, message) {
  resultContent.innerHTML = `
    <div class="result-error">
      <div class="result-error-title">${title}</div>
      <div class="result-error-text">${message}</div>
    </div>
    <div class="result-actions">
      <button class="result-action-btn primary" onclick="window.location.href='/chat'">
        もう一度試す
      </button>
      <button class="result-action-btn secondary" onclick="window.location.href='/'">
        トップに戻る
      </button>
    </div>
  `
}

// ============================================
// ダウンロード機能
// ============================================

async function downloadImage(imageUrl) {
  try {
    // CORS対策：画像をfetchしてBlobとして取得
    const response = await fetch(imageUrl)
    const blob = await response.blob()
    
    // Blob URLを作成
    const blobUrl = window.URL.createObjectURL(blob)
    
    // ダウンロードリンクを作成
    const a = document.createElement('a')
    a.href = blobUrl
    a.download = `dream-town-${Date.now()}.png`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    
    // Blob URLを解放
    window.URL.revokeObjectURL(blobUrl)
  } catch (error) {
    console.error('Download error:', error)
    
    // フォールバック：新しいタブで開く
    window.open(imageUrl, '_blank')
    alert('ダウンロードに失敗しました。新しいタブで画像を開きます。')
  }
}

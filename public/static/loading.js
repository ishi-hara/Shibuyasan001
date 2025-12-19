// ============================================
// ローディング画面：結果確認と自動遷移
// ============================================

// localStorageから生成結果を監視
function checkGenerationResult() {
  const resultData = localStorage.getItem('generationResult')
  
  if (resultData) {
    try {
      const result = JSON.parse(resultData)
      
      // 生成完了したら結果画面へ遷移
      if (result.imageUrl) {
        setTimeout(() => {
          window.location.href = '/result'
        }, 500)
      }
    } catch (error) {
      console.error('Parse error:', error)
    }
  }
}

// 画面読み込み時に結果確認
checkGenerationResult()

// 定期的に結果を確認（念のため）
const checkInterval = setInterval(() => {
  checkGenerationResult()
}, 1000)

// 30秒経過してもデータがない場合はタイムアウト
setTimeout(() => {
  clearInterval(checkInterval)
  
  const resultData = localStorage.getItem('generationResult')
  if (!resultData) {
    alert('生成に時間がかかっています。もう一度お試しください。')
    window.location.href = '/chat'
  }
}, 30000)

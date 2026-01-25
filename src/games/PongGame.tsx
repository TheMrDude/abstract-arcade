import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { rogue as rogueImage } from '@/assets/images'

interface PongGameProps {
  onBack: () => void
  onScoreUpdate: (score: number) => void
}

const CANVAS_WIDTH = 600
const CANVAS_HEIGHT = 400
const PADDLE_WIDTH = 10
const PADDLE_HEIGHT = 80
const BALL_SIZE = 10
const PADDLE_SPEED = 6
const BALL_SPEED = 4

export default function PongGame({ onBack, onScoreUpdate }: PongGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [playerScore, setPlayerScore] = useState(0)
  const [aiScore, setAiScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const rogueImg = useRef<HTMLImageElement | null>(null)

  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      rogueImg.current = img
    }
    img.src = rogueImage
  }, [])

  const gameState = useRef({
    playerY: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    aiY: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    ballX: CANVAS_WIDTH / 2,
    ballY: CANVAS_HEIGHT / 2,
    ballVelX: BALL_SPEED,
    ballVelY: BALL_SPEED,
    keys: { w: false, s: false, ArrowUp: false, ArrowDown: false }
  })

  const resetBall = () => {
    gameState.current.ballX = CANVAS_WIDTH / 2
    gameState.current.ballY = CANVAS_HEIGHT / 2
    gameState.current.ballVelX = BALL_SPEED * (Math.random() > 0.5 ? 1 : -1)
    gameState.current.ballVelY = BALL_SPEED * (Math.random() > 0.5 ? 1 : -1)
  }

  const resetGame = () => {
    setPlayerScore(0)
    setAiScore(0)
    setGameOver(false)
    setIsPaused(false)
    resetBall()
    gameState.current.playerY = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2
    gameState.current.aiY = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        setIsPaused(p => !p)
        return
      }
      if (e.key in gameState.current.keys) {
        gameState.current.keys[e.key as keyof typeof gameState.current.keys] = true
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key in gameState.current.keys) {
        gameState.current.keys[e.key as keyof typeof gameState.current.keys] = false
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  useEffect(() => {
    if (gameOver || isPaused) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const gameLoop = () => {
      const state = gameState.current

      // Move player paddle
      if ((state.keys.w || state.keys.ArrowUp) && state.playerY > 0) {
        state.playerY -= PADDLE_SPEED
      }
      if ((state.keys.s || state.keys.ArrowDown) && state.playerY < CANVAS_HEIGHT - PADDLE_HEIGHT) {
        state.playerY += PADDLE_SPEED
      }

      // AI movement (BearishAF is a tough opponent!)
      const aiCenter = state.aiY + PADDLE_HEIGHT / 2
      const ballCenter = state.ballY

      if (ballCenter < aiCenter - 10 && state.aiY > 0) {
        state.aiY -= PADDLE_SPEED * 0.7
      } else if (ballCenter > aiCenter + 10 && state.aiY < CANVAS_HEIGHT - PADDLE_HEIGHT) {
        state.aiY += PADDLE_SPEED * 0.7
      }

      // Move ball
      state.ballX += state.ballVelX
      state.ballY += state.ballVelY

      // Ball collision with top and bottom
      if (state.ballY <= 0 || state.ballY >= CANVAS_HEIGHT - BALL_SIZE) {
        state.ballVelY = -state.ballVelY
      }

      // Ball collision with player paddle
      if (
        state.ballX <= PADDLE_WIDTH &&
        state.ballY + BALL_SIZE >= state.playerY &&
        state.ballY <= state.playerY + PADDLE_HEIGHT
      ) {
        state.ballVelX = Math.abs(state.ballVelX)
        const hitPos = (state.ballY - state.playerY) / PADDLE_HEIGHT - 0.5
        state.ballVelY += hitPos * 2
      }

      // Ball collision with AI paddle
      if (
        state.ballX >= CANVAS_WIDTH - PADDLE_WIDTH - BALL_SIZE &&
        state.ballY + BALL_SIZE >= state.aiY &&
        state.ballY <= state.aiY + PADDLE_HEIGHT
      ) {
        state.ballVelX = -Math.abs(state.ballVelX)
        const hitPos = (state.ballY - state.aiY) / PADDLE_HEIGHT - 0.5
        state.ballVelY += hitPos * 2
      }

      // Scoring
      if (state.ballX < 0) {
        setAiScore(prev => prev + 1)
        resetBall()
      } else if (state.ballX > CANVAS_WIDTH) {
        setPlayerScore(prev => {
          const newScore = prev + 1
          onScoreUpdate(newScore)
          return newScore
        })
        resetBall()
      }

      // Check win condition
      if (playerScore >= 10 || aiScore >= 10) {
        setGameOver(true)
      }

      // Draw
      ctx.fillStyle = '#7c2d12'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      // Draw center line
      ctx.strokeStyle = '#ea580c'
      ctx.setLineDash([10, 10])
      ctx.beginPath()
      ctx.moveTo(CANVAS_WIDTH / 2, 0)
      ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT)
      ctx.stroke()
      ctx.setLineDash([])

      // Draw player paddle with Rogue character
      if (rogueImg.current && rogueImg.current.complete) {
        ctx.drawImage(
          rogueImg.current,
          0,
          state.playerY,
          PADDLE_WIDTH * 4,
          PADDLE_HEIGHT
        )
      } else {
        ctx.fillStyle = '#fb923c'
        ctx.fillRect(0, state.playerY, PADDLE_WIDTH, PADDLE_HEIGHT)
      }

      // Draw AI paddle
      ctx.fillStyle = '#f97316'
      ctx.fillRect(CANVAS_WIDTH - PADDLE_WIDTH, state.aiY, PADDLE_WIDTH, PADDLE_HEIGHT)

      // Draw ball
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(state.ballX, state.ballY, BALL_SIZE, BALL_SIZE)
    }

    const interval = setInterval(gameLoop, 1000 / 60)
    return () => clearInterval(interval)
  }, [playerScore, aiScore, gameOver, isPaused, onScoreUpdate])

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-black/40 backdrop-blur-sm rounded-xl p-8 border border-orange-700/50">
        <div className="flex items-center justify-between mb-6">
          <Button onClick={onBack} variant="outline" className="border-orange-700 text-orange-100 hover:bg-orange-900/50">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-orange-100 mb-1">🐻 Bear Pong</h2>
            <p className="text-orange-300 text-sm">
              You: {playerScore} | BearishAF: {aiScore}
            </p>
          </div>
          <Button onClick={resetGame} variant="outline" className="border-orange-700 text-orange-100 hover:bg-orange-900/50">
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
        </div>

        <div className="relative">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="border-2 border-orange-700 rounded-lg"
          />

          {gameOver && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <p className="text-3xl font-bold text-orange-100 mb-2">
                  {playerScore >= 10 ? 'You Win! 🎉' : 'BearishAF Wins! 🐻'}
                </p>
                <p className="text-xl text-orange-300 mb-4">
                  Final Score: {playerScore} - {aiScore}
                </p>
                <Button onClick={resetGame} className="bg-orange-600 hover:bg-orange-700">
                  Play Again
                </Button>
              </div>
            </div>
          )}

          {isPaused && !gameOver && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <p className="text-3xl font-bold text-orange-100">Paused</p>
                <p className="text-orange-300 mt-2">Press SPACE to resume</p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 text-center text-orange-200 text-sm">
          <p>Use W/S or Arrow Keys to move • SPACE to pause</p>
          <p className="mt-1 text-orange-300/70">First to 10 points wins! 🏆</p>
        </div>
      </div>
    </div>
  )
}

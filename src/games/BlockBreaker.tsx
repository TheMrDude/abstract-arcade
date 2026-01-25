import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { golem as golemImage } from '@/assets/images'

interface BlockBreakerProps {
  onBack: () => void
  onScoreUpdate: (score: number) => void
}

const CANVAS_WIDTH = 600
const CANVAS_HEIGHT = 500
const PADDLE_WIDTH = 100
const PADDLE_HEIGHT = 15
const BALL_SIZE = 10
const BRICK_WIDTH = 60
const BRICK_HEIGHT = 20
const BRICK_ROWS = 5
const BRICK_COLS = 10

type Brick = {
  x: number
  y: number
  active: boolean
  color: string
}

export default function BlockBreaker({ onBack, onScoreUpdate }: BlockBreakerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [gameOver, setGameOver] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [level, setLevel] = useState(1)
  const golemImg = useRef<HTMLImageElement | null>(null)

  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      golemImg.current = img
    }
    img.src = golemImage
  }, [])

  const gameState = useRef({
    paddleX: CANVAS_WIDTH / 2 - PADDLE_WIDTH / 2,
    ballX: CANVAS_WIDTH / 2,
    ballY: CANVAS_HEIGHT - 100,
    ballVelX: 4,
    ballVelY: -4,
    mouseX: CANVAS_WIDTH / 2,
    bricks: [] as Brick[],
    started: false
  })

  const initBricks = () => {
    const bricks: Brick[] = []
    const colors = ['#a855f7', '#c026d3', '#db2777', '#ec4899', '#f43f5e']

    for (let row = 0; row < BRICK_ROWS; row++) {
      for (let col = 0; col < BRICK_COLS; col++) {
        bricks.push({
          x: col * BRICK_WIDTH,
          y: row * BRICK_HEIGHT + 50,
          active: true,
          color: colors[row]
        })
      }
    }
    gameState.current.bricks = bricks
  }

  const resetBall = () => {
    gameState.current.ballX = CANVAS_WIDTH / 2
    gameState.current.ballY = CANVAS_HEIGHT - 100
    gameState.current.ballVelX = 4
    gameState.current.ballVelY = -4
    gameState.current.started = false
  }

  const resetGame = () => {
    setScore(0)
    setLives(3)
    setGameOver(false)
    setIsPaused(false)
    setLevel(1)
    initBricks()
    resetBall()
  }

  useEffect(() => {
    initBricks()
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        if (!gameState.current.started) {
          gameState.current.started = true
        } else {
          setIsPaused(p => !p)
        }
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      const canvas = canvasRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      gameState.current.mouseX = e.clientX - rect.left
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('mousemove', handleMouseMove)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  useEffect(() => {
    if (gameOver || isPaused || !gameState.current.started) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const gameLoop = () => {
      const state = gameState.current

      // Move paddle to follow mouse
      state.paddleX = Math.max(0, Math.min(CANVAS_WIDTH - PADDLE_WIDTH, state.mouseX - PADDLE_WIDTH / 2))

      // Move ball
      state.ballX += state.ballVelX
      state.ballY += state.ballVelY

      // Ball collision with walls
      if (state.ballX <= 0 || state.ballX >= CANVAS_WIDTH - BALL_SIZE) {
        state.ballVelX = -state.ballVelX
      }
      if (state.ballY <= 0) {
        state.ballVelY = -state.ballVelY
      }

      // Ball collision with paddle
      if (
        state.ballY + BALL_SIZE >= CANVAS_HEIGHT - PADDLE_HEIGHT - 20 &&
        state.ballX + BALL_SIZE >= state.paddleX &&
        state.ballX <= state.paddleX + PADDLE_WIDTH
      ) {
        state.ballVelY = -Math.abs(state.ballVelY)
        // Add spin based on where ball hits paddle
        const hitPos = (state.ballX - state.paddleX) / PADDLE_WIDTH - 0.5
        state.ballVelX = hitPos * 8
      }

      // Ball fell off screen
      if (state.ballY > CANVAS_HEIGHT) {
        setLives(prev => {
          const newLives = prev - 1
          if (newLives <= 0) {
            setGameOver(true)
          }
          return newLives
        })
        resetBall()
      }

      // Check brick collisions
      let hitBrick = false
      state.bricks.forEach(brick => {
        if (!brick.active) return

        if (
          state.ballX + BALL_SIZE >= brick.x &&
          state.ballX <= brick.x + BRICK_WIDTH &&
          state.ballY + BALL_SIZE >= brick.y &&
          state.ballY <= brick.y + BRICK_HEIGHT
        ) {
          brick.active = false
          state.ballVelY = -state.ballVelY
          hitBrick = true
          setScore(prev => {
            const newScore = prev + 10
            onScoreUpdate(newScore)
            return newScore
          })
        }
      })

      // Check if level complete
      if (state.bricks.every(brick => !brick.active)) {
        setLevel(prev => prev + 1)
        initBricks()
        resetBall()
      }

      // Draw
      ctx.fillStyle = '#581c87'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      // Draw bricks - simple solid colors (no flashing images)
      state.bricks.forEach(brick => {
        if (brick.active) {
          ctx.fillStyle = brick.color
          ctx.fillRect(brick.x + 1, brick.y + 1, BRICK_WIDTH - 2, BRICK_HEIGHT - 2)

          // Subtle highlight
          ctx.fillStyle = 'rgba(255, 255, 255, 0.15)'
          ctx.fillRect(brick.x + 1, brick.y + 1, BRICK_WIDTH - 2, 4)
        }
      })

      // Draw paddle (ice themed)
      const gradient = ctx.createLinearGradient(state.paddleX, 0, state.paddleX + PADDLE_WIDTH, 0)
      gradient.addColorStop(0, '#a5f3fc')
      gradient.addColorStop(0.5, '#67e8f9')
      gradient.addColorStop(1, '#a5f3fc')
      ctx.fillStyle = gradient
      ctx.fillRect(state.paddleX, CANVAS_HEIGHT - PADDLE_HEIGHT - 20, PADDLE_WIDTH, PADDLE_HEIGHT)

      // Draw ball
      ctx.fillStyle = '#fef3c7'
      ctx.beginPath()
      ctx.arc(state.ballX + BALL_SIZE / 2, state.ballY + BALL_SIZE / 2, BALL_SIZE / 2, 0, Math.PI * 2)
      ctx.fill()
    }

    const interval = setInterval(gameLoop, 1000 / 60)
    return () => clearInterval(interval)
  }, [gameOver, isPaused, onScoreUpdate])

  useEffect(() => {
    if (!gameState.current.started && !gameOver) {
      const canvas = canvasRef.current
      if (!canvas) return

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const drawIdle = () => {
        const state = gameState.current

        state.paddleX = Math.max(0, Math.min(CANVAS_WIDTH - PADDLE_WIDTH, state.mouseX - PADDLE_WIDTH / 2))
        state.ballX = state.paddleX + PADDLE_WIDTH / 2 - BALL_SIZE / 2

        ctx.fillStyle = '#581c87'
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

        state.bricks.forEach(brick => {
          if (brick.active) {
            ctx.fillStyle = brick.color
            ctx.fillRect(brick.x + 1, brick.y + 1, BRICK_WIDTH - 2, BRICK_HEIGHT - 2)
            ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
            ctx.fillRect(brick.x + 1, brick.y + 1, BRICK_WIDTH - 2, 5)
          }
        })

        const gradient = ctx.createLinearGradient(state.paddleX, 0, state.paddleX + PADDLE_WIDTH, 0)
        gradient.addColorStop(0, '#a5f3fc')
        gradient.addColorStop(0.5, '#67e8f9')
        gradient.addColorStop(1, '#a5f3fc')
        ctx.fillStyle = gradient
        ctx.fillRect(state.paddleX, CANVAS_HEIGHT - PADDLE_HEIGHT - 20, PADDLE_WIDTH, PADDLE_HEIGHT)

        ctx.fillStyle = '#fef3c7'
        ctx.beginPath()
        ctx.arc(state.ballX + BALL_SIZE / 2, state.ballY + BALL_SIZE / 2, BALL_SIZE / 2, 0, Math.PI * 2)
        ctx.fill()
      }

      const interval = setInterval(drawIdle, 1000 / 60)
      return () => clearInterval(interval)
    }
  }, [gameOver])

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-black/40 backdrop-blur-sm rounded-xl p-8 border border-purple-700/50">
        <div className="flex items-center justify-between mb-6">
          <Button onClick={onBack} variant="outline" className="border-purple-700 text-purple-100 hover:bg-purple-900/50">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-purple-100 mb-1">🧊 Ice Breaker</h2>
            <p className="text-purple-300 text-sm">
              Score: {score} | Lives: {lives} | Level: {level}
            </p>
          </div>
          <Button onClick={resetGame} variant="outline" className="border-purple-700 text-purple-100 hover:bg-purple-900/50">
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
        </div>

        <div className="relative">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="border-2 border-purple-700 rounded-lg"
          />

          {!gameState.current.started && !gameOver && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-lg pointer-events-none">
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-100">Press SPACE to start</p>
                <p className="text-purple-300 mt-2">Move mouse to control paddle</p>
              </div>
            </div>
          )}

          {gameOver && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <p className="text-3xl font-bold text-purple-100 mb-2">Game Over!</p>
                <p className="text-xl text-purple-300 mb-1">Final Score: {score}</p>
                <p className="text-lg text-purple-400 mb-4">Level Reached: {level}</p>
                <Button onClick={resetGame} className="bg-purple-600 hover:bg-purple-700">
                  Play Again
                </Button>
              </div>
            </div>
          )}

          {isPaused && gameState.current.started && !gameOver && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <p className="text-3xl font-bold text-purple-100">Paused</p>
                <p className="text-purple-300 mt-2">Press SPACE to resume</p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 text-center text-purple-200 text-sm">
          <p>Move mouse to control paddle • SPACE to pause</p>
          <p className="mt-1 text-purple-300/70">Break all the blocks to advance! 🧊</p>
        </div>
      </div>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowLeft, RotateCcw } from 'lucide-react'

interface PinballGameProps {
  onBack: () => void
  onScoreUpdate: (score: number) => void
}

const CANVAS_WIDTH = 400
const CANVAS_HEIGHT = 600
const BALL_RADIUS = 8
const FLIPPER_LENGTH = 80
const BUMPER_RADIUS = 25

type Ball = { x: number; y: number; vx: number; vy: number; active: boolean }
type Bumper = { x: number; y: number; value: number }

export default function PinballGame({ onBack, onScoreUpdate }: PinballGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [score, setScore] = useState(0)
  const [balls, setBalls] = useState(3)
  const [gameOver, setGameOver] = useState(false)
  const [isPaused, setIsPaused] = useState(false)

  const gameState = useRef({
    ball: { x: CANVAS_WIDTH / 2, y: 550, vx: 0, vy: 0, active: false } as Ball,
    leftFlipperAngle: 45,
    rightFlipperAngle: -45,
    bumpers: [
      { x: 100, y: 200, value: 100 },
      { x: 200, y: 150, value: 100 },
      { x: 300, y: 200, value: 100 },
      { x: 150, y: 300, value: 50 },
      { x: 250, y: 300, value: 50 }
    ] as Bumper[],
    keys: { ArrowLeft: false, ArrowRight: false, Space: false }
  })

  const launchBall = () => {
    const state = gameState.current
    if (!state.ball.active) {
      state.ball.x = CANVAS_WIDTH - 50
      state.ball.y = 550
      state.ball.vx = -3
      state.ball.vy = -15
      state.ball.active = true
    }
  }

  const resetGame = () => {
    setScore(0)
    setBalls(3)
    setGameOver(false)
    setIsPaused(false)
    gameState.current.ball = { x: CANVAS_WIDTH / 2, y: 550, vx: 0, vy: 0, active: false }
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'p') {
        setIsPaused(p => !p)
        return
      }
      if (e.key === ' ') {
        e.preventDefault()
        launchBall()
        return
      }
      if (e.key === 'ArrowLeft') {
        gameState.current.leftFlipperAngle = -20
      }
      if (e.key === 'ArrowRight') {
        gameState.current.rightFlipperAngle = 20
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        gameState.current.leftFlipperAngle = 45
      }
      if (e.key === 'ArrowRight') {
        gameState.current.rightFlipperAngle = -45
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
      const ball = state.ball

      if (ball.active) {
        // Gravity
        ball.vy += 0.3

        // Move ball
        ball.x += ball.vx
        ball.y += ball.vy

        // Wall collisions
        if (ball.x - BALL_RADIUS < 0 || ball.x + BALL_RADIUS > CANVAS_WIDTH) {
          ball.vx = -ball.vx * 0.8
          ball.x = Math.max(BALL_RADIUS, Math.min(CANVAS_WIDTH - BALL_RADIUS, ball.x))
        }

        if (ball.y - BALL_RADIUS < 0) {
          ball.vy = -ball.vy * 0.8
          ball.y = BALL_RADIUS
        }

        // Bumper collisions
        state.bumpers.forEach(bumper => {
          const dx = ball.x - bumper.x
          const dy = ball.y - bumper.y
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < BALL_RADIUS + BUMPER_RADIUS) {
            const angle = Math.atan2(dy, dx)
            ball.vx = Math.cos(angle) * 8
            ball.vy = Math.sin(angle) * 8

            setScore(prev => {
              const newScore = prev + bumper.value
              onScoreUpdate(newScore)
              return newScore
            })
          }
        })

        // Flipper collisions (simplified)
        const leftFlipperX = 100
        const rightFlipperX = 300
        const flipperY = 550

        if (ball.y > flipperY - 20 && ball.y < flipperY + 20) {
          if (ball.x > leftFlipperX && ball.x < leftFlipperX + FLIPPER_LENGTH && state.leftFlipperAngle < 0) {
            ball.vy = -15
            ball.vx = -5
          }
          if (ball.x > rightFlipperX - FLIPPER_LENGTH && ball.x < rightFlipperX && state.rightFlipperAngle > 0) {
            ball.vy = -15
            ball.vx = 5
          }
        }

        // Ball lost
        if (ball.y > CANVAS_HEIGHT + 50) {
          ball.active = false
          setBalls(prev => {
            const newBalls = prev - 1
            if (newBalls <= 0) {
              setGameOver(true)
            }
            return newBalls
          })
        }
      }

      // Draw
      ctx.fillStyle = '#1e293b'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      // Draw side walls
      ctx.fillStyle = '#334155'
      ctx.fillRect(0, 0, 10, CANVAS_HEIGHT)
      ctx.fillRect(CANVAS_WIDTH - 10, 0, 10, CANVAS_HEIGHT)

      // Draw bumpers
      state.bumpers.forEach(bumper => {
        ctx.fillStyle = '#f59e0b'
        ctx.beginPath()
        ctx.arc(bumper.x, bumper.y, BUMPER_RADIUS, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = '#fbbf24'
        ctx.lineWidth = 3
        ctx.stroke()

        ctx.fillStyle = '#000'
        ctx.font = '14px bold sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(bumper.value.toString(), bumper.x, bumper.y + 5)
      })

      // Draw flippers
      const drawFlipper = (x: number, y: number, angle: number, isLeft: boolean) => {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate((angle * Math.PI) / 180)
        ctx.fillStyle = '#3b82f6'
        ctx.fillRect(isLeft ? 0 : -FLIPPER_LENGTH, -8, FLIPPER_LENGTH, 16)
        ctx.restore()
      }

      drawFlipper(100, 550, state.leftFlipperAngle, true)
      drawFlipper(300, 550, state.rightFlipperAngle, false)

      // Draw ball
      if (ball.active) {
        ctx.fillStyle = '#ef4444'
        ctx.beginPath()
        ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2)
        ctx.fill()
      } else {
        // Ball waiting to launch
        ctx.fillStyle = '#ef4444'
        ctx.beginPath()
        ctx.arc(CANVAS_WIDTH - 50, 550, BALL_RADIUS, 0, Math.PI * 2)
        ctx.fill()
      }

      // Draw score
      ctx.fillStyle = '#fff'
      ctx.font = 'bold 20px sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(`Score: ${score}`, 20, 30)
      ctx.fillText(`Balls: ${balls}`, 20, 55)
    }

    const interval = setInterval(gameLoop, 1000 / 60)
    return () => clearInterval(interval)
  }, [gameOver, isPaused, score, balls, onScoreUpdate])

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="bg-black/40 backdrop-blur-sm rounded-xl p-8 border border-amber-700/50">
        <div className="flex items-center justify-between mb-6">
          <Button onClick={onBack} variant="outline" className="border-amber-700 text-amber-100 hover:bg-amber-900/50">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-amber-100 mb-1">🎯 Pinball</h2>
            <p className="text-amber-300 text-sm">
              Score: {score} | Balls: {balls}
            </p>
          </div>
          <Button onClick={resetGame} variant="outline" className="border-amber-700 text-amber-100 hover:bg-amber-900/50">
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
        </div>

        <div className="relative">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="border-2 border-amber-700 rounded-lg"
          />

          {gameOver && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <p className="text-3xl font-bold text-amber-100 mb-2">Game Over!</p>
                <p className="text-xl text-amber-300 mb-4">Final Score: {score}</p>
                <Button onClick={resetGame} className="bg-amber-600 hover:bg-amber-700">
                  Play Again
                </Button>
              </div>
            </div>
          )}

          {isPaused && !gameOver && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <p className="text-3xl font-bold text-amber-100">Paused</p>
                <p className="text-amber-300 mt-2">Press P to resume</p>
              </div>
            </div>
          )}

          {!gameState.current.ball.active && !gameOver && (
            <div className="absolute top-4 left-0 right-0 text-center pointer-events-none">
              <p className="text-xl font-bold text-amber-100 bg-black/60 inline-block px-4 py-2 rounded">
                Press SPACE to launch!
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 text-center text-amber-200 text-sm">
          <p>SPACE to launch • Arrow Keys for flippers • P to pause</p>
          <p className="mt-1 text-amber-300/70">Hit bumpers for points! 🎯</p>
        </div>
      </div>
    </div>
  )
}

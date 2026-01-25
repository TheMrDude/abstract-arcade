import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { phoenix as phoenixImage } from '@/assets/images'

interface FlappyGameProps {
  onBack: () => void
  onScoreUpdate: (score: number) => void
}

const CANVAS_WIDTH = 400
const CANVAS_HEIGHT = 600
const BIRD_SIZE = 30
const GRAVITY = 0.5
const JUMP_STRENGTH = -8
const PIPE_WIDTH = 60
const PIPE_GAP = 150
const PIPE_SPEED = 2

type Pipe = { x: number; topHeight: number }

export default function FlappyGame({ onBack, onScoreUpdate }: FlappyGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [started, setStarted] = useState(false)
  const phoenixImg = useRef<HTMLImageElement | null>(null)

  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      phoenixImg.current = img
    }
    img.src = phoenixImage
  }, [])

  const gameState = useRef({
    birdY: CANVAS_HEIGHT / 2,
    birdVelocity: 0,
    pipes: [] as Pipe[],
    frameCount: 0
  })

  const jump = () => {
    if (!started) {
      setStarted(true)
    }
    if (!gameOver) {
      gameState.current.birdVelocity = JUMP_STRENGTH
    }
  }

  const resetGame = () => {
    setScore(0)
    setGameOver(false)
    setStarted(false)
    gameState.current = {
      birdY: CANVAS_HEIGHT / 2,
      birdVelocity: 0,
      pipes: [],
      frameCount: 0
    }
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') {
        e.preventDefault()
        jump()
      }
    }

    const handleClick = () => {
      jump()
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('click', handleClick)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('click', handleClick)
    }
  }, [started, gameOver])

  useEffect(() => {
    if (gameOver || !started) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const gameLoop = () => {
      const state = gameState.current

      // Update bird physics
      state.birdVelocity += GRAVITY
      state.birdY += state.birdVelocity

      // Boundary check
      if (state.birdY < 0) state.birdY = 0
      if (state.birdY > CANVAS_HEIGHT - BIRD_SIZE) {
        setGameOver(true)
        return
      }

      // Generate pipes
      state.frameCount++
      if (state.frameCount % 90 === 0) {
        const topHeight = Math.random() * (CANVAS_HEIGHT - PIPE_GAP - 100) + 50
        state.pipes.push({ x: CANVAS_WIDTH, topHeight })
      }

      // Update pipes
      state.pipes.forEach((pipe, index) => {
        pipe.x -= PIPE_SPEED

        // Score when passing pipe
        if (pipe.x + PIPE_WIDTH === 100) {
          setScore(prev => {
            const newScore = prev + 1
            onScoreUpdate(newScore)
            return newScore
          })
        }

        // Collision detection
        const birdLeft = 100
        const birdRight = 100 + BIRD_SIZE
        const birdTop = state.birdY
        const birdBottom = state.birdY + BIRD_SIZE

        const pipeLeft = pipe.x
        const pipeRight = pipe.x + PIPE_WIDTH

        if (birdRight > pipeLeft && birdLeft < pipeRight) {
          if (birdTop < pipe.topHeight || birdBottom > pipe.topHeight + PIPE_GAP) {
            setGameOver(true)
          }
        }

        // Remove off-screen pipes
        if (pipe.x < -PIPE_WIDTH) {
          state.pipes.splice(index, 1)
        }
      })

      // Draw
      ctx.fillStyle = '#0ea5e9'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      // Draw clouds
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
        ctx.beginPath()
        const cloudX = ((state.frameCount * 0.5 + i * 150) % (CANVAS_WIDTH + 100)) - 50
        ctx.arc(cloudX, 80 + i * 40, 20, 0, Math.PI * 2)
        ctx.arc(cloudX + 20, 80 + i * 40, 25, 0, Math.PI * 2)
        ctx.arc(cloudX + 40, 80 + i * 40, 20, 0, Math.PI * 2)
        ctx.fill()
      }

      // Draw pipes
      ctx.fillStyle = '#10b981'
      state.pipes.forEach(pipe => {
        // Top pipe
        ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight)
        // Bottom pipe
        ctx.fillRect(pipe.x, pipe.topHeight + PIPE_GAP, PIPE_WIDTH, CANVAS_HEIGHT)

        // Pipe caps
        ctx.fillStyle = '#059669'
        ctx.fillRect(pipe.x - 5, pipe.topHeight - 20, PIPE_WIDTH + 10, 20)
        ctx.fillRect(pipe.x - 5, pipe.topHeight + PIPE_GAP, PIPE_WIDTH + 10, 20)
        ctx.fillStyle = '#10b981'
      })

      // Draw bird (Phoenix)
      if (phoenixImg.current && phoenixImg.current.complete) {
        ctx.save()
        ctx.translate(100 + BIRD_SIZE / 2, state.birdY + BIRD_SIZE / 2)
        ctx.rotate((state.birdVelocity * Math.PI) / 180)
        ctx.drawImage(phoenixImg.current, -BIRD_SIZE / 2, -BIRD_SIZE / 2, BIRD_SIZE, BIRD_SIZE)
        ctx.restore()
      } else {
        // Fallback bird
        ctx.fillStyle = '#f59e0b'
        ctx.beginPath()
        ctx.arc(100 + BIRD_SIZE / 2, state.birdY + BIRD_SIZE / 2, BIRD_SIZE / 2, 0, Math.PI * 2)
        ctx.fill()
      }

      // Draw score
      ctx.fillStyle = '#fff'
      ctx.font = 'bold 30px sans-serif'
      ctx.textAlign = 'center'
      ctx.strokeStyle = '#000'
      ctx.lineWidth = 3
      ctx.strokeText(score.toString(), CANVAS_WIDTH / 2, 50)
      ctx.fillText(score.toString(), CANVAS_WIDTH / 2, 50)
    }

    const interval = setInterval(gameLoop, 1000 / 60)
    return () => clearInterval(interval)
  }, [gameOver, started, score, onScoreUpdate])

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-sky-900 via-sky-800 to-sky-900">
      <div className="bg-black/40 backdrop-blur-sm rounded-xl p-8 border border-sky-700/50">
        <div className="flex items-center justify-between mb-6">
          <Button onClick={onBack} variant="outline" className="border-sky-700 text-sky-100 hover:bg-sky-900/50">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-sky-100 mb-1">🔥 Flappy Phoenix</h2>
            <p className="text-sky-300 text-sm">Score: {score}</p>
          </div>
          <Button onClick={resetGame} variant="outline" className="border-sky-700 text-sky-100 hover:bg-sky-900/50">
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
        </div>

        <div className="relative">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="border-2 border-sky-700 rounded-lg cursor-pointer"
          />

          {!started && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-lg pointer-events-none">
              <div className="text-center">
                <p className="text-3xl font-bold text-sky-100 mb-2">Click or Press SPACE</p>
                <p className="text-sky-300">to start flying!</p>
              </div>
            </div>
          )}

          {gameOver && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <p className="text-3xl font-bold text-sky-100 mb-2">Game Over!</p>
                <p className="text-xl text-sky-300 mb-4">Final Score: {score}</p>
                <Button onClick={resetGame} className="bg-sky-600 hover:bg-sky-700">
                  Play Again
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 text-center text-sky-200 text-sm">
          <p>Click, SPACE, or ↑ to flap • Avoid the pipes!</p>
          <p className="mt-1 text-sky-300/70">How high can you score? 🔥</p>
        </div>
      </div>
    </div>
  )
}

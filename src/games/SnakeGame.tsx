import { useEffect, useRef, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { explorer as explorerImage } from '@/assets/images'

interface SnakeGameProps {
  onBack: () => void
  onScoreUpdate: (score: number) => void
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'
type Position = { x: number; y: number }

const GRID_SIZE = 20
const CELL_SIZE = 20
const INITIAL_SNAKE: Position[] = [{ x: 10, y: 10 }]
const GAME_SPEED = 150

export default function SnakeGame({ onBack, onScoreUpdate }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [snake, setSnake] = useState<Position[]>(INITIAL_SNAKE)
  const [food, setFood] = useState<Position>({ x: 15, y: 15 })
  const [direction, setDirection] = useState<Direction>('RIGHT')
  const [gameOver, setGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const directionRef = useRef<Direction>('RIGHT')
  const explorerImg = useRef<HTMLImageElement | null>(null)

  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      explorerImg.current = img
    }
    img.src = explorerImage
  }, [])

  const generateFood = useCallback((): Position => {
    return {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    }
  }, [])

  const resetGame = () => {
    setSnake(INITIAL_SNAKE)
    setFood(generateFood())
    setDirection('RIGHT')
    directionRef.current = 'RIGHT'
    setGameOver(false)
    setScore(0)
    setIsPaused(false)
  }

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (gameOver) return

      const key = e.key
      const currentDir = directionRef.current

      if (key === ' ') {
        setIsPaused(p => !p)
        return
      }

      if ((key === 'ArrowUp' || key === 'w') && currentDir !== 'DOWN') {
        directionRef.current = 'UP'
        setDirection('UP')
      } else if ((key === 'ArrowDown' || key === 's') && currentDir !== 'UP') {
        directionRef.current = 'DOWN'
        setDirection('DOWN')
      } else if ((key === 'ArrowLeft' || key === 'a') && currentDir !== 'RIGHT') {
        directionRef.current = 'LEFT'
        setDirection('LEFT')
      } else if ((key === 'ArrowRight' || key === 'd') && currentDir !== 'LEFT') {
        directionRef.current = 'RIGHT'
        setDirection('RIGHT')
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [gameOver])

  useEffect(() => {
    if (gameOver || isPaused) return

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0]
        let newHead: Position

        switch (directionRef.current) {
          case 'UP':
            newHead = { x: head.x, y: head.y - 1 }
            break
          case 'DOWN':
            newHead = { x: head.x, y: head.y + 1 }
            break
          case 'LEFT':
            newHead = { x: head.x - 1, y: head.y }
            break
          case 'RIGHT':
            newHead = { x: head.x + 1, y: head.y }
            break
        }

        // Check wall collision
        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
          setGameOver(true)
          return prevSnake
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true)
          return prevSnake
        }

        const newSnake = [newHead, ...prevSnake]

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setFood(generateFood())
          setScore(s => {
            const newScore = s + 10
            onScoreUpdate(newScore)
            return newScore
          })
        } else {
          newSnake.pop()
        }

        return newSnake
      })
    }

    const interval = setInterval(moveSnake, GAME_SPEED)
    return () => clearInterval(interval)
  }, [food, gameOver, isPaused, generateFood, onScoreUpdate])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.fillStyle = '#064e3b'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw grid
    ctx.strokeStyle = '#065f46'
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath()
      ctx.moveTo(i * CELL_SIZE, 0)
      ctx.lineTo(i * CELL_SIZE, GRID_SIZE * CELL_SIZE)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i * CELL_SIZE)
      ctx.lineTo(GRID_SIZE * CELL_SIZE, i * CELL_SIZE)
      ctx.stroke()
    }

    // Draw snake with Explorer character as head
    snake.forEach((segment, index) => {
      if (index === 0 && explorerImg.current && explorerImg.current.complete) {
        // Draw Explorer character as snake head
        ctx.drawImage(
          explorerImg.current,
          segment.x * CELL_SIZE,
          segment.y * CELL_SIZE,
          CELL_SIZE,
          CELL_SIZE
        )
      } else {
        // Draw snake body
        ctx.fillStyle = '#0891b2'
        ctx.fillRect(
          segment.x * CELL_SIZE + 1,
          segment.y * CELL_SIZE + 1,
          CELL_SIZE - 2,
          CELL_SIZE - 2
        )
      }
    })

    // Draw food (fish emoji style)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(
      food.x * CELL_SIZE + 1,
      food.y * CELL_SIZE + 1,
      CELL_SIZE - 2,
      CELL_SIZE - 2
    )
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(food.x * CELL_SIZE + 4, food.y * CELL_SIZE + 8, 12, 4)
  }, [snake, food])

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-black/40 backdrop-blur-sm rounded-xl p-8 border border-cyan-700/50">
        <div className="flex items-center justify-between mb-6">
          <Button onClick={onBack} variant="outline" className="border-cyan-700 text-cyan-100 hover:bg-cyan-900/50">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-cyan-100 mb-1">🐧 Penguin Snake</h2>
            <p className="text-cyan-300 text-sm">Score: {score}</p>
          </div>
          <Button onClick={resetGame} variant="outline" className="border-cyan-700 text-cyan-100 hover:bg-cyan-900/50">
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
        </div>

        <div className="relative">
          <canvas
            ref={canvasRef}
            width={GRID_SIZE * CELL_SIZE}
            height={GRID_SIZE * CELL_SIZE}
            className="border-2 border-cyan-700 rounded-lg"
          />

          {gameOver && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <p className="text-3xl font-bold text-cyan-100 mb-2">Game Over!</p>
                <p className="text-xl text-cyan-300 mb-4">Final Score: {score}</p>
                <Button onClick={resetGame} className="bg-cyan-600 hover:bg-cyan-700">
                  Play Again
                </Button>
              </div>
            </div>
          )}

          {isPaused && !gameOver && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <p className="text-3xl font-bold text-cyan-100">Paused</p>
                <p className="text-cyan-300 mt-2">Press SPACE to resume</p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 text-center text-cyan-200 text-sm">
          <p>Use Arrow Keys or WASD to move • SPACE to pause</p>
          <p className="mt-1 text-cyan-300/70">Collect fish to grow your penguin! 🐟</p>
        </div>
      </div>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { phoenix as phoenixImage } from '@/assets/images'

interface SpaceShooterProps {
  onBack: () => void
  onScoreUpdate: (score: number) => void
}

const CANVAS_WIDTH = 600
const CANVAS_HEIGHT = 500
const PLAYER_SIZE = 30
const ENEMY_SIZE = 25
const BULLET_SIZE = 5
const PLAYER_SPEED = 6

type Enemy = { x: number; y: number; active: boolean }
type Bullet = { x: number; y: number; active: boolean }

export default function SpaceShooter({ onBack, onScoreUpdate }: SpaceShooterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [gameOver, setGameOver] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const phoenixImg = useRef<HTMLImageElement | null>(null)

  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      phoenixImg.current = img
    }
    img.src = phoenixImage
  }, [])

  const gameState = useRef({
    playerX: CANVAS_WIDTH / 2 - PLAYER_SIZE / 2,
    playerY: CANVAS_HEIGHT - 60,
    enemies: [] as Enemy[],
    bullets: [] as Bullet[],
    enemyDirection: 1,
    enemySpeed: 1,
    keys: { a: false, d: false, ArrowLeft: false, ArrowRight: false, ' ': false },
    lastShot: 0
  })

  const initEnemies = () => {
    const enemies: Enemy[] = []
    const rows = 4
    const cols = 10

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        enemies.push({
          x: col * 50 + 30,
          y: row * 40 + 50,
          active: true
        })
      }
    }
    gameState.current.enemies = enemies
    gameState.current.enemySpeed = 1
  }

  const resetGame = () => {
    setScore(0)
    setLives(3)
    setGameOver(false)
    setIsPaused(false)
    gameState.current.playerX = CANVAS_WIDTH / 2 - PLAYER_SIZE / 2
    gameState.current.bullets = []
    gameState.current.enemyDirection = 1
    initEnemies()
  }

  useEffect(() => {
    initEnemies()
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'p') {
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
      const now = Date.now()

      // Move player
      if ((state.keys.a || state.keys.ArrowLeft) && state.playerX > 0) {
        state.playerX -= PLAYER_SPEED
      }
      if ((state.keys.d || state.keys.ArrowRight) && state.playerX < CANVAS_WIDTH - PLAYER_SIZE) {
        state.playerX += PLAYER_SPEED
      }

      // Shoot bullet
      if (state.keys[' '] && now - state.lastShot > 300) {
        state.bullets.push({
          x: state.playerX + PLAYER_SIZE / 2 - BULLET_SIZE / 2,
          y: state.playerY,
          active: true
        })
        state.lastShot = now
      }

      // Move bullets
      state.bullets.forEach(bullet => {
        if (bullet.active) {
          bullet.y -= 8
          if (bullet.y < 0) bullet.active = false
        }
      })

      // Move enemies
      let hitEdge = false
      state.enemies.forEach(enemy => {
        if (!enemy.active) return
        enemy.x += state.enemyDirection * state.enemySpeed
        if (enemy.x <= 0 || enemy.x >= CANVAS_WIDTH - ENEMY_SIZE) {
          hitEdge = true
        }
      })

      if (hitEdge) {
        state.enemyDirection *= -1
        state.enemies.forEach(enemy => {
          if (enemy.active) {
            enemy.y += 20
            // Check if enemy reached player
            if (enemy.y >= state.playerY) {
              setGameOver(true)
            }
          }
        })
      }

      // Check bullet-enemy collisions
      state.bullets.forEach(bullet => {
        if (!bullet.active) return
        state.enemies.forEach(enemy => {
          if (!enemy.active) return
          if (
            bullet.x < enemy.x + ENEMY_SIZE &&
            bullet.x + BULLET_SIZE > enemy.x &&
            bullet.y < enemy.y + ENEMY_SIZE &&
            bullet.y + BULLET_SIZE > enemy.y
          ) {
            bullet.active = false
            enemy.active = false
            setScore(prev => {
              const newScore = prev + 10
              onScoreUpdate(newScore)
              return newScore
            })
          }
        })
      })

      // Check if all enemies defeated
      if (state.enemies.every(enemy => !enemy.active)) {
        state.enemySpeed += 0.5
        initEnemies()
      }

      // Random enemy shooting
      if (Math.random() < 0.01) {
        const activeEnemies = state.enemies.filter(e => e.active)
        if (activeEnemies.length > 0) {
          const randomEnemy = activeEnemies[Math.floor(Math.random() * activeEnemies.length)]
          state.bullets.push({
            x: randomEnemy.x + ENEMY_SIZE / 2,
            y: randomEnemy.y + ENEMY_SIZE,
            active: true
          })
        }
      }

      // Check enemy bullet hits player
      state.bullets.forEach(bullet => {
        if (!bullet.active) return
        if (bullet.y > state.playerY) {
          if (
            bullet.x < state.playerX + PLAYER_SIZE &&
            bullet.x + BULLET_SIZE > state.playerX &&
            bullet.y < state.playerY + PLAYER_SIZE &&
            bullet.y + BULLET_SIZE > state.playerY
          ) {
            bullet.active = false
            setLives(prev => {
              const newLives = prev - 1
              if (newLives <= 0) {
                setGameOver(true)
              }
              return newLives
            })
          }
        }
      })

      // Draw
      ctx.fillStyle = '#064e3b'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      // Draw stars background
      for (let i = 0; i < 50; i++) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
        ctx.fillRect((i * 37) % CANVAS_WIDTH, (i * 53) % CANVAS_HEIGHT, 2, 2)
      }

      // Draw player with Phoenix character
      if (phoenixImg.current && phoenixImg.current.complete) {
        ctx.drawImage(
          phoenixImg.current,
          state.playerX,
          state.playerY,
          PLAYER_SIZE,
          PLAYER_SIZE
        )
      } else {
        // Fallback: Draw rocket ship
        ctx.fillStyle = '#10b981'
        ctx.beginPath()
        ctx.moveTo(state.playerX + PLAYER_SIZE / 2, state.playerY)
        ctx.lineTo(state.playerX, state.playerY + PLAYER_SIZE)
        ctx.lineTo(state.playerX + PLAYER_SIZE, state.playerY + PLAYER_SIZE)
        ctx.closePath()
        ctx.fill()

        ctx.fillStyle = '#059669'
        ctx.fillRect(state.playerX + 5, state.playerY + 15, 8, 10)
        ctx.fillRect(state.playerX + 17, state.playerY + 15, 8, 10)
      }

      // Draw enemies (Abstract blocks)
      state.enemies.forEach(enemy => {
        if (enemy.active) {
          ctx.fillStyle = '#14b8a6'
          ctx.fillRect(enemy.x, enemy.y, ENEMY_SIZE, ENEMY_SIZE)
          ctx.fillStyle = '#0d9488'
          ctx.fillRect(enemy.x + 5, enemy.y + 5, ENEMY_SIZE - 10, ENEMY_SIZE - 10)
        }
      })

      // Draw bullets
      state.bullets.forEach(bullet => {
        if (bullet.active) {
          ctx.fillStyle = bullet.y < state.playerY ? '#fbbf24' : '#ef4444'
          ctx.fillRect(bullet.x, bullet.y, BULLET_SIZE, BULLET_SIZE * 2)
        }
      })
    }

    const interval = setInterval(gameLoop, 1000 / 60)
    return () => clearInterval(interval)
  }, [gameOver, isPaused, onScoreUpdate])

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-black/40 backdrop-blur-sm rounded-xl p-8 border border-emerald-700/50">
        <div className="flex items-center justify-between mb-6">
          <Button onClick={onBack} variant="outline" className="border-emerald-700 text-emerald-100 hover:bg-emerald-900/50">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-emerald-100 mb-1">🚀 Abstract Invaders</h2>
            <p className="text-emerald-300 text-sm">
              Score: {score} | Lives: {lives}
            </p>
          </div>
          <Button onClick={resetGame} variant="outline" className="border-emerald-700 text-emerald-100 hover:bg-emerald-900/50">
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
        </div>

        <div className="relative">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="border-2 border-emerald-700 rounded-lg"
          />

          {gameOver && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <p className="text-3xl font-bold text-emerald-100 mb-2">Game Over!</p>
                <p className="text-xl text-emerald-300 mb-4">Final Score: {score}</p>
                <Button onClick={resetGame} className="bg-emerald-600 hover:bg-emerald-700">
                  Play Again
                </Button>
              </div>
            </div>
          )}

          {isPaused && !gameOver && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <p className="text-3xl font-bold text-emerald-100">Paused</p>
                <p className="text-emerald-300 mt-2">Press P to resume</p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 text-center text-emerald-200 text-sm">
          <p>Use A/D or Arrow Keys to move • SPACE to shoot • P to pause</p>
          <p className="mt-1 text-emerald-300/70">Defend the Abstract network from invaders! 👾</p>
        </div>
      </div>
    </div>
  )
}

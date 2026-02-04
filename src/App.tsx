import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Gamepad2, Trophy, Wallet } from 'lucide-react'
import SnakeGame from '@/games/SnakeGame'
import PongGame from '@/games/PongGame'
import BlockBreaker from '@/games/BlockBreaker'
import SpaceShooter from '@/games/SpaceShooter'
import PinballGame from '@/games/PinballGame'
import FlappyGame from '@/games/FlappyGame'
import ThisIsTheEnd from '@/games/ThisIsTheEnd'
import { mrDudeBanner, explorer, rogue, golem, phoenix, wizard, builder } from '@/assets/images'

type GameType = 'menu' | 'snake' | 'pong' | 'breaker' | 'shooter' | 'pinball' | 'flappy' | 'tite'

function App() {
  const [currentGame, setCurrentGame] = useState<GameType>('menu')
  const [walletConnected, setWalletConnected] = useState(false)
  const [highScores, setHighScores] = useState({
    snake: 0,
    pong: 0,
    breaker: 0,
    shooter: 0,
    pinball: 0,
    flappy: 0
  })
  const [walletAddress, setWalletAddress] = useState<string | null>(null)

  const connectWallet = async () => {
    try {
      // Check if MetaMask/wallet is installed
      if (typeof window.ethereum !== 'undefined') {
        // Request account access
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts'
        })

        // Get the connected wallet address
        const address = accounts[0]
        setWalletAddress(address)
        setWalletConnected(true)

        // Listen for account changes
        window.ethereum.on('accountsChanged', (newAccounts: string[]) => {
          if (newAccounts.length > 0) {
            setWalletAddress(newAccounts[0])
          } else {
            setWalletAddress(null)
            setWalletConnected(false)
          }
        })
      } else {
        alert('Please install MetaMask or another Web3 wallet to connect!')
      }
    } catch (error) {
      console.error('Error connecting wallet:', error)
      alert('Failed to connect wallet. Please try again.')
    }
  }

  const updateHighScore = (game: keyof typeof highScores, score: number) => {
    if (score > highScores[game]) {
      setHighScores(prev => ({ ...prev, [game]: score }))
    }
  }

  if (currentGame !== 'menu') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950">
        {currentGame === 'snake' && (
          <SnakeGame
            onBack={() => setCurrentGame('menu')}
            onScoreUpdate={(score) => updateHighScore('snake', score)}
          />
        )}
        {currentGame === 'pong' && (
          <PongGame
            onBack={() => setCurrentGame('menu')}
            onScoreUpdate={(score) => updateHighScore('pong', score)}
          />
        )}
        {currentGame === 'breaker' && (
          <BlockBreaker
            onBack={() => setCurrentGame('menu')}
            onScoreUpdate={(score) => updateHighScore('breaker', score)}
          />
        )}
        {currentGame === 'shooter' && (
          <SpaceShooter
            onBack={() => setCurrentGame('menu')}
            onScoreUpdate={(score) => updateHighScore('shooter', score)}
          />
        )}
        {currentGame === 'pinball' && (
          <PinballGame
            onBack={() => setCurrentGame('menu')}
            onScoreUpdate={(score) => updateHighScore('pinball', score)}
          />
        )}
        {currentGame === 'flappy' && (
          <FlappyGame
            onBack={() => setCurrentGame('menu')}
            onScoreUpdate={(score) => updateHighScore('flappy', score)}
          />
        )}
        {currentGame === 'tite' && (
          <ThisIsTheEnd onBack={() => setCurrentGame('menu')} />
        )}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 text-white relative overflow-hidden">
      {/* Decorative character images - floating around the screen */}
      <div className="absolute top-20 left-10 opacity-10 w-32 h-32 pointer-events-none">
        <img src={explorer} alt="" className="w-full h-full object-contain animate-pulse" style={{animationDuration: '4s'}} />
      </div>
      <div className="absolute top-40 right-20 opacity-10 w-28 h-28 pointer-events-none">
        <img src={phoenix} alt="" className="w-full h-full object-contain animate-pulse" style={{animationDuration: '5s'}} />
      </div>
      <div className="absolute bottom-40 left-20 opacity-10 w-24 h-24 pointer-events-none">
        <img src={rogue} alt="" className="w-full h-full object-contain animate-pulse" style={{animationDuration: '6s'}} />
      </div>
      <div className="absolute bottom-20 right-32 opacity-10 w-32 h-32 pointer-events-none">
        <img src={golem} alt="" className="w-full h-full object-contain animate-pulse" style={{animationDuration: '5.5s'}} />
      </div>
      <div className="absolute top-1/2 right-10 opacity-10 w-28 h-28 pointer-events-none">
        <img src={wizard} alt="" className="w-full h-full object-contain animate-pulse" style={{animationDuration: '4.5s'}} />
      </div>
      <div className="absolute top-1/3 left-16 opacity-10 w-26 h-26 pointer-events-none">
        <img src={builder} alt="" className="w-full h-full object-contain animate-pulse" style={{animationDuration: '5.2s'}} />
      </div>

      {/* Header */}
      <div className="border-b border-emerald-700/50 bg-black/20 backdrop-blur-sm relative z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={mrDudeBanner} alt="Mr.Dude" className="h-12 object-contain" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Abstract Arcade</h1>
              <p className="text-xs text-emerald-300">Powered by Abstract L2</p>
            </div>
          </div>
          <Button
            onClick={connectWallet}
            className={walletConnected
              ? "bg-emerald-600 hover:bg-emerald-700"
              : "bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700"
            }
          >
            <Wallet className="w-4 h-4 mr-2" />
            {walletConnected && walletAddress
              ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
              : 'Connect Wallet'
            }
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold mb-4 bg-gradient-to-r from-emerald-300 via-green-400 to-teal-300 bg-clip-text text-transparent">
            Welcome to the Arcade
          </h2>
          <p className="text-xl text-emerald-200 mb-2">
            Classic games reimagined for the Abstract community
          </p>
          <p className="text-sm text-emerald-400/80">
            Featuring BearishAF and Pudgy Penguins themes 🐻 🐧
          </p>
        </div>

        {/* High Scores */}
        <div className="mb-12 bg-black/30 rounded-xl p-6 border border-emerald-700/30">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-yellow-400" />
            <h3 className="text-lg font-semibold text-emerald-100">Your High Scores</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-emerald-900/30 rounded-lg p-3 text-center">
              <p className="text-emerald-300 text-sm mb-1">Penguin Snake</p>
              <p className="text-2xl font-bold text-white">{highScores.snake}</p>
            </div>
            <div className="bg-emerald-900/30 rounded-lg p-3 text-center">
              <p className="text-emerald-300 text-sm mb-1">Bear Pong</p>
              <p className="text-2xl font-bold text-white">{highScores.pong}</p>
            </div>
            <div className="bg-emerald-900/30 rounded-lg p-3 text-center">
              <p className="text-emerald-300 text-sm mb-1">Ice Breaker</p>
              <p className="text-2xl font-bold text-white">{highScores.breaker}</p>
            </div>
            <div className="bg-emerald-900/30 rounded-lg p-3 text-center">
              <p className="text-emerald-300 text-sm mb-1">Abstract Invaders</p>
              <p className="text-2xl font-bold text-white">{highScores.shooter}</p>
            </div>
            <div className="bg-emerald-900/30 rounded-lg p-3 text-center">
              <p className="text-emerald-300 text-sm mb-1">Pinball</p>
              <p className="text-2xl font-bold text-white">{highScores.pinball}</p>
            </div>
            <div className="bg-emerald-900/30 rounded-lg p-3 text-center">
              <p className="text-emerald-300 text-sm mb-1">Flappy Phoenix</p>
              <p className="text-2xl font-bold text-white">{highScores.flappy}</p>
            </div>
          </div>
        </div>

        {/* Game Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Snake Game */}
          <Card className="bg-gradient-to-br from-blue-950/50 to-cyan-950/50 border-2 border-cyan-700/40 hover:border-cyan-500/60 transition-all hover:scale-105 cursor-pointer group">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-cyan-100 mb-2">🐧 Penguin Snake</h3>
                  <p className="text-cyan-300/80 text-sm">Guide the Pudgy Penguin to collect fish!</p>
                </div>
                <div className="text-4xl">🐧</div>
              </div>
              <div className="space-y-2 mb-4 text-sm text-cyan-200/70">
                <p>• Classic snake gameplay</p>
                <p>• Collect fish to grow longer</p>
                <p>• Don't hit the walls or yourself!</p>
              </div>
              <Button
                onClick={() => setCurrentGame('snake')}
                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500"
              >
                Play Now
              </Button>
            </CardContent>
          </Card>

          {/* Pong Game */}
          <Card className="bg-gradient-to-br from-orange-950/50 to-amber-950/50 border-2 border-orange-700/40 hover:border-orange-500/60 transition-all hover:scale-105 cursor-pointer group">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-orange-100 mb-2">🐻 Bear Pong</h3>
                  <p className="text-orange-300/80 text-sm">BearishAF takes on the classic!</p>
                </div>
                <div className="text-4xl">🐻</div>
              </div>
              <div className="space-y-2 mb-4 text-sm text-orange-200/70">
                <p>• Classic pong action</p>
                <p>• Play against AI opponent</p>
                <p>• First to 10 points wins!</p>
              </div>
              <Button
                onClick={() => setCurrentGame('pong')}
                className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500"
              >
                Play Now
              </Button>
            </CardContent>
          </Card>

          {/* Block Breaker */}
          <Card className="bg-gradient-to-br from-purple-950/50 to-pink-950/50 border-2 border-purple-700/40 hover:border-purple-500/60 transition-all hover:scale-105 cursor-pointer group">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-purple-100 mb-2">🧊 Ice Breaker</h3>
                  <p className="text-purple-300/80 text-sm">Break through the blockchain!</p>
                </div>
                <div className="text-4xl">🧊</div>
              </div>
              <div className="space-y-2 mb-4 text-sm text-purple-200/70">
                <p>• Breakout-style puzzle action</p>
                <p>• Destroy all the blocks</p>
                <p>• Multiple levels to conquer</p>
              </div>
              <Button
                onClick={() => setCurrentGame('breaker')}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500"
              >
                Play Now
              </Button>
            </CardContent>
          </Card>

          {/* Space Shooter */}
          <Card className="bg-gradient-to-br from-emerald-950/50 to-teal-950/50 border-2 border-emerald-700/40 hover:border-emerald-500/60 transition-all hover:scale-105 cursor-pointer group">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-emerald-100 mb-2">🚀 Abstract Invaders</h3>
                  <p className="text-emerald-300/80 text-sm">Defend the Abstract network!</p>
                </div>
                <div className="text-4xl">🚀</div>
              </div>
              <div className="space-y-2 mb-4 text-sm text-emerald-200/70">
                <p>• Space Invaders style shooter</p>
                <p>• Shoot down the invading blocks</p>
                <p>• Survive as long as you can!</p>
              </div>
              <Button
                onClick={() => setCurrentGame('shooter')}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500"
              >
                Play Now
              </Button>
            </CardContent>
          </Card>

          {/* Pinball Game */}
          <Card className="bg-gradient-to-br from-amber-950/50 to-yellow-950/50 border-2 border-amber-700/40 hover:border-amber-500/60 transition-all hover:scale-105 cursor-pointer group">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-amber-100 mb-2">🎯 Pinball</h3>
                  <p className="text-amber-300/80 text-sm">Classic pinball action!</p>
                </div>
                <div className="text-4xl">🎯</div>
              </div>
              <div className="space-y-2 mb-4 text-sm text-amber-200/70">
                <p>• Hit bumpers for big points</p>
                <p>• Use flippers to keep ball alive</p>
                <p>• 3 balls to get high score!</p>
              </div>
              <Button
                onClick={() => setCurrentGame('pinball')}
                className="w-full bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500"
              >
                Play Now
              </Button>
            </CardContent>
          </Card>

          {/* Flappy Bird Game */}
          <Card className="bg-gradient-to-br from-sky-950/50 to-blue-950/50 border-2 border-sky-700/40 hover:border-sky-500/60 transition-all hover:scale-105 cursor-pointer group">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-sky-100 mb-2">🔥 Flappy Phoenix</h3>
                  <p className="text-sky-300/80 text-sm">Fly through the pipes!</p>
                </div>
                <div className="text-4xl">🔥</div>
              </div>
              <div className="space-y-2 mb-4 text-sm text-sky-200/70">
                <p>• Click or tap to flap wings</p>
                <p>• Avoid the green pipes</p>
                <p>• How far can you fly?</p>
              </div>
              <Button
                onClick={() => setCurrentGame('flappy')}
                className="w-full bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500"
              >
                Play Now
              </Button>
            </CardContent>
          </Card>
          {/* THIS IS THE END */}
          <Card className="bg-gradient-to-br from-red-950/70 to-orange-950/70 border-2 border-red-700/50 hover:border-orange-500/70 transition-all hover:scale-105 cursor-pointer group md:col-span-2">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-orange-200 mb-1">
                    🔥 THIS IS THE END<span className="text-xs text-red-500 ml-1">of web3</span>
                  </h3>
                  <p className="text-orange-300/80 text-sm">Vote to REKT the worst Web3 projects</p>
                </div>
                <div className="text-4xl">💀</div>
              </div>
              <div className="space-y-2 mb-4 text-sm text-orange-200/70">
                <p>• 16 infamous projects battle it out</p>
                <p>• Bracket-style elimination tournament</p>
                <p>• Vote for who deserves to get REKT</p>
                <p>• Last one standing wins… or loses?</p>
              </div>
              <Button
                onClick={() => setCurrentGame('tite')}
                className="w-full bg-gradient-to-r from-red-700 to-orange-600 hover:from-red-600 hover:to-orange-500"
              >
                Enter the Arena
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Sponsor Ad Slot */}
        <div className="mt-12 bg-gradient-to-r from-purple-900/40 to-pink-900/40 rounded-xl p-8 border-2 border-purple-600/40 text-center">
          <p className="text-xs text-purple-300 mb-2">SPONSORED</p>
          <p className="text-lg text-purple-100 mb-1">
            Want to advertise here?
          </p>
          <p className="text-purple-300/80 text-sm mb-3">
            Reach the Abstract community with your project
          </p>
          <a
            href="mailto:mrdudesblog@gmail.com?subject=Abstract%20Arcade%20Sponsorship"
            className="inline-block px-6 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-white font-medium transition-colors"
          >
            Contact for Sponsorship
          </a>
        </div>

        {/* Community Callout */}
        <div className="mt-12 bg-gradient-to-r from-emerald-900/40 to-green-900/40 rounded-xl p-8 border border-emerald-600/30 text-center">
          <p className="text-lg text-emerald-100 mb-2">
            Built for the Abstract community
          </p>
          <p className="text-emerald-300/80">
            Show some love to <span className="font-semibold text-orange-300">@BearishAF</span> and{' '}
            <span className="font-semibold text-cyan-300">Pudgy Penguins</span> 🎮
          </p>
        </div>
      </div>
    </div>
  )
}

export default App

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ArrowLeft, Flame, Trophy, Clock, Users } from 'lucide-react'

interface Project {
  id: number
  name: string
  emoji: string
  desc: string
  votes: number
}

interface Matchup {
  id: number
  project1: Project
  project2: Project
}

const INITIAL_PROJECTS: Project[] = [
  { id: 0, name: 'Luna/Terra', emoji: '🌙', desc: 'The $40B implosion', votes: 0 },
  { id: 1, name: 'FTX', emoji: '💸', desc: "Where's the money, Sam?", votes: 0 },
  { id: 2, name: 'Three Arrows', emoji: '🎯', desc: 'Overleveraged disaster', votes: 0 },
  { id: 3, name: 'Celsius', emoji: '❄️', desc: 'Not your keys...', votes: 0 },
  { id: 4, name: 'SafeMoon', emoji: '🌑', desc: 'Definitely not safe', votes: 0 },
  { id: 5, name: 'BitConnect', emoji: '🤡', desc: 'Hey hey heyyyyy', votes: 0 },
  { id: 6, name: 'OneCoin', emoji: '⛓️', desc: 'The $4B Ponzi', votes: 0 },
  { id: 7, name: 'Squid Game', emoji: '🦑', desc: 'Rug pulled fastest', votes: 0 },
  { id: 8, name: 'Worldcoin', emoji: '👁️', desc: 'Eyeball dystopia', votes: 0 },
  { id: 9, name: 'Friend.tech', emoji: '👫', desc: 'Dead in 6 months', votes: 0 },
  { id: 10, name: 'BAYC', emoji: '🐒', desc: 'Floor price: RIP', votes: 0 },
  { id: 11, name: 'StepN', emoji: '👟', desc: 'Walk to earn losses', votes: 0 },
  { id: 12, name: 'Helium', emoji: '📡', desc: 'Overpromised', votes: 0 },
  { id: 13, name: 'Axie', emoji: '🦎', desc: 'Play to earn nothing', votes: 0 },
  { id: 14, name: 'ICP', emoji: '💻', desc: 'The $90 → $5 ride', votes: 0 },
  { id: 15, name: 'EOS', emoji: '💰', desc: '$4B raised... where?', votes: 0 },
]

function createMatchups(projects: Project[]): Matchup[] {
  const matchups: Matchup[] = []
  for (let i = 0; i < projects.length; i += 2) {
    matchups.push({
      id: i / 2,
      project1: projects[i],
      project2: projects[i + 1],
    })
  }
  return matchups
}

type ViewMode = 'bracket' | 'matchup'

export default function ThisIsTheEnd({ onBack }: { onBack: () => void }) {
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('tite-projects')
    return saved ? JSON.parse(saved) : INITIAL_PROJECTS
  })
  const [round, setRound] = useState<number>(() => {
    const saved = localStorage.getItem('tite-round')
    return saved ? parseInt(saved) : 1
  })
  const [eliminated, setEliminated] = useState<number[]>(() => {
    const saved = localStorage.getItem('tite-eliminated')
    return saved ? JSON.parse(saved) : []
  })
  const [view, setView] = useState<ViewMode>('matchup')
  const [toast, setToast] = useState<string | null>(null)
  const [animatingId, setAnimatingId] = useState<number | null>(null)

  // Persist state
  useEffect(() => {
    localStorage.setItem('tite-projects', JSON.stringify(projects))
  }, [projects])
  useEffect(() => {
    localStorage.setItem('tite-round', String(round))
  }, [round])
  useEffect(() => {
    localStorage.setItem('tite-eliminated', JSON.stringify(eliminated))
  }, [eliminated])

  // Toast auto-dismiss
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 2500)
      return () => clearTimeout(t)
    }
  }, [toast])

  const activePlayers = projects.filter(p => !eliminated.includes(p.id))
  const matchups = createMatchups(activePlayers)
  const totalVotes = projects.reduce((s, p) => s + p.votes, 0)

  const castVote = useCallback((_matchupId: number, projectId: number) => {
    setAnimatingId(projectId)
    setTimeout(() => setAnimatingId(null), 300)

    setProjects(prev =>
      prev.map(p => (p.id === projectId ? { ...p, votes: p.votes + 1 } : p))
    )
    setToast(`+1 vote for ${projects.find(p => p.id === projectId)?.name}`)
  }, [projects])

  const endRound = useCallback(() => {
    // For each matchup the project with fewer votes is eliminated
    const losers: number[] = []
    matchups.forEach(m => {
      if (m.project1.votes === m.project2.votes) {
        // tie: eliminate the one with lower id (arbitrary)
        losers.push(m.project2.id)
      } else {
        losers.push(m.project1.votes < m.project2.votes ? m.project1.id : m.project2.id)
      }
    })
    setEliminated(prev => [...prev, ...losers])
    setRound(prev => prev + 1)
    setToast(`Round ${round} complete! ${losers.length} project(s) eliminated.`)
  }, [matchups, round])

  const resetGame = useCallback(() => {
    setProjects(INITIAL_PROJECTS)
    setEliminated([])
    setRound(1)
    setToast('Tournament reset!')
  }, [])

  // Champion screen
  if (activePlayers.length === 1) {
    const champ = activePlayers[0]
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-950 via-orange-950 to-red-950 text-white flex flex-col items-center justify-center p-6">
        <button onClick={onBack} className="absolute top-4 left-4 text-red-300 hover:text-white flex items-center gap-1 text-sm">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="text-center animate-bounce">
          <p className="text-6xl mb-4">{champ.emoji}</p>
          <h1 className="text-4xl font-bold text-orange-300 mb-2">THIS IS THE END</h1>
          <p className="text-xl text-red-200 mb-1">The last one standing…</p>
          <h2 className="text-3xl font-bold text-white mt-4">{champ.name}</h2>
          <p className="text-red-300 mt-1">{champ.desc}</p>
          <p className="text-orange-400 mt-2 text-lg">{champ.votes} total votes</p>
        </div>
        <Button onClick={resetGame} className="mt-10 bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 text-lg">
          Play Again
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-950 via-gray-950 to-orange-950 text-white">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-orange-600 text-white px-5 py-2 rounded-full shadow-lg text-sm animate-pulse">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="border-b border-red-800/40 bg-black/30 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <button onClick={onBack} className="text-red-300 hover:text-white flex items-center gap-1 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <div className="text-center">
            <h1 className="text-xl font-bold text-orange-300 tracking-tight">
              THIS IS THE END<span className="text-xs text-red-500 ml-1">of web3</span>
            </h1>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setView('matchup')}
              className={`text-xs px-3 py-1 rounded-full ${view === 'matchup' ? 'bg-orange-600' : 'bg-gray-800 text-gray-300'}`}
            >Matchups</button>
            <button
              onClick={() => setView('bracket')}
              className={`text-xs px-3 py-1 rounded-full ${view === 'bracket' ? 'bg-orange-600' : 'bg-gray-800 text-gray-300'}`}
            >Bracket</button>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="max-w-4xl mx-auto px-4 py-4 grid grid-cols-4 gap-2">
        {[
          { icon: <Flame className="w-4 h-4 text-orange-400" />, label: 'Round', value: `${round} / 4` },
          { icon: <Users className="w-4 h-4 text-red-400" />, label: 'Alive', value: activePlayers.length },
          { icon: <Trophy className="w-4 h-4 text-yellow-400" />, label: 'Total Votes', value: totalVotes },
          { icon: <Clock className="w-4 h-4 text-gray-400" />, label: 'Matchups', value: matchups.length },
        ].map(s => (
          <div key={s.label} className="bg-black/30 rounded-lg p-2 text-center border border-red-900/30">
            <div className="flex justify-center mb-1">{s.icon}</div>
            <div className="text-lg font-bold text-white">{s.value}</div>
            <div className="text-xs text-gray-400">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 pb-8">
        {view === 'matchup' ? (
          <>
            <div className="space-y-4">
              {matchups.map(m => {
                const total = m.project1.votes + m.project2.votes
                const p1pct = total ? Math.round((m.project1.votes / total) * 100) : 50
                const p2pct = total ? Math.round((m.project2.votes / total) * 100) : 50
                return (
                  <Card key={m.id} className="bg-black/40 border-red-900/40">
                    <CardContent className="p-4">
                      <p className="text-xs text-gray-500 text-center mb-3 uppercase tracking-widest">
                        Matchup #{m.id + 1}
                      </p>
                      <div className="flex items-center gap-3">
                        {/* Project 1 */}
                        <button
                          onClick={() => castVote(m.id, m.project1.id)}
                          className={`flex-1 rounded-xl p-3 text-center border transition-all duration-150 ${animatingId === m.project1.id ? 'scale-95' : ''} ${p1pct > p2pct ? 'border-orange-500 bg-orange-950/40' : 'border-gray-700 bg-gray-900/40'} hover:border-orange-400 hover:bg-orange-950/60`}
                        >
                          <p className="text-3xl mb-1">{m.project1.emoji}</p>
                          <p className="font-bold text-sm text-white">{m.project1.name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{m.project1.desc}</p>
                          <p className="text-orange-300 font-bold mt-2">{m.project1.votes} <span className="text-gray-500 font-normal">votes</span></p>
                        </button>

                        {/* VS */}
                        <div className="text-orange-500 font-bold text-lg">VS</div>

                        {/* Project 2 */}
                        <button
                          onClick={() => castVote(m.id, m.project2.id)}
                          className={`flex-1 rounded-xl p-3 text-center border transition-all duration-150 ${animatingId === m.project2.id ? 'scale-95' : ''} ${p2pct > p1pct ? 'border-orange-500 bg-orange-950/40' : 'border-gray-700 bg-gray-900/40'} hover:border-orange-400 hover:bg-orange-950/60`}
                        >
                          <p className="text-3xl mb-1">{m.project2.emoji}</p>
                          <p className="font-bold text-sm text-white">{m.project2.name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{m.project2.desc}</p>
                          <p className="text-orange-300 font-bold mt-2">{m.project2.votes} <span className="text-gray-500 font-normal">votes</span></p>
                        </button>
                      </div>

                      {/* Vote bar */}
                      <div className="mt-3 h-2 rounded-full bg-gray-800 overflow-hidden flex">
                        <div className="bg-orange-500 transition-all duration-500" style={{ width: `${p1pct}%` }} />
                        <div className="bg-red-600 transition-all duration-500" style={{ width: `${p2pct}%` }} />
                      </div>
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>{p1pct}%</span>
                        <span>{p2pct}%</span>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* End Round button */}
            <div className="mt-8 text-center">
              <Button
                onClick={endRound}
                className="bg-red-700 hover:bg-red-600 text-white px-8 py-3 text-base"
              >
                🔥 End Round {round} — Eliminate Losers
              </Button>
              <p className="text-xs text-gray-500 mt-2">
                The project with fewer votes in each matchup gets eliminated
              </p>
            </div>
          </>
        ) : (
          /* Bracket View */
          <div>
            <h3 className="text-center text-sm text-gray-400 mb-4 uppercase tracking-widest">Tournament Bracket</h3>
            <div className="space-y-2">
              {INITIAL_PROJECTS.map(p => {
                const isElim = eliminated.includes(p.id)
                const current = projects.find(c => c.id === p.id)
                return (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between px-4 py-2 rounded-lg border ${isElim ? 'border-gray-800 bg-gray-900/30 opacity-40' : 'border-red-900/40 bg-black/40'}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{p.emoji}</span>
                      <div>
                        <p className={`font-semibold text-sm ${isElim ? 'line-through text-gray-500' : 'text-white'}`}>{p.name}</p>
                        <p className="text-xs text-gray-500">{p.desc}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-orange-300 font-bold text-sm">{current?.votes ?? 0} votes</span>
                      {isElim && <span className="text-xs bg-red-900/60 text-red-300 px-2 py-0.5 rounded-full">REKT</span>}
                      {!isElim && <span className="text-xs bg-green-900/60 text-green-300 px-2 py-0.5 rounded-full">ALIVE</span>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Reset */}
        <div className="mt-10 text-center">
          <button onClick={resetGame} className="text-xs text-gray-600 hover:text-gray-400 underline">Reset tournament</button>
        </div>
      </div>
    </div>
  )
}

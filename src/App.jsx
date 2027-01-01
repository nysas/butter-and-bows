import { Glitter } from './components/Effects'
import GreetingScene from './components/GreetingScene'
import PetCompanion from './components/PetCompanion'
import HabitCards, { HABITS, isDone } from './components/HabitCards'
import GoodThing from './components/GoodThing'
import BubbleGrid from './components/BubbleGrid'
import { dayKey, useStored } from './store'

export default function App() {
  const [history, setHistory] = useStored('habits', {})
  const record = history[dayKey()] || {}
  const progress = HABITS.filter((h) => isDone(h, record)).length / HABITS.length

  return (
    <div className="app">
      <div className="blobs" aria-hidden="true"><i /><i /><i /><i /></div>
      <Glitter />
      <header className="brand">
        <img src="/bow.svg" alt="" className="brand-bow" />
        <span className="brand-name">Butter <span className="amp">&amp;</span> Bows</span>
        <span className="leopard-ribbon" aria-hidden="true" />
      </header>
      <main className="home-grid">
        <GreetingScene />
        <PetCompanion progress={progress} water={record.water || 0} />
        <HabitCards history={history} setHistory={setHistory} />
        <GoodThing />
        <BubbleGrid />
      </main>
    </div>
  )
}

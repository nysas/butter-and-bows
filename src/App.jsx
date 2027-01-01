import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Fireworks, Glitter } from './components/Effects'
import Hud from './components/Hud'
import StartScreen from './components/StartScreen'
import HabitCards, { HABITS, isDone } from './components/HabitCards'
import GoodThing from './components/GoodThing'
import { LevelSelect, PetsCorner, Stats } from './components/HomeWindows'
import WorkPage from './components/Work'
import FocusBadge from './components/FocusBadge'
import WaterPage from './components/WaterPage'
import BirthdaysPage from './components/BirthdaysPage'
import BirthdayBanner from './components/BirthdayBanner'
import SkincarePage from './components/SkincarePage'
import ExpensesPage from './components/ExpensesPage'
import MealsPage from './components/MealsPage'
import TodoPage from './components/TodoPage'
import ExercisePage from './components/ExercisePage'
import RemindersPage from './components/RemindersPage'
import CryometerPage from './components/CryometerPage'
import PeriodPage from './components/PeriodPage'
import ClosetPage from './components/ClosetPage'
import ReadingPage from './components/ReadingPage'
import VisionPage from './components/VisionPage'
import GoodThingsPage from './components/GoodThingsPage'
import { LookContext } from './components/Pixel'
import { ReminderBanner, ReminderPopup } from './components/ReminderAlerts'
import { health, level, totalXp } from './game'
import { waterMl } from './water'
import { dueReminders, isDueNow, useReminderTicker } from './reminders'
import { periodHeadsUp } from './period'
import { effectiveLook, unlockedAt } from './unlocks'
import { PROFILE, dayKey, useStored } from './store'

function Marquee() {
  const words = Array.from({ length: 12 }, () => `${PROFILE.word.toUpperCase()} ★ TODAY ★ `).join('')
  return (
    <div className="marquee" aria-hidden="true">
      <span>{words}{words}</span>
    </div>
  )
}

function PeriodBanner({ daysUntil, onOpen }) {
  if (daysUntil == null) return null
  const when = daysUntil === 0 ? 'expected today' : daysUntil === 1 ? 'in 1 day' : `in ${daysUntil} days`
  return (
    <motion.button className="bday-banner period-banner px-border" onClick={onOpen} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
      🩸 Period {when}. Pack your kit 🎀
    </motion.button>
  )
}

export default function App() {
  const [history, setHistory] = useStored('habits', {})
  const [journal, setJournal] = useStored('goodThings', {})
  const [celebrated, setCelebrated] = useStored('celebratedLevel', 0)
  const [quests, setQuests] = useStored('quests', [])
  const [sessions, setSessions] = useStored('sessions', [])
  const [birthdays, setBirthdays] = useStored('birthdays', [])
  const [expenses, setExpenses] = useStored('expenses', [])
  const [todos, setTodos] = useStored('todos', [])
  const [reminders, setReminders] = useStored('reminders', [])
  const [periods, setPeriods] = useStored('periods', [])
  const [closet, setCloset] = useStored('closet', {})
  const [books, setBooks] = useStored('books', [])
  const [vision, setVision] = useStored('vision', { dreams: [], stickers: [], quotes: [] })
  const [now, setNow] = useState(() => new Date())
  const [levelUp, setLevelUp] = useState(null)
  const [page, setPage] = useState(() => window.location.hash.slice(1) || 'home')

  useEffect(() => {
    const onHash = () => setPage(window.location.hash.slice(1) || 'home')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  function go(id) {
    if (!['home', 'work', 'water', 'birthdays', 'skincare', 'expenses', 'meals', 'todo', 'exercise', 'reminders', 'cryometer', 'period', 'closet', 'reading', 'vision', 'journal'].includes(id)) return false
    window.location.hash = id === 'home' ? '' : id
    window.scrollTo(0, 0)
    return true
  }

  useReminderTicker(reminders, setReminders, setNow)
  const ringing = dueReminders(reminders, now)
  const pendingToday = reminders.filter((r) => isDueNow(r, now))

  const record = history[dayKey()] || {}
  const progress = HABITS.filter((h) => isDone(h, record)).length / HABITS.length
  const lv = level(history, journal, quests, sessions, birthdays, expenses, todos, vision)
  const look = effectiveLook(closet, lv)
  const hour = new Date().getHours()
  const sleepy = hour >= 22 || hour < 6

  useEffect(() => {
    if (lv > celebrated) setLevelUp(lv)
    if (lv !== celebrated) setCelebrated(lv)
  }, [lv, celebrated, setCelebrated])

  useEffect(() => {
    if (!levelUp) return
    const t = setTimeout(() => setLevelUp(null), 3200)
    return () => clearTimeout(t)
  }, [levelUp])

  return (
    <LookContext.Provider value={look}>
    <div className="app">
      <Glitter />
      {page === 'journal' ? (
        <GoodThingsPage onHome={() => go('home')} journal={journal} />
      ) : page === 'vision' ? (
        <VisionPage onHome={() => go('home')} vision={vision} setVision={setVision} />
      ) : page === 'reading' ? (
        <ReadingPage onHome={() => go('home')} history={history} setHistory={setHistory} books={books} setBooks={setBooks} />
      ) : page === 'closet' ? (
        <ClosetPage onHome={() => go('home')} level={lv} closet={closet} setCloset={setCloset} look={look} />
      ) : page === 'period' ? (
        <PeriodPage onHome={() => go('home')} periods={periods} setPeriods={setPeriods} />
      ) : page === 'cryometer' ? (
        <CryometerPage onHome={() => go('home')} />
      ) : page === 'reminders' ? (
        <RemindersPage onHome={() => go('home')} reminders={reminders} setReminders={setReminders} />
      ) : page === 'exercise' ? (
        <ExercisePage onHome={() => go('home')} history={history} setHistory={setHistory} />
      ) : page === 'todo' ? (
        <TodoPage onHome={() => go('home')} todos={todos} setTodos={setTodos} />
      ) : page === 'meals' ? (
        <MealsPage onHome={() => go('home')} history={history} setHistory={setHistory} />
      ) : page === 'expenses' ? (
        <ExpensesPage onHome={() => go('home')} expenses={expenses} setExpenses={setExpenses} />
      ) : page === 'skincare' ? (
        <SkincarePage onHome={() => go('home')} history={history} setHistory={setHistory} />
      ) : page === 'birthdays' ? (
        <BirthdaysPage onHome={() => go('home')} birthdays={birthdays} setBirthdays={setBirthdays} />
      ) : page === 'water' ? (
        <WaterPage onHome={() => go('home')} history={history} setHistory={setHistory} />
      ) : page === 'work' ? (
        <WorkPage
          onHome={() => go('home')}
          setHistory={setHistory}
          quests={quests}
          setQuests={setQuests}
          sessions={sessions}
          setSessions={setSessions}
        />
      ) : (
        <>
          <Hud level={lv} xp={totalXp(history, journal, quests, birthdays, todos, books, vision)} health={health(record)} />
          <ReminderBanner pending={pendingToday} setReminders={setReminders} onOpen={() => go('reminders')} />
          <PeriodBanner daysUntil={periodHeadsUp(periods)} onOpen={() => go('period')} />
          <BirthdayBanner birthdays={birthdays} setBirthdays={setBirthdays} onOpen={() => go('birthdays')} />
          <FocusBadge onOpen={() => go('work')} />
          <StartScreen sleepy={sleepy} sky={look.sky.id} extraKoi={look.koi} />
          <Marquee />
          <main className="home-grid">
            <HabitCards history={history} setHistory={setHistory} />
            <Stats water={waterMl(record)} birthdays={birthdays} expenses={expenses} />
            <GoodThing journal={journal} setJournal={setJournal} />
            <PetsCorner progress={progress} sleepy={sleepy} />
            <LevelSelect onOpen={go} />
          </main>
        </>
      )}

      <ReminderPopup due={ringing} setReminders={setReminders} />

      <AnimatePresence>
        {levelUp && (
          <motion.div className="level-up" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLevelUp(null)}>
            <Fireworks />
            <motion.div className="level-up-card px-border" initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}>
              <p>LEVEL UP!</p>
              <b>LV {String(levelUp).padStart(2, '0')}</b>
              <span>{levelUp === 1 ? 'day 1 of your streak. slayy 💅' : `${levelUp} days in a row. slayy 💅`}</span>
              {unlockedAt(levelUp).map((item) => (
                <span key={item.id} className="new-unlock">✨ NEW in your closet: {item.name}</span>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </LookContext.Provider>
  )
}

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Portal, Win } from './Pixel'
import { XpPop } from './Effects'
import { dayKey, shiftDay } from '../store'
import { TODO_CATS, TODO_XP, WEEKDAYS, dueNow, isDoneNow, toggleTodo, visible } from '../todos'

const PRIORITIES = ['low', 'med', 'high']
const PRIORITY_RANK = { high: 0, med: 1, low: 2 }

function endOfWeek() {
  return shiftDay(dayKey(), (7 - new Date().getDay()) % 7)
}

function dueText(todo) {
  if (todo.repeat === 'daily') return '🔁 daily'
  if (todo.repeat === 'weekly') return `🔁 ${WEEKDAYS[todo.weekday]}`
  const due = todo.due
  if (!due) return null
  const today = dayKey()
  if (due === today) return 'today'
  if (due === shiftDay(today, 1)) return 'tomorrow'
  if (due < today) return 'overdue!'
  const [y, m, d] = due.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
}

/* ---------------- form ---------------- */

function TodoForm({ initial, category, onSave, onDelete, onClose }) {
  const [name, setName] = useState(initial?.name || '')
  const [cat, setCat] = useState(initial?.category || category)
  const [repeat, setRepeat] = useState(initial?.repeat || 'none')
  const [weekday, setWeekday] = useState(initial?.weekday ?? new Date().getDay())
  const [due, setDue] = useState(initial ? initial.due : null)
  const [priority, setPriority] = useState(initial?.priority || 'med')
  const dueChips = [['Today', dayKey()], ['Tomorrow', shiftDay(dayKey(), 1)], ['This week', endOfWeek()]]
  const picked = due && !dueChips.some(([, v]) => v === due)

  return (
    <Portal>
      <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.form
          className="modal person-form px-border"
          initial={{ scale: 0.85, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.85, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          onSubmit={(e) => {
            e.preventDefault()
            if (!name.trim()) return
            onSave({ name: name.trim(), category: cat, repeat, weekday, due: repeat === 'none' ? due : null, priority })
          }}
        >
          <p className="modal-title">{initial ? 'EDIT TO-DO' : 'NEW TO-DO'} ✏️</p>
          <input className="pf-name" autoFocus={!initial} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="What needs doing?" />

          <div className="nq-row"><span className="nq-label">LIST</span>
            {TODO_CATS.map((c) => <button type="button" key={c.id} className={`px-chip ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}>{c.icon} {c.label}</button>)}
          </div>
          <div className="nq-row"><span className="nq-label">REPEAT</span>
            {[['none', 'No'], ['daily', 'Daily'], ['weekly', 'Weekly']].map(([id, label]) => (
              <button type="button" key={id} className={`px-chip ${repeat === id ? 'on' : ''}`} onClick={() => setRepeat(id)}>{label}</button>
            ))}
          </div>
          {repeat === 'weekly' && (
            <div className="nq-row"><span className="nq-label">EVERY</span>
              {WEEKDAYS.map((d, i) => <button type="button" key={d} className={`px-chip ${weekday === i ? 'on' : ''}`} onClick={() => setWeekday(i)}>{d}</button>)}
            </div>
          )}
          {repeat === 'none' && (
            <div className="nq-row"><span className="nq-label">DUE</span>
              <button type="button" className={`px-chip ${!due ? 'on' : ''}`} onClick={() => setDue(null)}>None</button>
              {dueChips.map(([label, value]) => (
                <button type="button" key={label} className={`px-chip ${due === value ? 'on' : ''}`} onClick={() => setDue(value)}>{label}</button>
              ))}
              <label className={`px-chip date-chip ${picked ? 'on' : ''}`}>
                {picked ? dueText({ repeat: 'none', due }) : '📅 pick'}
                <input type="date" value={due || dayKey()} onChange={(e) => e.target.value && setDue(e.target.value)} />
              </label>
            </div>
          )}
          <div className="nq-row"><span className="nq-label">PRIORITY</span>
            {PRIORITIES.map((p) => <button type="button" key={p} className={`px-chip pri-${p} ${priority === p ? 'on' : ''}`} onClick={() => setPriority(p)}>{p.toUpperCase()}</button>)}
          </div>

          <div className="nq-actions">
            {onDelete && <button type="button" className="link-btn danger" onClick={onDelete}>delete</button>}
            <button type="button" className="link-btn" onClick={onClose}>cancel</button>
            <button type="submit" className="px-btn" disabled={!name.trim()}>SAVE</button>
          </div>
        </motion.form>
      </motion.div>
    </Portal>
  )
}

/* ---------------- category window ---------------- */

function sortKey(t) {
  return [isDoneNow(t) ? 1 : 0, dueNow(t) || '9999-99-99', PRIORITY_RANK[t.priority]]
}

function compare(a, b) {
  const ka = sortKey(a)
  const kb = sortKey(b)
  for (let i = 0; i < ka.length; i++) {
    if (ka[i] < kb[i]) return -1
    if (ka[i] > kb[i]) return 1
  }
  return 0
}

function CategoryWindow({ cat, todos, setTodos, onAdd, onEdit }) {
  const [pop, setPop] = useState(null)
  const list = todos.filter((t) => t.category === cat.id && visible(t)).sort(compare)
  const left = list.filter((t) => !isDoneNow(t)).length

  function toggle(t) {
    if (!isDoneNow(t)) setPop({ id: t.id, n: Date.now() })
    toggleTodo(setTodos, t)
  }

  return (
    <Win
      title={`${cat.icon} ${cat.label}`}
      tone={cat.tone}
      className="todo-win"
      extra={<button className="px-btn small" onClick={onAdd} aria-label={`Add to ${cat.label}`}>+</button>}
    >
      <p className="todo-count">{list.length === 0 ? 'nothing here yet ✨' : left === 0 ? 'all done! 🎉' : `${left} to do`}</p>
      <ul className="todos">
        <AnimatePresence initial={false}>
          {list.map((t) => {
            const done = isDoneNow(t)
            const due = dueText(t)
            const overdue = t.repeat === 'none' && t.due && t.due < dayKey() && !done
            return (
              <motion.li
                key={t.id}
                layout
                className={`todo px-border ${done ? 'done' : ''}`}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 30 }}
              >
                {pop?.id === t.id && <XpPop key={pop.n} amount={TODO_XP} />}
                <button className={`px-check-btn ${done ? 'on' : ''}`} onClick={() => toggle(t)} aria-label={done ? `Undo ${t.name}` : `Finish ${t.name}`}>
                  {done ? '✓' : ''}
                </button>
                <button className="todo-main" onClick={() => onEdit(t)}>
                  <span className="todo-name">{t.name}</span>
                  <span className="quest-meta">
                    {due && <span className={overdue ? 'overdue' : ''}>{due}</span>}
                    {t.priority !== 'med' && <span className={`pri-tag pri-${t.priority}`}>{t.priority.toUpperCase()}</span>}
                  </span>
                </button>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
    </Win>
  )
}

/* ---------------- page ---------------- */

export default function TodoPage({ onHome, todos, setTodos }) {
  const [form, setForm] = useState(null) // null | { category } | todo

  function save(data) {
    if (form.id) setTodos((all) => all.map((t) => (t.id === form.id ? { ...t, ...data } : t)))
    else setTodos((all) => [...all, { ...data, id: Date.now(), done: false, doneFor: {} }])
    setForm(null)
  }

  function remove() {
    setTodos((all) => all.filter((t) => t.id !== form.id))
    setForm(null)
  }

  return (
    <div className="todo-page">
      <header className="page-top">
        <button className="px-btn ghost" onClick={onHome}>← HOME</button>
        <h1 className="page-title">TO-DO</h1>
      </header>
      <div className="todo-grid">
        {TODO_CATS.map((c) => (
          <CategoryWindow key={c.id} cat={c} todos={todos} setTodos={setTodos} onAdd={() => setForm({ category: c.id })} onEdit={setForm} />
        ))}
      </div>
      <AnimatePresence>
        {form && (
          <TodoForm
            key={form.id || `new-${form.category}`}
            initial={form.id ? form : null}
            category={form.category}
            onSave={save}
            onDelete={form.id ? remove : null}
            onClose={() => setForm(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

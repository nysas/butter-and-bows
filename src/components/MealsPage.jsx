import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Portal, Win } from './Pixel'
import { XpPop } from './Effects'
import { photoToDataUrl } from '../birthdays'
import { playJingle } from '../sound'
import { dayKey, useStored } from '../store'
import { FOOD_CHIPS, MEAL_XP, SLOTS, TABS, addMealItem, mealsFor, removeMealItem, stepTimer } from '../meals'

const DISH_EMOJIS = ['🥞', '🍳', '🥗', '🍜', '🍝', '🍛', '🍕', '🥪', '🧁', '🍰', '🍪', '🍩', '🧋', '🥤', '☕', '🍓']
const TIME_CHOICES = [10, 20, 30, 45, 60]
const SERVING_CHOICES = [1, 2, 4, 6]

function DishPic({ recipe, size = 64 }) {
  return recipe.photo
    ? <img className="dish-photo" src={recipe.photo} alt="" style={{ width: size, height: size }} />
    : <span className="dish-emoji" style={{ fontSize: size * 0.7 }}>{recipe.emoji}</span>
}

/* ---------------- recipe form ---------------- */

function RecipeForm({ initial, defaultTab, onSave, onClose }) {
  const [name, setName] = useState(initial?.name || '')
  const [tab, setTab] = useState(initial?.tab || defaultTab)
  const [emoji, setEmoji] = useState(initial?.emoji || DISH_EMOJIS[0])
  const [photo, setPhoto] = useState(initial?.photo || null)
  const [time, setTime] = useState(initial?.time ?? 20)
  const [servings, setServings] = useState(initial?.servings ?? 2)
  const [ingredients, setIngredients] = useState((initial?.ingredients || []).join('\n'))
  const [steps, setSteps] = useState((initial?.steps || []).join('\n'))
  const lines = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean)
  const canSave = name.trim() && lines(ingredients).length && lines(steps).length

  async function pickPhoto(e) {
    const file = e.target.files?.[0]
    if (file) setPhoto(await photoToDataUrl(file, 240).catch(() => null))
  }

  return (
    <Portal>
    <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.form
        className="modal person-form recipe-form px-border"
        initial={{ scale: 0.85, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault()
          if (canSave) onSave({ name: name.trim(), tab, emoji, photo, time, servings, ingredients: lines(ingredients), steps: lines(steps) })
        }}
      >
        <p className="modal-title">{initial ? 'EDIT RECIPE' : 'NEW RECIPE'} 🍳</p>

        <div className="pf-avatar">
          <span className="dish-preview"><DishPic recipe={{ emoji, photo }} size={60} /></span>
          <label className="px-chip photo-chip">📷 {photo ? 'change photo' : 'add photo'}<input type="file" accept="image/*" onChange={pickPhoto} /></label>
          {photo && <button type="button" className="link-btn" onClick={() => setPhoto(null)}>use emoji</button>}
        </div>
        {!photo && (
          <div className="emoji-grid">
            {DISH_EMOJIS.map((e) => <button type="button" key={e} className={emoji === e ? 'on' : ''} onClick={() => setEmoji(e)}>{e}</button>)}
          </div>
        )}

        <input className="pf-name" autoFocus={!initial} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Recipe name" />

        <div className="nq-row"><span className="nq-label">TAB</span>
          {TABS.map((t) => <button type="button" key={t.id} className={`px-chip ${tab === t.id ? 'on' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>)}
        </div>
        <div className="nq-row"><span className="nq-label">TIME</span>
          {TIME_CHOICES.map((m) => <button type="button" key={m} className={`px-chip ${time === m ? 'on' : ''}`} onClick={() => setTime(m)}>{m === 60 ? '60+' : m} min</button>)}
        </div>
        <div className="nq-row"><span className="nq-label">SERVES</span>
          {SERVING_CHOICES.map((n) => <button type="button" key={n} className={`px-chip ${servings === n ? 'on' : ''}`} onClick={() => setServings(n)}>{n}</button>)}
        </div>

        <span className="nq-label">INGREDIENTS <small>(one per line)</small></span>
        <textarea rows={4} value={ingredients} onChange={(e) => setIngredients(e.target.value)} placeholder={'2 cups flour\n1 cup sugar\n2 eggs'} />
        <span className="nq-label">STEPS <small>(one per line · write "18 min" to get a timer)</small></span>
        <textarea rows={4} value={steps} onChange={(e) => setSteps(e.target.value)} placeholder={'Mix butter and sugar\nAdd eggs and flour\nBake at 180° for 18 min'} />

        <div className="nq-actions">
          <button type="button" className="link-btn" onClick={onClose}>cancel</button>
          <button type="submit" className="px-btn" disabled={!canSave}>SAVE</button>
        </div>
      </motion.form>
    </motion.div>
    </Portal>
  )
}

/* ---------------- cook mode ---------------- */

function StepTimer({ minutes }) {
  const [endsAt, setEndsAt] = useState(null)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (!endsAt) return
    const t = setInterval(() => {
      const n = Date.now()
      setNow(n)
      if (n >= endsAt) {
        clearInterval(t)
        setEndsAt(null)
        playJingle()
      }
    }, 250)
    return () => clearInterval(t)
  }, [endsAt])

  if (!endsAt) return <button className="step-timer" onClick={() => { setNow(Date.now()); setEndsAt(Date.now() + minutes * 60_000) }}>⏱ {minutes} min</button>
  const left = Math.max(0, Math.ceil((endsAt - now) / 1000))
  return (
    <button className="step-timer running" onClick={() => setEndsAt(null)} title="Tap to stop">
      ⏱ {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}
    </button>
  )
}

function RecipeView({ recipe, onBack, onEdit, onDelete, onFav }) {
  const [done, setDone] = useState({})
  const doneCount = recipe.steps.filter((_, i) => done[i]).length

  return (
    <motion.div key={recipe.id} className="recipe-view" initial={{ rotateY: -70, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: 70, opacity: 0 }} transition={{ duration: 0.35 }}>
      <div className="recipe-top">
        <button className="link-btn" onClick={onBack}>◀ all recipes</button>
        <button className={`heart-btn ${recipe.fav ? 'on' : ''}`} onClick={onFav} aria-label={recipe.fav ? 'Unfavourite' : 'Favourite'}>{recipe.fav ? '❤️' : '🤍'}</button>
      </div>
      <div className="recipe-hero"><DishPic recipe={recipe} size={84} /></div>
      <h2 className="recipe-name">{recipe.name}</h2>
      <div className="recipe-meta"><span className="px-pill">⏱ {recipe.time === 60 ? '60+' : recipe.time} min</span><span className="px-pill">🍽 serves {recipe.servings}</span></div>

      <h3 className="recipe-sec">INGREDIENTS</h3>
      <ul className="ingredients">{recipe.ingredients.map((ing, i) => <li key={i}>{ing}</li>)}</ul>

      <h3 className="recipe-sec">STEPS <small>{doneCount}/{recipe.steps.length}</small></h3>
      <ol className="steps-list">
        {recipe.steps.map((step, i) => {
          const mins = stepTimer(step)
          return (
            <li key={i} className={done[i] ? 'done' : ''}>
              <button className={`px-check-btn ${done[i] ? 'on' : ''}`} onClick={() => setDone((d) => ({ ...d, [i]: !d[i] }))} aria-label={`Step ${i + 1} done`}>{done[i] ? '✓' : ''}</button>
              <span className="step-text">{step}</span>
              {mins && <StepTimer minutes={mins} />}
            </li>
          )
        })}
      </ol>
      {doneCount === recipe.steps.length && <p className="cooked">all done. bon appétit! 🍽️✨</p>}

      <div className="nq-actions">
        <button className="link-btn danger" onClick={onDelete}>delete</button>
        <button className="px-btn small" onClick={onEdit}>EDIT</button>
      </div>
    </motion.div>
  )
}

/* ---------------- cookbook ---------------- */

function Cookbook({ recipes, setRecipes }) {
  const [tab, setTab] = useState('breakfast')
  const [openId, setOpenId] = useState(null)
  const [form, setForm] = useState(null) // null | 'new' | recipe

  const open = recipes.find((r) => r.id === openId)
  const shown = tab === 'fav' ? recipes.filter((r) => r.fav) : recipes.filter((r) => r.tab === tab)
  const tabs = [...TABS, { id: 'fav', label: '❤️', tone: 'pink' }]

  function save(data) {
    if (form === 'new') {
      const id = Date.now()
      setRecipes((all) => [...all, { ...data, id, fav: false }])
      setTab(data.tab)
      setOpenId(id)
    } else {
      setRecipes((all) => all.map((r) => (r.id === form.id ? { ...r, ...data } : r)))
    }
    setForm(null)
  }

  function remove(recipe) {
    if (!window.confirm(`Delete "${recipe.name}"?`)) return
    setRecipes((all) => all.filter((r) => r.id !== recipe.id))
    setOpenId(null)
  }

  return (
    <Win title="COOKBOOK" tone="pink" className="cookbook" extra={<button className="px-btn small" onClick={() => setForm('new')}>+ RECIPE</button>}>
      <div className="book">
        <div className="book-tabs" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              className={`book-tab tone-${t.tone} ${tab === t.id ? 'on' : ''}`}
              onClick={() => { setTab(t.id); setOpenId(null) }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="book-page px-border">
          <AnimatePresence mode="wait">
            {open ? (
              <RecipeView
                key={open.id}
                recipe={open}
                onBack={() => setOpenId(null)}
                onEdit={() => setForm(open)}
                onDelete={() => remove(open)}
                onFav={() => setRecipes((all) => all.map((r) => (r.id === open.id ? { ...r, fav: !r.fav } : r)))}
              />
            ) : (
              <motion.div key={`list-${tab}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                {shown.length === 0 && (
                  <p className="empty">{tab === 'fav' ? 'Heart a recipe to see it here ❤️' : 'No recipes here yet. Tap + RECIPE to add one 🍳'}</p>
                )}
                <div className="recipe-grid">
                  {shown.map((r) => (
                    <motion.button key={r.id} className="recipe-card px-border" onClick={() => setOpenId(r.id)} whileHover={{ y: -4 }} whileTap={{ scale: 0.93 }}>
                      {r.fav && <span className="card-heart">❤️</span>}
                      <DishPic recipe={r} size={52} />
                      <b>{r.name}</b>
                      <small>⏱ {r.time === 60 ? '60+' : r.time} min</small>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <AnimatePresence>
        {form && (
          <RecipeForm
            key={form === 'new' ? 'new' : form.id}
            initial={form === 'new' ? null : form}
            defaultTab={tab === 'fav' ? 'breakfast' : tab}
            onSave={save}
            onClose={() => setForm(null)}
          />
        )}
      </AnimatePresence>
    </Win>
  )
}

/* ---------------- meal slots ---------------- */

function SlotPicker({ slot, recipes, onAdd, onClose }) {
  const [note, setNote] = useState('')
  return (
    <Portal>
    <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="modal person-form px-border" initial={{ scale: 0.85 }} animate={{ scale: 1 }} exit={{ scale: 0.85, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
        <p className="modal-title">{slot.icon} {slot.label.toUpperCase()}</p>
        <span className="nq-label">TAP WHAT YOU HAD</span>
        <div className="food-chips">
          {FOOD_CHIPS.map(([emoji, label]) => (
            <motion.button key={label} className="food-chip" whileTap={{ scale: 0.85 }} onClick={() => onAdd({ emoji, label })}>{emoji} {label}</motion.button>
          ))}
        </div>
        {recipes.length > 0 && (
          <>
            <span className="nq-label">FROM YOUR COOKBOOK</span>
            <div className="food-chips">
              {recipes.map((r) => (
                <motion.button key={r.id} className="food-chip recipe-chip" whileTap={{ scale: 0.85 }} onClick={() => onAdd({ emoji: r.emoji, label: r.name, recipeId: r.id })}>
                  {r.photo ? '📖' : r.emoji} {r.name}
                </motion.button>
              ))}
            </div>
          </>
        )}
        <form className="fav-form" onSubmit={(e) => { e.preventDefault(); if (note.trim()) { onAdd({ emoji: '📝', label: note.trim() }); setNote('') } }}>
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={40} placeholder="…or a short note" />
          <button type="submit" className="px-btn small" disabled={!note.trim()}>ADD</button>
        </form>
        <div className="nq-actions"><button className="px-btn" onClick={onClose}>DONE</button></div>
      </motion.div>
    </motion.div>
    </Portal>
  )
}

function MealSlots({ history, setHistory, recipes }) {
  const meals = mealsFor(history[dayKey()])
  const [picking, setPicking] = useState(null)
  const [pop, setPop] = useState(null)

  function add(slot, item) {
    if (!meals[slot.id]?.length) setPop({ slot: slot.id, n: Date.now() })
    addMealItem(setHistory, slot.id, item)
  }

  return (
    <Win title="TODAY'S MEALS" tone="butter" className="meal-slots" extra={<span className="px-pill">+{MEAL_XP} XP each</span>}>
      <div className="slots">
        {SLOTS.map((s) => {
          const items = meals[s.id] || []
          return (
            <div key={s.id} className={`slot px-border ${items.length ? 'filled' : ''}`}>
              {pop?.slot === s.id && <XpPop key={pop.n} amount={MEAL_XP} />}
              <span className="slot-icon">{items[0]?.emoji || s.icon}</span>
              <div className="slot-body">
                <b>{s.label}</b>
                {items.length ? (
                  <div className="slot-items">
                    {items.map((i) => (
                      <span key={i.id} className="slot-item">
                        {i.emoji} {i.label}
                        <button onClick={() => removeMealItem(setHistory, s.id, i.id)} aria-label={`Remove ${i.label}`}>✕</button>
                      </span>
                    ))}
                  </div>
                ) : <small>nothing yet</small>}
              </div>
              <button className="play-btn" onClick={() => setPicking(s)} aria-label={`Add to ${s.label}`}>+</button>
            </div>
          )
        })}
      </div>
      <AnimatePresence>
        {picking && <SlotPicker slot={picking} recipes={recipes} onAdd={(item) => add(picking, item)} onClose={() => setPicking(null)} />}
      </AnimatePresence>
    </Win>
  )
}

/* ---------------- page ---------------- */

export default function MealsPage({ onHome, history, setHistory }) {
  const [recipes, setRecipes] = useStored('recipes', [])
  return (
    <div className="meals-page">
      <header className="page-top">
        <button className="px-btn ghost" onClick={onHome}>← HOME</button>
        <h1 className="page-title">MEALS & RECIPES</h1>
      </header>
      <div className="meals-grid">
        <Cookbook recipes={recipes} setRecipes={setRecipes} />
        <MealSlots history={history} setHistory={setHistory} recipes={recipes} />
      </div>
    </div>
  )
}

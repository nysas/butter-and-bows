export const STEP_XP = 10
export const DREAM_XP = 100
export const EMPTY_VISION = { dreams: [], stickers: [], quotes: [] }

export function visionXp(vision = EMPTY_VISION) {
  return (vision.dreams || []).reduce(
    (sum, d) => sum + d.steps.filter((s) => s.done).length * STEP_XP + (d.achieved ? DREAM_XP : 0),
    0,
  )
}

export function visionDays(vision = EMPTY_VISION) {
  return (vision.dreams || []).flatMap((d) => [
    ...d.steps.filter((s) => s.done && s.doneOn).map((s) => s.doneOn),
    ...(d.achieved && d.achievedOn ? [d.achievedOn] : []),
  ])
}

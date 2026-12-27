// What each plan allows. Used by the pages (what to show and lock) and by the chat server (what to allow).
// The daily limits are also written in supabase/upgrade.sql (function consume_usage): keep them the same.
export const ALL_MODES = ['standard', 'short', 'translate', 'creative', 'code', 'deep']
export const FREE_TOOLS = ['writer', 'translator', 'summarizer', 'email', 'ideas', 'tutor']

export const PLAN_LIMITS = {
  free: {
    messagesPerDay: 30,
    imagesPerDay: 3,
    imagesPerMessage: 1,
    fileKB: 100,
    modes: ['standard', 'short', 'translate'],
    tools: FREE_TOOLS,
    maxTokens: 4096,
  },
  pro: {
    messagesPerDay: null, // unlimited
    imagesPerDay: 30,
    imagesPerMessage: 3,
    fileKB: 500,
    modes: ALL_MODES,
    tools: null, // all
    maxTokens: 8192,
  },
  team: {
    messagesPerDay: null,
    imagesPerDay: 150,
    imagesPerMessage: 3,
    fileKB: 2048,
    modes: ALL_MODES,
    tools: null,
    maxTokens: 16384,
  },
}

/** The plan that is in force now: a paid plan whose time ran out counts as free. */
export function effectivePlan(plan, planUntil) {
  if (plan !== 'pro' && plan !== 'team') return 'free'
  const until = typeof planUntil === 'number' ? planUntil : planUntil ? Date.parse(planUntil) : NaN
  return Number.isFinite(until) && until < Date.now() ? 'free' : plan
}

export const limitsFor = (plan) => PLAN_LIMITS[plan] ?? PLAN_LIMITS.free
export const canUseMode = (plan, mode) => limitsFor(plan).modes.includes(mode)
export const canUseTool = (plan, toolId) => !limitsFor(plan).tools || limitsFor(plan).tools.includes(toolId)

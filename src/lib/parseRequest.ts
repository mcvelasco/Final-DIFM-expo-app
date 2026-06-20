import type { ActionCategory, ParsedAction } from "@/types"

interface Rule {
  category: ActionCategory
  keywords: string[]
  title: string
}

const RULES: Rule[] = [
  { category: "home", keywords: ["sink", "leak", "plumber", "fix", "repair", "clean"], title: "Book a home repair" },
  { category: "food", keywords: ["taco", "food", "dinner", "lunch", "order", "groceries", "eat"], title: "Order food / groceries" },
  { category: "travel", keywords: ["flight", "hotel", "trip", "drive", "oil change", "car", "uber"], title: "Arrange travel" },
  { category: "shopping", keywords: ["buy", "purchase", "shop", "pick up", "dry cleaning"], title: "Go shopping" },
  { category: "other", keywords: ["haircut", "appointment", "book", "schedule", "vet", "checkup"], title: "Schedule an appointment" },
]

function splitIntoClauses(text: string): string[] {
  return text
    .split(/\band\b|,|;/i)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
}

function classify(clause: string): { category: ActionCategory; title: string } {
  const lower = clause.toLowerCase()
  for (const rule of RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return { category: rule.category, title: rule.title }
    }
  }
  return { category: "other", title: "Take care of this" }
}

function capitalize(s: string): string {
  return s.length === 0 ? s : s[0].toUpperCase() + s.slice(1)
}

/**
 * Turns raw transcribed speech into a list of structured, editable
 * checklist items. This is a simple keyword heuristic — swap it for
 * an LLM call (see README "Wiring Up Real Automation") to get much
 * better structured-action extraction.
 */
export function parseRequest(text: string): ParsedAction[] {
  const clauses = splitIntoClauses(text)
  const source = clauses.length > 0 ? clauses : [text]

  return source.map((clause, idx) => {
    const { category, title } = classify(clause)
    return {
      id: `${Date.now()}-${idx}`,
      title,
      detail: capitalize(clause),
      category,
      done: false,
    }
  })
}

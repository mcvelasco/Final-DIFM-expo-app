export type TaskStatus = "pending" | "processing" | "completed"

export type ActionCategory = "home" | "food" | "travel" | "shopping" | "other"

/**
 * A single actionable step parsed out of the user's spoken request.
 * `title`/`detail` are editable notes — they start out as whatever
 * was parsed from speech, but the user can rewrite them freely.
 */
export interface ParsedAction {
  id: string
  title: string
  detail?: string
  category: ActionCategory
  done: boolean
}

/**
 * A task = one voice request. `raw_voice_text` is the original
 * transcription (kept for reference) and `notes` is the user-editable
 * version of that text that starts out identical to it. Editing notes
 * never mutates raw_voice_text, so you can always see what was actually said.
 */
export interface Task {
  id: string
  user_id: string
  raw_voice_text: string
  notes: string
  parsed_actions: ParsedAction[]
  status: TaskStatus
  created_at: string
  updated_at: string
}

export interface Profile {
  id: string
  display_name: string | null
  created_at: string
}

/** Fields the client is allowed to send when creating a task. */
export type NewTaskInput = Pick<Task, "raw_voice_text" | "notes" | "parsed_actions">

/** Fields the client is allowed to send when updating a task. */
export type TaskUpdateInput = Partial<
  Pick<Task, "notes" | "parsed_actions" | "status" | "raw_voice_text">
>

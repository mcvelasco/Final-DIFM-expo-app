import { supabase, DEMO_USER_ID } from "./supabaseClient"
import type { NewTaskInput, Task, TaskUpdateInput } from "@/types"

/** Fetches all tasks for the current (demo) user, newest first. */
export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", DEMO_USER_ID)
    .order("created_at", { ascending: false })

  if (error) throw error
  return (data ?? []) as Task[]
}

/** Creates a new task row from a freshly parsed voice request. */
export async function createTask(input: NewTaskInput): Promise<Task> {
  const { data, error } = await supabase
    .from("tasks")
    .insert({
      user_id: DEMO_USER_ID,
      raw_voice_text: input.raw_voice_text,
      notes: input.notes,
      parsed_actions: input.parsed_actions,
      status: "completed",
    })
    .select()
    .single()

  if (error) throw error
  return data as Task
}

/**
 * Updates a task's editable fields (notes, checklist items, status).
 * Used for both the "edit notes" modal and toggling checklist items done.
 */
export async function updateTask(id: string, patch: TaskUpdateInput): Promise<Task> {
  const { data, error } = await supabase
    .from("tasks")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single()

  if (error) throw error
  return data as Task
}

/** Updates just the status of a task, e.g. "processing" -> "completed". */
export async function updateTaskStatus(id: string, status: Task["status"]): Promise<Task> {
  return updateTask(id, { status })
}

/** Permanently deletes a task. */
export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase.from("tasks").delete().eq("id", id)
  if (error) throw error
}

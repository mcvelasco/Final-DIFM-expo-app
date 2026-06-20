import { useEffect, useState } from "react"
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  Alert,
} from "react-native"
import { X, Trash2, CheckCircle2, Circle, Plus } from "lucide-react-native"
import * as Haptics from "expo-haptics"
import type { ParsedAction, Task } from "@/types"
import { colors } from "@/theme/colors"

interface NoteEditModalProps {
  task: Task | null
  visible: boolean
  onClose: () => void
  onSave: (taskId: string, notes: string, actions: ParsedAction[]) => Promise<void>
  onDelete: (taskId: string) => Promise<void>
}

/**
 * Full edit experience for a single task: rewrite the spoken-text
 * notes, edit or remove individual checklist items, add a new one,
 * or delete the whole task.
 */
export function NoteEditModal({
  task,
  visible,
  onClose,
  onSave,
  onDelete,
}: NoteEditModalProps) {
  const [notes, setNotes] = useState("")
  const [actions, setActions] = useState<ParsedAction[]>([])
  const [saving, setSaving] = useState(false)

  // Reset local edit state whenever a new task is opened.
  useEffect(() => {
    if (task) {
      setNotes(task.notes)
      setActions(task.parsed_actions)
    }
  }, [task])

  if (!task) return null

  const updateActionTitle = (id: string, title: string) => {
    setActions((prev) => prev.map((a) => (a.id === id ? { ...a, title } : a)))
  }

  const toggleActionDone = (id: string) => {
    setActions((prev) =>
      prev.map((a) => (a.id === id ? { ...a, done: !a.done } : a)),
    )
  }

  const removeAction = (id: string) => {
    setActions((prev) => prev.filter((a) => a.id !== id))
  }

  const addAction = () => {
    setActions((prev) => [
      ...prev,
      {
        id: `${Date.now()}`,
        title: "",
        category: "other",
        done: false,
      },
    ])
  }

  const handleSave = async () => {
    const trimmedNotes = notes.trim()
    if (trimmedNotes.length === 0) {
      Alert.alert("Notes can't be empty", "Write something or delete this note instead.")
      return
    }
    const cleanedActions = actions
      .map((a) => ({ ...a, title: a.title.trim() }))
      .filter((a) => a.title.length > 0)

    setSaving(true)
    try {
      await onSave(task.id, trimmedNotes, cleanedActions)
      onClose()
    } catch (err) {
      Alert.alert("Couldn't save", "Something went wrong saving your changes. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = () => {
    Alert.alert("Delete this note?", "This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {})
          try {
            await onDelete(task.id)
            onClose()
          } catch (err) {
            Alert.alert("Couldn't delete", "Something went wrong. Please try again.")
          }
        },
      },
    ])
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 justify-end" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
        <View
          className="rounded-t-3xl px-5 pb-8 pt-4"
          style={{ backgroundColor: colors.surface, maxHeight: "85%" }}
        >
          {/* Header */}
          <View className="flex-row items-center justify-between pb-3">
            <Text className="text-lg font-semibold" style={{ color: colors.foreground }}>
              Edit Note
            </Text>
            <Pressable onPress={onClose} hitSlop={12}>
              <X size={22} color={colors.muted} />
            </Pressable>
          </View>

          <ScrollView keyboardShouldPersistTaps="handled">
            {/* Notes text */}
            <Text className="mb-2 text-xs font-semibold uppercase" style={{ color: colors.muted }}>
              Notes
            </Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              multiline
              placeholder="What do you need done?"
              placeholderTextColor={colors.muted}
              className="mb-5 rounded-2xl p-4 text-base"
              style={{
                backgroundColor: colors.background,
                color: colors.foreground,
                minHeight: 90,
                textAlignVertical: "top",
              }}
            />

            {/* Checklist items */}
            <View className="mb-2 flex-row items-center justify-between">
              <Text className="text-xs font-semibold uppercase" style={{ color: colors.muted }}>
                Checklist
              </Text>
              <Pressable onPress={addAction} className="flex-row items-center gap-1" hitSlop={8}>
                <Plus size={14} color={colors.amber} />
                <Text className="text-xs font-semibold" style={{ color: colors.amber }}>
                  Add item
                </Text>
              </Pressable>
            </View>

            <View className="gap-2">
              {actions.map((action) => (
                <View
                  key={action.id}
                  className="flex-row items-center rounded-2xl px-3 py-2"
                  style={{ backgroundColor: colors.background }}
                >
                  <Pressable onPress={() => toggleActionDone(action.id)} hitSlop={8} className="mr-2">
                    {action.done ? (
                      <CheckCircle2 size={20} color={colors.success} />
                    ) : (
                      <Circle size={20} color={colors.muted} />
                    )}
                  </Pressable>
                  <TextInput
                    value={action.title}
                    onChangeText={(t) => updateActionTitle(action.id, t)}
                    placeholder="Checklist item"
                    placeholderTextColor={colors.muted}
                    className="flex-1 text-sm"
                    style={{
                      color: action.done ? colors.muted : colors.foreground,
                      textDecorationLine: action.done ? "line-through" : "none",
                    }}
                  />
                  <Pressable onPress={() => removeAction(action.id)} hitSlop={8} className="ml-2">
                    <X size={16} color={colors.muted} />
                  </Pressable>
                </View>
              ))}
              {actions.length === 0 ? (
                <Text className="px-1 text-xs" style={{ color: colors.muted }}>
                  No checklist items yet. Tap "Add item" to create one.
                </Text>
              ) : null}
            </View>
          </ScrollView>

          {/* Footer actions */}
          <View className="mt-5 flex-row gap-3">
            <Pressable
              onPress={handleDelete}
              className="flex-row items-center justify-center gap-2 rounded-2xl px-4 py-3"
              style={{ backgroundColor: "#3b1d1d" }}
            >
              <Trash2 size={18} color={colors.dangerSoft} />
              <Text className="text-sm font-semibold" style={{ color: colors.dangerSoft }}>
                Delete
              </Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              disabled={saving}
              className="flex-1 items-center justify-center rounded-2xl px-4 py-3"
              style={{ backgroundColor: colors.amber, opacity: saving ? 0.6 : 1 }}
            >
              <Text className="text-sm font-semibold" style={{ color: colors.background }}>
                {saving ? "Saving…" : "Save Changes"}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  )
}

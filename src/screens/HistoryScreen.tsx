import { useCallback, useEffect, useState } from "react"
import { Alert, FlatList, RefreshControl, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { TaskCard } from "@/components/TaskCard"
import { NoteEditModal } from "@/components/NoteEditModal"
import { fetchTasks, updateTask, deleteTask } from "@/lib/tasks"
import { colors } from "@/theme/colors"
import type { ParsedAction, Task } from "@/types"

export function HistoryScreen() {
  const insets = useSafeAreaInsets()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [modalVisible, setModalVisible] = useState(false)

  const load = useCallback(async () => {
    try {
      const data = await fetchTasks()
      setTasks(data)
    } catch (err) {
      Alert.alert("Couldn't load notes", "Check your connection and try again.")
    }
  }, [])

  useEffect(() => {
    setLoading(true)
    load().finally(() => setLoading(false))
  }, [load])

  const handleRefresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  const openEdit = (task: Task) => {
    setSelectedTask(task)
    setModalVisible(true)
  }

  const closeEdit = () => {
    setModalVisible(false)
    setSelectedTask(null)
  }

  const handleToggleAction = async (task: Task, actionId: string) => {
    const updatedActions = task.parsed_actions.map((a) =>
      a.id === actionId ? { ...a, done: !a.done } : a,
    )
    // Optimistic update so the tap feels instant.
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, parsed_actions: updatedActions } : t)))
    try {
      await updateTask(task.id, { parsed_actions: updatedActions })
    } catch (err) {
      // Roll back on failure.
      setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)))
      Alert.alert("Couldn't update", "That change didn't save. Please try again.")
    }
  }

  const handleSave = async (taskId: string, notes: string, actions: ParsedAction[]) => {
    const updated = await updateTask(taskId, { notes, parsed_actions: actions })
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)))
  }

  const handleDelete = async (taskId: string) => {
    await deleteTask(taskId)
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
  }

  return (
    <View
      className="flex-1 px-5"
      style={{ backgroundColor: colors.background, paddingTop: insets.top + 16 }}
    >
      <Text className="mb-4 text-xl font-bold" style={{ color: colors.foreground }}>
        Your Notes
      </Text>

      {!loading && tasks.length === 0 ? (
        <View className="mt-16 items-center">
          <Text className="text-center text-sm" style={{ color: colors.muted }}>
            No notes yet. Hold the mic button on the Home tab to create your first one.
          </Text>
        </View>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 24 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.amber} />
          }
          renderItem={({ item }) => (
            <TaskCard task={item} onPress={openEdit} onToggleAction={handleToggleAction} />
          )}
        />
      )}

      <NoteEditModal
        task={selectedTask}
        visible={modalVisible}
        onClose={closeEdit}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </View>
  )
}

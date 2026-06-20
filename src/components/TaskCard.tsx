import { Pressable, Text, View } from "react-native"
import {
  Wrench,
  UtensilsCrossed,
  Car,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  Circle,
  Pencil,
} from "lucide-react-native"
import type { ParsedAction, Task } from "@/types"
import { colors } from "@/theme/colors"
import { StatusBadge } from "./StatusBadge"

interface TaskCardProps {
  task: Task
  /** Called when the user taps the card / edit icon to open the edit modal. */
  onPress: (task: Task) => void
  /** Called when the user taps a checklist item's circle to toggle it done. */
  onToggleAction: (task: Task, actionId: string) => void
}

function categoryIcon(category: ParsedAction["category"], done: boolean) {
  const color = done ? colors.muted : colors.lilac
  const size = 18
  switch (category) {
    case "home":
      return <Wrench size={size} color={color} />
    case "food":
      return <UtensilsCrossed size={size} color={color} />
    case "travel":
      return <Car size={size} color={color} />
    case "shopping":
      return <ShoppingBag size={size} color={color} />
    default:
      return <Sparkles size={size} color={color} />
  }
}

function formatDate(iso: string) {
  try {
    const d = new Date(iso)
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    })
  } catch {
    return ""
  }
}

export function TaskCard({ task, onPress, onToggleAction }: TaskCardProps) {
  return (
    <Pressable onPress={() => onPress(task)}>
      <View
        className="mb-4 rounded-3xl border p-5"
        style={{ backgroundColor: colors.surface, borderColor: colors.border }}
      >
        {/* Header */}
        <View className="flex-row items-start justify-between">
          <View className="flex-1 pr-3">
            <Text
              className="text-base font-semibold leading-6"
              style={{ color: colors.foreground }}
            >
              {task.notes}
            </Text>
            <Text className="mt-1 text-xs" style={{ color: colors.muted }}>
              {formatDate(task.created_at)}
            </Text>
          </View>
          <View className="flex-row items-center gap-2">
            <StatusBadge status={task.status} />
            <Pencil size={16} color={colors.muted} />
          </View>
        </View>

        {/* Checklist of parsed actions */}
        <View className="mt-4 gap-3">
          {task.parsed_actions.map((action) => (
            <Pressable
              key={action.id}
              onPress={(e) => {
                e.stopPropagation()
                onToggleAction(task, action.id)
              }}
              className="flex-row items-center rounded-2xl px-3 py-3"
              style={{ backgroundColor: colors.background }}
            >
              <View className="mr-3">{categoryIcon(action.category, action.done)}</View>
              <View className="flex-1">
                <Text
                  className="text-sm font-medium"
                  style={{
                    color: action.done ? colors.muted : colors.foreground,
                    textDecorationLine: action.done ? "line-through" : "none",
                  }}
                >
                  {action.title}
                </Text>
                {action.detail ? (
                  <Text className="mt-0.5 text-xs" style={{ color: colors.muted }}>
                    {action.detail}
                  </Text>
                ) : null}
              </View>
              {action.done ? (
                <CheckCircle2 size={20} color={colors.success} />
              ) : (
                <Circle size={20} color={colors.muted} />
              )}
            </Pressable>
          ))}
        </View>
      </View>
    </Pressable>
  )
}

import { View, Text } from "react-native"
import type { TaskStatus } from "@/types"
import { colors } from "@/theme/colors"

interface StatusBadgeProps {
  status: TaskStatus
  /** Optional override label, e.g. "Plumber Booked". */
  label?: string
}

const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; bg: string; text: string }
> = {
  pending: { label: "Pending", bg: colors.surfaceAlt, text: colors.muted },
  processing: { label: "Parsing…", bg: "#3b3416", text: colors.amberSoft },
  completed: { label: "Done", bg: "#14342b", text: "#6ee7b7" },
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status]
  return (
    <View
      className="rounded-full px-3 py-1"
      style={{ backgroundColor: config.bg }}
    >
      <Text className="text-xs font-semibold" style={{ color: config.text }}>
        {label ?? config.label}
      </Text>
    </View>
  )
}

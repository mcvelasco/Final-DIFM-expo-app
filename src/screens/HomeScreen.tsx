import { useState } from "react"
import { Alert, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { MicButton } from "@/components/MicButton"
import { useRecorder } from "@/hooks/useRecorder"
import { transcribeAudio } from "@/lib/transcribe"
import { parseRequest } from "@/lib/parseRequest"
import { createTask } from "@/lib/tasks"
import { colors } from "@/theme/colors"

export function HomeScreen() {
  const insets = useSafeAreaInsets()
  const { state, startRecording, stopRecording, reset } = useRecorder()
  const [lastSavedText, setLastSavedText] = useState<string | null>(null)

  const handlePressOut = async () => {
    const uri = await stopRecording()
    if (!uri) {
      reset()
      return
    }

    try {
      // Voice -> text. This transcribed text becomes the note itself,
      // so what you say is exactly what shows up as editable notes.
      const transcript = await transcribeAudio(uri)
      const actions = parseRequest(transcript)

      await createTask({
        raw_voice_text: transcript,
        notes: transcript,
        parsed_actions: actions,
      })

      setLastSavedText(transcript)
    } catch (err) {
      Alert.alert(
        "Couldn't save that request",
        "Something went wrong turning your voice into a note. Please try again.",
      )
    } finally {
      reset()
    }
  }

  return (
    <View
      className="flex-1 items-center justify-center px-8"
      style={{ backgroundColor: colors.background, paddingTop: insets.top }}
    >
      <Text className="mb-2 text-2xl font-bold" style={{ color: colors.foreground }}>
        Do It For Me
      </Text>
      <Text className="mb-12 text-center text-sm" style={{ color: colors.muted }}>
        Hold the button and say what you need. It becomes a note you can edit later.
      </Text>

      <MicButton state={state} onPressIn={startRecording} onPressOut={handlePressOut} />

      <Text className="mt-10 text-center text-xs" style={{ color: colors.muted }}>
        {state === "recording"
          ? "Listening… let go when you're done"
          : state === "processing"
            ? "Turning that into a note…"
            : "Hold to speak"}
      </Text>

      {lastSavedText ? (
        <View
          className="mt-8 w-full rounded-2xl p-4"
          style={{ backgroundColor: colors.surface }}
        >
          <Text className="text-xs font-semibold uppercase" style={{ color: colors.muted }}>
            Saved to your notes
          </Text>
          <Text className="mt-1 text-sm" style={{ color: colors.foreground }}>
            “{lastSavedText}”
          </Text>
        </View>
      ) : null}
    </View>
  )
}

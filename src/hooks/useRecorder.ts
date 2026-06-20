import { useCallback, useRef, useState } from "react"
import { Audio } from "expo-av"
import * as Haptics from "expo-haptics"

export type RecordingState = "idle" | "recording" | "processing"

/**
 * Encapsulates microphone permission + recording lifecycle with expo-av.
 * Returns the recorded file URI when stopped.
 */
export function useRecorder() {
  const [state, setState] = useState<RecordingState>("idle")
  const recordingRef = useRef<Audio.Recording | null>(null)

  const startRecording = useCallback(async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {})

      const permission = await Audio.requestPermissionsAsync()
      if (!permission.granted) {
        // eslint-disable-next-line no-console
        console.warn("[recorder] microphone permission denied")
        return
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      })

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      )
      recordingRef.current = recording
      setState("recording")
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn("[recorder] failed to start:", err)
      setState("idle")
    }
  }, [])

  /** Stops recording and returns the audio file URI (or null). */
  const stopRecording = useCallback(async (): Promise<string | null> => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    const recording = recordingRef.current
    if (!recording) {
      setState("idle")
      return null
    }

    try {
      setState("processing")
      await recording.stopAndUnloadAsync()
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false })
      const uri = recording.getURI()
      recordingRef.current = null
      return uri ?? null
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn("[recorder] failed to stop:", err)
      return null
    }
  }, [])

  const reset = useCallback(() => setState("idle"), [])

  return { state, setState, startRecording, stopRecording, reset }
}

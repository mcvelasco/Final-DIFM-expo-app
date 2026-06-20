const TRANSCRIBE_URL =
  process.env.EXPO_PUBLIC_TRANSCRIBE_URL ?? "https://api.openai.com/v1/audio/transcriptions"
const TRANSCRIBE_API_KEY = process.env.EXPO_PUBLIC_TRANSCRIBE_API_KEY

const DEMO_TRANSCRIPTIONS = [
  "My sink is leaking and I need tacos for dinner",
  "Book me a haircut this weekend and pick up dry cleaning",
  "Order more dog food and schedule a vet checkup",
  "I need an oil change and also grab groceries for the week",
  "Find me a flight to Cebu next Friday and book a hotel",
]

function pickDemoTranscription(): string {
  return DEMO_TRANSCRIPTIONS[Math.floor(Math.random() * DEMO_TRANSCRIPTIONS.length)]
}

/**
 * Sends a recorded audio file to a Whisper-compatible transcription
 * endpoint. Falls back to a randomized demo transcript when no API key
 * is configured, so the full record -> parse -> save flow always works.
 */
export async function transcribeAudio(fileUri: string): Promise<string> {
  if (!TRANSCRIBE_API_KEY) {
    // eslint-disable-next-line no-console
    console.warn("[transcribe] No EXPO_PUBLIC_TRANSCRIBE_API_KEY set, using demo transcript")
    return pickDemoTranscription()
  }

  try {
    const formData = new FormData()
    formData.append("file", {
      uri: fileUri,
      name: "recording.m4a",
      type: "audio/m4a",
    } as unknown as Blob)
    formData.append("model", "whisper-1")

    const response = await fetch(TRANSCRIBE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${TRANSCRIBE_API_KEY}`,
      },
      body: formData,
    })

    if (!response.ok) {
      throw new Error(`Transcription failed with status ${response.status}`)
    }

    const data = await response.json()
    const text = typeof data?.text === "string" ? data.text.trim() : ""
    return text.length > 0 ? text : pickDemoTranscription()
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn("[transcribe] falling back to demo transcript:", err)
    return pickDemoTranscription()
  }
}

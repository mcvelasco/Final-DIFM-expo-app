import { useEffect } from "react"
import { Pressable, View } from "react-native"
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  cancelAnimation,
} from "react-native-reanimated"
import { Mic, Loader } from "lucide-react-native"
import { colors } from "@/theme/colors"
import type { RecordingState } from "@/hooks/useRecorder"

interface MicButtonProps {
  state: RecordingState
  onPressIn: () => void
  onPressOut: () => void
}

const AnimatedView = Animated.createAnimatedComponent(View)

/** A single expanding ring used for the listening wave animation. */
function WaveRing({ delay, active }: { delay: number; active: boolean }) {
  const scale = useSharedValue(1)
  const opacity = useSharedValue(0)

  useEffect(() => {
    if (active) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 0 }),
          withTiming(2.1, { duration: 1800, easing: Easing.out(Easing.ease) }),
        ),
        -1,
        false,
      )
      opacity.value = withRepeat(
        withSequence(
          withTiming(0.45, { duration: 0 }),
          withTiming(0, { duration: 1800, easing: Easing.out(Easing.ease) }),
        ),
        -1,
        false,
      )
    } else {
      cancelAnimation(scale)
      cancelAnimation(opacity)
      opacity.value = withTiming(0, { duration: 200 })
      scale.value = withTiming(1, { duration: 200 })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }))

  return (
    <AnimatedView
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          width: 200,
          height: 200,
          borderRadius: 100,
          backgroundColor: colors.amber,
        },
        style,
      ]}
    />
  )
}

export function MicButton({ state, onPressIn, onPressOut }: MicButtonProps) {
  const pressScale = useSharedValue(1)
  const isRecording = state === "recording"
  const isProcessing = state === "processing"

  // Gentle breathing pulse while recording.
  const pulse = useSharedValue(1)
  useEffect(() => {
    if (isRecording) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.06, { duration: 700, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 700, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        true,
      )
    } else {
      cancelAnimation(pulse)
      pulse.value = withTiming(1, { duration: 200 })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRecording])

  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value * pulse.value }],
  }))

  const handlePressIn = () => {
    pressScale.value = withTiming(0.92, { duration: 120 })
    onPressIn()
  }
  const handlePressOut = () => {
    pressScale.value = withTiming(1, { duration: 160 })
    onPressOut()
  }

  return (
    <View className="items-center justify-center" style={{ width: 260, height: 260 }}>
      <WaveRing delay={0} active={isRecording} />
      <WaveRing delay={600} active={isRecording} />
      <WaveRing delay={1200} active={isRecording} />

      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isProcessing}
        accessibilityRole="button"
        accessibilityLabel="Hold to speak your request"
      >
        <AnimatedView
          style={[
            {
              width: 180,
              height: 180,
              borderRadius: 90,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: isRecording ? colors.amber : colors.surfaceAlt,
              shadowColor: colors.amber,
              shadowOpacity: isRecording ? 0.6 : 0.25,
              shadowRadius: 24,
              shadowOffset: { width: 0, height: 8 },
              elevation: 12,
              borderWidth: 2,
              borderColor: isRecording ? colors.amberSoft : colors.border,
            },
            buttonStyle,
          ]}
        >
          {isProcessing ? (
            <Loader size={56} color={colors.lilac} />
          ) : (
            <Mic
              size={64}
              color={isRecording ? colors.background : colors.amber}
              strokeWidth={2}
            />
          )}
        </AnimatedView>
      </Pressable>
    </View>
  )
}

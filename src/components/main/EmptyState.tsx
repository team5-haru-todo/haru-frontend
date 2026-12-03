import { colors } from "@/src/constants/colors";
import {
  EMPTY_STATE_MESSAGES,
  type EmptyStateMessageLine,
} from "@/src/constants/emptyStateMessages";
import { radius, spacing } from "@/src/constants/layout";
import { typography } from "@/src/constants/typography";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import { useToastStore } from "@/src/store/toastStore";
import {
  SAVE_TO_MEMO_ACCESSORY_ID,
  SaveToMemoAccessory,
  SaveToMemoBar,
} from "./SaveToMemoAccessory";
import { mainTutorialStepConfigs } from "./tutorial/mainTutorialConfigs";
import { useTutorialStore } from "@/src/store/tutorialStore";
import { TutorialTargetFrame } from "@/src/components/tutorial/TutorialTargetFrame";
import { ChooseFromMemoLink } from "./ChooseFromMemoLink";

type Props = {
  onSubmit: (text: string) => void;
  onChooseFromMemo: () => void;
  // [실험] 키보드 위 "메모장에 저장". 성공하면 true를 돌려준다.
  onSaveToMemo?: (text: string) => Promise<boolean>;
};

function renderMessageLine(line: EmptyStateMessageLine) {
  if (!line.quoted) {
    return line.prefix;
  }
  return (
    <>
      {line.prefix}
      {"'"}
      <Text style={styles.accent}>{line.quoted}</Text>
      {"'"}
      {line.suffix}
    </>
  );
}

export function EmptyState({ onSubmit, onChooseFromMemo, onSaveToMemo }: Props) {
  const [inputText, setInputText] = useState("");
  // [실험] 메모장에 저장 — 연달아 저장한 개수, 날아가는 칩 애니메이션
  const [savedCount, setSavedCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [flyingText, setFlyingText] = useState<string | null>(null);
  const fly = useRef(new Animated.Value(0)).current;
  const savedCountRef = useRef(0);
  savedCountRef.current = savedCount;

  // 키보드가 내려가면(입력 끝) 이번에 저장한 개수를 스낵바로 알려주고 초기화
  useEffect(() => {
    if (!onSaveToMemo) return;
    const sub = Keyboard.addListener("keyboardDidHide", () => {
      const n = savedCountRef.current;
      if (n > 0) {
        useToastStore.getState().show(`메모장에 ${n}개 저장했어요`, {
          label: "보기",
          onPress: () => router.push("/(tabs)/memo"),
        });
        setSavedCount(0);
      }
    });
    return () => sub.remove();
  }, [onSaveToMemo]);

  const handleSaveToMemo = async () => {
    const text = inputText.trim();
    if (!text || saving || !onSaveToMemo) return;
    setSaving(true);
    // 입력창은 바로 비워서 다음 할 일을 이어 적을 수 있게 한다 (키보드는 유지)
    setInputText("");
    setFlyingText(text);
    fly.setValue(0);
    Animated.timing(fly, { toValue: 1, duration: 520, useNativeDriver: true }).start(() =>
      setFlyingText(null)
    );
    const ok = await onSaveToMemo(text);
    if (ok) {
      setSavedCount((c) => c + 1);
    } else {
      setInputText(text); // 실패하면 적은 내용을 돌려준다
    }
    setSaving(false);
  };
  // 화면 진입(mount) 시 1회만 랜덤 선택 — 타이핑 등 리렌더로는 다시 뽑히지 않는다.
  const [message] = useState(
    () => EMPTY_STATE_MESSAGES[Math.floor(Math.random() * EMPTY_STATE_MESSAGES.length)]
  );
  const hasText = inputText.trim().length > 0;
  // index.tsx/tabs _layout.tsx와 이 값을 공유해 main-empty tour일 때만 활성화.
  const activeTourId = useTutorialStore((s) => s.activeTourId);
  const inputStepCfg = mainTutorialStepConfigs["main-empty-input"];

  return (
    <View style={styles.wrapper}>
      <View style={styles.card}>
        <Text style={styles.greeting}>
          {renderMessageLine(message.line1)}
          {"\n"}
          {renderMessageLine(message.line2)}
        </Text>

        <View style={styles.inputActionGroup}>
          {/* 흰색 frame(사방 TARGET_FRAME_INSET)은 TutorialTargetFrame이 절대위치 배경으로
              그린다 — 여기 style은 이 wrapper가 부모(inputActionGroup) 안에서 폭을 어떻게
              차지할지(alignSelf)만 지정한다. inputRow의 width:'100%'가 이 wrapper 기준으로
              계산되므로 stretch가 없으면 0폭으로 collapse된다. */}
          <TutorialTargetFrame
            stepConfig={inputStepCfg}
            active={activeTourId === "main-empty"}
            style={styles.inputTutorialFrame}
          >
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                value={inputText}
                onChangeText={setInputText}
                placeholder="오늘 할 일을 적어보세요"
                placeholderTextColor={colors.text.placeholder}
                returnKeyType="done"
                onSubmitEditing={() => hasText && onSubmit(inputText.trim())}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                inputAccessoryViewID={onSaveToMemo ? SAVE_TO_MEMO_ACCESSORY_ID : undefined}
              />
            </View>
          </TutorialTargetFrame>

          <TouchableOpacity
            style={[
              styles.button,
              hasText ? styles.buttonActive : styles.buttonDisabled,
            ]}
            onPress={() => hasText && onSubmit(inputText.trim())}
            activeOpacity={hasText ? 0.8 : 1}
          >
            <Text
              style={[
                styles.buttonText,
                hasText ? styles.buttonTextActive : styles.buttonTextDisabled,
              ]}
            >
              도전하기
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ChooseFromMemoLink onPress={onChooseFromMemo} />

      {/* [실험] 저장한 할 일이 아래(키보드 위 "메모장에 N개 저장됨")로 날아가는 칩 */}
      {flyingText ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.flyChip,
            {
              opacity: fly.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 1, 0] }),
              transform: [
                { translateX: fly.interpolate({ inputRange: [0, 1], outputRange: [0, -90] }) },
                { translateY: fly.interpolate({ inputRange: [0, 1], outputRange: [0, 260] }) },
                { scale: fly.interpolate({ inputRange: [0, 1], outputRange: [1, 0.6] }) },
              ],
            },
          ]}>
          <Text style={styles.flyChipText} numberOfLines={1}>
            {flyingText}
          </Text>
        </Animated.View>
      ) : null}

      {onSaveToMemo ? (
        <>
          <SaveToMemoAccessory
            enabled={hasText}
            savedCount={savedCount}
            saving={saving}
            onSave={handleSaveToMemo}
          />
          {/* Android는 InputAccessoryView가 없어 입력 중에만 카드 아래에 같은 바를 보여준다 */}
          {Platform.OS !== "ios" && isFocused ? (
            <View style={styles.androidBar}>
              <SaveToMemoBar
                enabled={hasText}
                savedCount={savedCount}
                saving={saving}
                onSave={handleSaveToMemo}
              />
            </View>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flyChip: {
    position: "absolute",
    top: 200,
    alignSelf: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.surface.default,
    borderWidth: 1.5,
    borderColor: colors.primary.default,
    shadowColor: colors.primary.default,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
    maxWidth: 220,
  },
  flyChipText: {
    ...typography.b4BodySm,
    color: colors.text.primary,
  },
  androidBar: {
    alignSelf: "stretch",
    borderRadius: 12,
    overflow: "hidden",
  },
  wrapper: {
    width: "100%",
    alignItems: "center",
    gap: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface.default,
    borderRadius: radius.card,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.xxxl + spacing.sm,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xxxl,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.13,
    shadowRadius: 24,
    elevation: 6,
    // Figma 기준 카드 342 vs header 350 — width:'100%'+marginHorizontal은 오버플로우를 유발하므로
    // alignSelf:'stretch'(부모 폭에 맞춰 늘어남)로 부모 폭을 채운 뒤 marginHorizontal로 좌우 4px씩 줄인다.
    alignSelf: "stretch",
    marginHorizontal: 4,
    // 랜덤 문구 중 2줄이 넘어가는 긴 문구가 있어 height 고정 대신 minHeight로 바꿔,
    // 기존 문구 기준 크기(350)는 그대로 유지하면서 긴 문구는 카드가 자연스럽게 늘어나게 한다.
    minHeight: 350,
  },
  greeting: {
    ...typography.t1Title1,
    color: colors.text.primary,
    textAlign: "center",
    paddingVertical: spacing.sm,
  },
  accent: {
    color: colors.primary.default,
  },
  inputActionGroup: {
    alignItems: "center",
    gap: 50,
    width: "100%",
  },
  // wrapper 배치값만 담는다 — 프레임의 시각적 padding/모서리는 TutorialTargetFrame 내부 고정값 사용.
  inputTutorialFrame: {
    alignSelf: "stretch",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface.sunken,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    width: "100%",
    minHeight: 48,
  },
  input: {
    ...typography.b3BodyRegular,
    color: colors.text.primary,
    flex: 1,
    padding: 0,
  },
  button: {
    height: 54,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    width: 200,
  },
  buttonActive: {
    backgroundColor: colors.primary.light,
  },
  buttonDisabled: {
    backgroundColor: colors.button.disabled,
  },
  buttonText: {
    ...typography.b2BodyBold,
  },
  buttonTextActive: {
    color: colors.primary.default,
  },
  buttonTextDisabled: {
    color: colors.text.tertiary,
  },
});

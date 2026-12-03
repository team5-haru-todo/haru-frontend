import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef } from 'react';
import {
  Animated,
  InputAccessoryView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors } from '@/src/constants/colors';
import { typography } from '@/src/constants/typography';

export const SAVE_TO_MEMO_ACCESSORY_ID = 'home-save-to-memo';

type Props = {
  enabled: boolean;
  savedCount: number;
  saving: boolean;
  onSave: () => void;
};

// 홈 입력 키보드 위에 붙는 "메모장에 저장" 바.
// - iOS: InputAccessoryView로 키보드에 붙음
// - Android: InputAccessoryView 미지원이라 이 컴포넌트를 입력창 아래에 일반 View로 렌더 (EmptyState에서 처리)
export function SaveToMemoBar({ enabled, savedCount, saving, onSave }: Props) {
  const bump = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (savedCount === 0) return;
    bump.setValue(1.25);
    Animated.spring(bump, { toValue: 1, useNativeDriver: true, friction: 4 }).start();
  }, [savedCount, bump]);

  const disabled = !enabled || saving;

  return (
    <View style={styles.bar}>
      <View style={styles.left}>
        {savedCount > 0 ? (
          <Animated.View style={[styles.countRow, { transform: [{ scale: bump }] }]}>
            <Ionicons name="create-outline" size={16} color={colors.text.tertiary} />
            <Text style={styles.countText}>메모장에 {savedCount}개 저장됨</Text>
          </Animated.View>
        ) : null}
      </View>
      <Pressable
        onPress={onSave}
        disabled={disabled}
        hitSlop={8}
        style={[styles.button, disabled ? styles.buttonDisabled : styles.buttonActive]}>
        <Ionicons
          name="create-outline"
          size={16}
          color={disabled ? colors.text.placeholder : colors.primary.default}
        />
        <Text style={[styles.buttonText, disabled ? styles.textDisabled : styles.textActive]}>
          메모장에 저장
        </Text>
      </Pressable>
    </View>
  );
}

export function SaveToMemoAccessory(props: Props) {
  if (Platform.OS !== 'ios') return null;
  return (
    <InputAccessoryView nativeID={SAVE_TO_MEMO_ACCESSORY_ID}>
      <SaveToMemoBar {...props} />
    </InputAccessoryView>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 16,
    paddingRight: 12,
    backgroundColor: '#F7F8FA',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.button.disabled,
  },
  left: {
    flex: 1,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  countText: {
    ...typography.c1Caption,
    fontSize: 13,
    color: colors.text.tertiary,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 12,
    paddingRight: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  buttonActive: {
    backgroundColor: colors.primary.light,
  },
  buttonDisabled: {
    backgroundColor: colors.button.disabled,
  },
  buttonText: {
    ...typography.b4BodySm,
    fontFamily: 'Pretendard-SemiBold',
  },
  textActive: {
    color: colors.primary.default,
  },
  textDisabled: {
    color: colors.text.placeholder,
  },
});

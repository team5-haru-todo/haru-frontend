import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useToastStore } from '@/src/store/toastStore';
import { colors, typography } from '@/src/constants';

const VISIBLE_MS = 3000;
const FADE_IN_MS = 120;
const FADE_OUT_MS = 400;

export function Toast() {
  const insets = useSafeAreaInsets();
  const seq = useToastStore((state) => state.seq);
  const visible = useToastStore((state) => state.visible);
  const message = useToastStore((state) => state.message);
  const action = useToastStore((state) => state.action);
  const hide = useToastStore((state) => state.hide);
  const opacity = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!visible) {
      return;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    opacity.stopAnimation();
    opacity.setValue(0);

    Animated.timing(opacity, {
      toValue: 1,
      duration: FADE_IN_MS,
      useNativeDriver: true,
    }).start();

    const currentSeq = seq;
    timeoutRef.current = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: FADE_OUT_MS,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished && useToastStore.getState().seq === currentSeq) {
          hide();
        }
      });
    }, VISIBLE_MS);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      opacity.stopAnimation();
    };
  }, [seq, visible, opacity, hide]);

  if (!visible) {
    return null;
  }

  const handleActionPress = () => {
    if (!action) {
      return;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    action.onPress();
    hide();
  };

  return (
    <Animated.View
      style={[styles.wrapper, { bottom: insets.bottom + 106, opacity }]}
      pointerEvents={action ? 'box-none' : 'none'}>
      <View style={styles.toast}>
        <Text style={styles.label} numberOfLines={1}>
          {message}
        </Text>
        {action ? (
          <Pressable onPress={handleActionPress} hitSlop={12}>
            <Text style={styles.action}>{action.label}</Text>
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 24,
    right: 24,
    zIndex: 9999,
    elevation: 9999,
  },
  toast: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 14,
    // Text/Primary 90%
    backgroundColor: 'rgba(21, 23, 28, 0.9)',
  },
  label: {
    ...typography.b4BodySm,
    flexShrink: 1,
    color: colors.surface.default,
  },
  action: {
    ...typography.b4BodySm,
    fontFamily: 'Pretendard-SemiBold',
    color: '#8CCBFF',
  },
});

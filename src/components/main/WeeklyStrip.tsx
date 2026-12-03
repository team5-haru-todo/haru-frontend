import type { ReactNode } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { colors } from '@/src/constants/colors';
import { typography } from '@/src/constants/typography';
import { spacing } from '@/src/constants/layout';

type Props = {
  todayDayIndex: number;
  completedDays: boolean[];
  // TODO: SCR-003_4(완료 후 메인 화면) WeeklyStrip 박스 스펙 확정 전까지 'default' 유지, SCR-003_3(완료 직후 화면)에만 'celebration' 적용
  variant?: 'default' | 'celebration';
  // ── 여러 개 완료 화면(SCR-003_4 개선) 전용. 넘기지 않으면 기존과 똑같이 그려진다 ──
  // 요일별 완료 개수 (2개 이상인 날에 +N 배지)
  counts?: number[];
  // 강조할 요일 (기본: 오늘)
  selectedIndex?: number;
  // 파란 체크(1개 이상 완료한 지난 요일·오늘)를 눌렀을 때
  onSelectDay?: (index: number) => void;
  // 강조 칸 아래로 이어지는 목록
  footer?: ReactNode;
};

const DAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'];

export function WeeklyStrip({
  todayDayIndex,
  completedDays,
  variant = 'default',
  counts,
  selectedIndex,
  onSelectDay,
  footer,
}: Props) {
  const isCelebration = variant === 'celebration';
  const expanded = !!footer;
  const selected = selectedIndex ?? todayDayIndex;

  return (
    <View
      style={[
        styles.card,
        isCelebration && styles.cardCelebration,
        expanded && styles.cardExpanded,
      ]}>
      <View style={[styles.row, (isCelebration || expanded) && styles.rowCelebration]}>
        {DAY_LABELS.map((label, i) => {
          const isCompleted = completedDays[i] ?? false;
          const isToday = i === todayDayIndex;
          const count = counts?.[i] ?? 0;
          const isSelected = expanded && i === selected;
          const tappable = expanded && !!onSelectDay && count >= 1 && i <= todayDayIndex;
          return (
            <Pressable
              key={label}
              disabled={!tappable}
              onPress={() => onSelectDay?.(i)}
              hitSlop={4}
              style={[styles.dayCol, expanded && styles.dayColExpanded, isSelected && styles.dayColSelected]}>
              <View>
                <Image
                  source={
                    isCompleted
                      ? require('../../../assets/images/Check.png')
                      : require('../../../assets/images/Check_off.png')
                  }
                  style={styles.dayIcon}
                  resizeMode="contain"
                />
                {expanded && count >= 2 ? (
                  <View style={[styles.badge, isSelected ? styles.badgeSelected : styles.badgeIdle]}>
                    <Text style={[styles.badgeText, isSelected ? styles.badgeTextSelected : styles.badgeTextIdle]}>
                      +{count - 1}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text
                style={[
                  styles.dayLabel,
                  (expanded ? isSelected : isToday) && styles.dayLabelToday,
                ]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface.default,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.button.disabled,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.xl,
    width: '100%',
  },
  // SCR-003_3 완료 직후 화면 전용 — 크기(height/paddingVertical)는 SCR-003_4(default)와 동일하게 맞추고,
  // border 없음 + shadow 0px 8px 24px #269BFF21 만 이 화면에서 추가로 적용한다.
  cardCelebration: {
    borderWidth: 0,
    shadowColor: '#269BFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.13,
    shadowRadius: 24,
    elevation: 6,
  },
  // 목록이 붙는 경우: 강조 칸이 카드 위쪽 여백 안에서 시작해 목록 상자와 이어지도록 여백 조정
  cardExpanded: {
    paddingTop: 12,
    paddingBottom: 14,
    paddingHorizontal: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  // 요일 컬럼이 모두 flex:1이라 justifyContent:'space-between'만으로는 여유 공간이 없어 사실상 no-op이었음.
  // gap 추가로 컬럼 사이 최소 8px을 보장(Figma gap:8). justifyContent는 기존 구조 유지 위해 그대로 둠.
  rowCelebration: {
    gap: spacing.sm,
  },
  dayCol: {
    alignItems: 'center',
    gap: spacing.xs,
    flex: 1,
  },
  dayColExpanded: {
    paddingTop: 10,
    paddingBottom: 12,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },
  dayColSelected: {
    backgroundColor: colors.primary.light,
  },
  dayIcon: {
    width: 26,
    height: 26,
  },
  dayLabel: {
    ...typography.c1Caption,
    color: colors.text.placeholder,
  },
  dayLabelToday: {
    color: colors.primary.default,
  },
  badge: {
    position: 'absolute',
    top: -7,
    right: -12,
    minWidth: 20,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: colors.surface.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeSelected: {
    backgroundColor: colors.primary.default,
  },
  badgeIdle: {
    backgroundColor: colors.primary.light,
  },
  badgeText: {
    fontFamily: 'Pretendard-Bold',
    fontSize: 10,
    lineHeight: 12,
  },
  badgeTextSelected: {
    color: colors.surface.default,
  },
  badgeTextIdle: {
    color: colors.primary.default,
  },
  footer: {
    width: '100%',
  },
});

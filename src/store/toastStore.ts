import { create } from 'zustand';

export type ToastAction = {
  label: string;
  onPress: () => void;
};

type ToastStore = {
  seq: number;
  visible: boolean;
  message: string;
  action: ToastAction | null;
  show: (message: string, action?: ToastAction) => void;
  hide: () => void;
};

export const useToastStore = create<ToastStore>((set) => ({
  seq: 0,
  visible: false,
  message: '',
  action: null,
  show: (message, action) =>
    set((state) => ({
      seq: state.seq + 1,
      visible: true,
      message,
      action: action ?? null,
    })),
  hide: () => set({ visible: false, action: null }),
}));

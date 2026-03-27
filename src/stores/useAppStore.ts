import { create } from 'zustand';
import { User, Feed, CharacterState } from '../types';

interface AppState {
  // 用户状态
  currentUser: User | null;
  partner: User | null;

  // 角色状态
  character: CharacterState | null;

  // 投喂记录
  feeds: Feed[];

  // Actions
  setCurrentUser: (user: User) => void;
  setPartner: (partner: User) => void;
  setCharacter: (character: CharacterState) => void;
  addFeed: (feed: Feed) => void;
  bindPartner: (inviteCode: string) => Promise<boolean>;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  currentUser: null,
  partner: null,
  character: null,
  feeds: [],

  // Actions
  setCurrentUser: (user) => set({ currentUser: user }),

  setPartner: (partner) => set({ partner }),

  setCharacter: (character) => set({ character }),

  addFeed: (feed) => set((state) => ({
    feeds: [feed, ...state.feeds]
  })),

  bindPartner: async (inviteCode: string) => {
    // TODO: 实现绑定逻辑
    return true;
  },
}));

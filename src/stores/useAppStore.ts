import { create } from 'zustand';
import type { User, Feed, CharacterState, InteractionRecord, RelationshipData } from '../types';
import { dbOps } from '../utils/db';
import { persistence } from '../utils/persistence';

interface AppState {
  // 用户状态
  currentUser: User | null;
  partner: User | null;

  // 角色状态
  character: CharacterState | null;

  // 投喂记录
  feeds: Feed[];

  // 互动记录
  interactions: InteractionRecord[];
  recentInteractions: InteractionRecord[];

  // 关系数据
  relationship: RelationshipData | null;

  // UI状态
  isLoading: boolean;
  error: string | null;

  // Actions
  setCurrentUser: (user: User) => void;
  setPartner: (partner: User) => void;
  setCharacter: (character: CharacterState) => void;
  addFeed: (feed: Feed) => void;
  bindPartner: (inviteCode: string) => Promise<boolean>;

  // 数据加载和同步
  loadAllData: (userId: string) => Promise<void>;
  syncData: () => Promise<void>;
  saveToLocalStorage: () => void;
  loadFromLocalStorage: () => void;

  // 互动记录管理
  addInteraction: (interaction: InteractionRecord) => void;
  loadInteractions: (characterId: string, limit?: number) => Promise<void>;
  loadRecentInteractions: (hours?: number) => Promise<void>;

  // 关系管理
  updateRelationship: (updates: Partial<RelationshipData>) => void;
  loadRelationship: (characterId: string, userId: string) => Promise<void>;

  // 心情自动变化
  startMoodMonitoring: () => void;
  stopMoodMonitoring: () => void;
}

const STORAGE_KEYS = {
  currentUser: 'current_user',
  partner: 'partner',
  feeds: 'feeds',
  relationship: 'relationship'
};

let moodMonitoringInterval: ReturnType<typeof setInterval> | null = null;

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  currentUser: null,
  partner: null,
  character: null,
  feeds: [],
  interactions: [],
  recentInteractions: [],
  relationship: null,
  isLoading: false,
  error: null,

  // Actions
  setCurrentUser: (user) => {
    set({ currentUser: user });
    persistence.save(STORAGE_KEYS.currentUser, user);
  },

  setPartner: (partner) => {
    set({ partner });
    persistence.save(STORAGE_KEYS.partner, partner);
  },

  setCharacter: (character) => set({ character }),

  addFeed: (feed) => {
    set((state) => ({
      feeds: [feed, ...state.feeds]
    }));
    // 异步保存到数据库
    dbOps.addFeed(feed).catch(console.error);
    // 保存到 localStorage
    get().saveToLocalStorage();
  },

  bindPartner: async (_inviteCode: string) => {
    // TODO: 实现绑定逻辑
    return true;
  },

  /**
   * 加载所有数据
   */
  loadAllData: async (userId: string) => {
    set({ isLoading: true, error: null });

    try {
      // 先从 localStorage 快速加载
      get().loadFromLocalStorage();

      // 然后从 IndexedDB 加载完整数据
      const [user, feeds] = await Promise.all([
        dbOps.getUser(userId),
        dbOps.getFeeds(userId)
      ]);

      if (user) {
        set({ currentUser: user });
      }

      if (feeds.length > 0) {
        set({ feeds });
      }

      set({ isLoading: false });
    } catch (error) {
      console.error('Failed to load data:', error);
      set({ isLoading: false, error: 'Failed to load data' });
    }
  },

  /**
   * 同步数据到持久化存储
   */
  syncData: async () => {
    const { currentUser } = get();

    try {
      // 保存到 IndexedDB
      if (currentUser) {
        await dbOps.saveUser(currentUser);
      }

      // 保存到 localStorage
      get().saveToLocalStorage();
    } catch (error) {
      console.error('Failed to sync data:', error);
      set({ error: 'Failed to sync data' });
    }
  },

  /**
   * 保存关键状态到 localStorage
   */
  saveToLocalStorage: () => {
    const { currentUser, partner, feeds, relationship } = get();

    if (currentUser) {
      persistence.save(STORAGE_KEYS.currentUser, currentUser);
    }

    if (partner) {
      persistence.save(STORAGE_KEYS.partner, partner);
    }

    if (feeds.length > 0) {
      persistence.save(STORAGE_KEYS.feeds, feeds.slice(0, 50)); // 只保存最近50条
    }

    if (relationship) {
      persistence.save(STORAGE_KEYS.relationship, relationship);
    }
  },

  /**
   * 从 localStorage 加载
   */
  loadFromLocalStorage: () => {
    const currentUser = persistence.load<User>(STORAGE_KEYS.currentUser);
    const partner = persistence.load<User>(STORAGE_KEYS.partner);
    const feeds = persistence.load<Feed[]>(STORAGE_KEYS.feeds);
    const relationship = persistence.load<RelationshipData>(STORAGE_KEYS.relationship);

    set({
      currentUser: currentUser || null,
      partner: partner || null,
      feeds: feeds || [],
      relationship: relationship || null
    });
  },

  /**
   * 添加互动记录
   */
  addInteraction: (interaction: InteractionRecord) => {
    set((state) => ({
      interactions: [interaction, ...state.interactions],
      recentInteractions: [interaction, ...state.recentInteractions].slice(0, 20)
    }));

    // 异步保存到数据库
    dbOps.addInteraction(interaction).catch(console.error);
  },

  /**
   * 加载互动记录
   */
  loadInteractions: async (characterId: string, limit?: number) => {
    try {
      const interactions = await dbOps.getInteractions(characterId, limit);
      set({ interactions });
    } catch (error) {
      console.error('Failed to load interactions:', error);
    }
  },

  /**
   * 加载最近的互动记录
   */
  loadRecentInteractions: async (hours: number = 24) => {
    try {
      const recentInteractions = await dbOps.getRecentInteractions(hours);
      set({ recentInteractions });
    } catch (error) {
      console.error('Failed to load recent interactions:', error);
    }
  },

  /**
   * 更新关系数据
   */
  updateRelationship: (updates: Partial<RelationshipData>) => {
    const { relationship } = get();
    if (!relationship) return;

    const updated = {
      ...relationship,
      ...updates,
      totalInteractions: (relationship.totalInteractions || 0) + 1,
      lastInteractionDate: new Date(),
      updatedAt: new Date()
    };

    set({ relationship: updated });

    // 保存到数据库
    dbOps.saveRelationship(updated).catch(console.error);
    persistence.save(STORAGE_KEYS.relationship, updated);
  },

  /**
   * 加载关系数据
   */
  loadRelationship: async (characterId: string, userId: string) => {
    try {
      let relationship = await dbOps.getRelationship(characterId, userId);

      if (!relationship) {
        // 如果不存在，创建新的关系记录
        relationship = {
          id: `rel_${Date.now()}`,
          characterId,
          userId,
          intimacy: 50,
          trust: 50,
          totalInteractions: 0,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        await dbOps.saveRelationship(relationship);
      }

      set({ relationship });
    } catch (error) {
      console.error('Failed to load relationship:', error);
    }
  },

  /**
   * 启动心情监控
   */
  startMoodMonitoring: () => {
    if (moodMonitoringInterval) return;

    // 每分钟检查一次
    moodMonitoringInterval = setInterval(() => {
      const { character } = get();
      if (!character) return;

      // 心情会随时间自然变化
      const lastUpdate = new Date(character.updatedAt);
      const hoursSinceUpdate = (Date.now() - lastUpdate.getTime()) / (1000 * 60 * 60);

      if (hoursSinceUpdate > 0.5) { // 30分钟后开始影响心情
        // 简单的心情变化逻辑
        const moodChance = Math.random();

        if (moodChance < 0.1 && character.mood !== 'sleepy') {
          // 10%几率变困倦
          set({ character: { ...character, mood: 'sleepy' } });
        } else if (moodChance < 0.3 && character.mood !== 'curious') {
          // 20%几率变好奇
          set({ character: { ...character, mood: 'curious' } });
        }
      }
    }, 60 * 1000); // 每分钟
  },

  /**
   * 停止心情监控
   */
  stopMoodMonitoring: () => {
    if (moodMonitoringInterval) {
      clearInterval(moodMonitoringInterval);
      moodMonitoringInterval = null;
    }
  }
}));

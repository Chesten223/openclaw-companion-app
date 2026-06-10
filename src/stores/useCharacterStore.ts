import { create } from 'zustand';
import type { CharacterState, InteractionRecord } from '../types';
import { dbOps } from '../utils/db';
import { persistence } from '../utils/persistence';

interface CharacterStore {
  // 状态
  character: CharacterState | null;
  isLoading: boolean;
  error: string | null;

  // 心情计算
  calculateMood: (character: CharacterState) => 'happy' | 'curious' | 'sleepy' | 'excited';

  // 状态衰减
  applyDecay: (character: CharacterState, hoursSinceLastInteraction: number) => CharacterState;

  // 等级系统
  calculateLevel: (experience: number) => number;
  getExperienceForNextLevel: (level: number) => number;
  addExperience: (amount: number) => void;

  // Actions
  loadCharacter: (characterId: string) => Promise<void>;
  saveCharacter: () => Promise<void>;
  updateCharacter: (updates: Partial<CharacterState>) => void;
  initializeCharacter: (name: string) => Promise<void>;

  // 互动影响
  feed: () => Promise<void>;
  play: () => Promise<void>;
  rest: () => Promise<void>;
  interact: (type: InteractionRecord['type'], impact: InteractionRecord['impact']) => Promise<void>;

  // 时间相关
  updateBasedOnTime: () => void;
  startAutoUpdate: () => void;
  stopAutoUpdate: () => void;
}

const CHARACTER_STORAGE_KEY = 'character_state';
let autoUpdateInterval: ReturnType<typeof setInterval> | null = null;

export const useCharacterStore = create<CharacterStore>((set, get) => ({
  character: null,
  isLoading: false,
  error: null,

  /**
   * 计算角色心情
   */
  calculateMood: (character: CharacterState): 'happy' | 'curious' | 'sleepy' | 'excited' => {
    const { hunger, happiness, energy } = character;

    // 能量低 -> 困倦
    if (energy < 30) {
      return 'sleepy';
    }

    // 饥饿度高 -> 不开心
    if (hunger > 70) {
      return 'sleepy';
    }

    // 快乐度高 -> 兴奋
    if (happiness > 80) {
      return 'excited';
    }

    // 快乐度中等 -> 开心
    if (happiness > 50) {
      return 'happy';
    }

    // 默认 -> 好奇
    return 'curious';
  },

  /**
   * 应用时间衰减
   */
  applyDecay: (character: CharacterState, hoursSinceLastInteraction: number): CharacterState => {
    // 衰减率：每小时
    const HUNGER_INCREASE_RATE = 2; // 饥饿度增加
    const HAPPINESS_DECAY_RATE = 1; // 快乐度减少
    const ENERGY_DECAY_RATE = 0.5; // 能量减少

    const newHunger = Math.min(100, character.hunger + hoursSinceLastInteraction * HUNGER_INCREASE_RATE);
    const newHappiness = Math.max(0, character.happiness - hoursSinceLastInteraction * HAPPINESS_DECAY_RATE);
    const newEnergy = Math.max(0, character.energy - hoursSinceLastInteraction * ENERGY_DECAY_RATE);

    const updated = {
      ...character,
      hunger: newHunger,
      happiness: newHappiness,
      energy: newEnergy,
      updatedAt: new Date()
    };

    // 重新计算心情
    updated.mood = get().calculateMood(updated);

    return updated;
  },

  /**
   * 计算等级
   */
  calculateLevel: (experience: number): number => {
    // 等级公式：每100经验升1级，逐级递增
    return Math.floor(Math.sqrt(experience / 100)) + 1;
  },

  /**
   * 获取下一级所需经验
   */
  getExperienceForNextLevel: (level: number): number => {
    return Math.pow(level, 2) * 100;
  },

  /**
   * 添加经验值
   */
  addExperience: (amount: number) => {
    const { character } = get();
    if (!character) return;

    const newExperience = character.experience + amount;
    const newLevel = get().calculateLevel(newExperience);

    const updated = {
      ...character,
      experience: newExperience,
      level: newLevel,
      updatedAt: new Date()
    };

    set({ character: updated });
    get().saveCharacter();

    // 如果升级了，可以触发事件
    if (newLevel > character.level) {
      console.log(`Level up! ${character.level} -> ${newLevel}`);
    }
  },

  /**
   * 加载角色数据
   */
  loadCharacter: async (characterId: string) => {
    set({ isLoading: true, error: null });

    try {
      // 先从 IndexedDB 加载
      let character = await dbOps.getCharacterState(characterId);

      if (!character) {
        // 如果 IndexedDB 没有，尝试从 localStorage 恢复
        const localCharacter = persistence.load<CharacterState>(CHARACTER_STORAGE_KEY);
        if (localCharacter) {
          character = localCharacter;
        }
      }

      if (character) {
        // 应用时间衰减
        const now = new Date();
        const lastUpdate = new Date(character.updatedAt);
        const hoursSinceUpdate = (now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60);

        if (hoursSinceUpdate > 0) {
          character = get().applyDecay(character, hoursSinceUpdate);
        }

        set({ character, isLoading: false });
      } else {
        set({ isLoading: false, error: 'Character not found' });
      }
    } catch (error) {
      console.error('Failed to load character:', error);
      set({ isLoading: false, error: 'Failed to load character' });
    }
  },

  /**
   * 保存角色数据
   */
  saveCharacter: async () => {
    const { character } = get();
    if (!character) return;

    try {
      // 同时保存到 IndexedDB 和 localStorage
      await dbOps.saveCharacterState(character);
      persistence.save(CHARACTER_STORAGE_KEY, character);
    } catch (error) {
      console.error('Failed to save character:', error);
      set({ error: 'Failed to save character' });
    }
  },

  /**
   * 更新角色状态
   */
  updateCharacter: (updates: Partial<CharacterState>) => {
    const { character } = get();
    if (!character) return;

    const updated = {
      ...character,
      ...updates,
      updatedAt: new Date()
    };

    // 重新计算心情
    if (updates.hunger !== undefined || updates.happiness !== undefined || updates.energy !== undefined) {
      updated.mood = get().calculateMood(updated);
    }

    set({ character: updated });
    get().saveCharacter();
  },

  /**
   * 初始化新角色
   */
  initializeCharacter: async (name: string) => {
    const newCharacter: CharacterState = {
      id: `char_${Date.now()}`,
      name,
      mood: 'happy',
      level: 1,
      experience: 0,
      hunger: 20,
      happiness: 70,
      energy: 80,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    set({ character: newCharacter });
    await get().saveCharacter();
  },

  /**
   * 投喂
   */
  feed: async () => {
    const { character } = get();
    if (!character) return;

    await get().interact('feed', {
      hunger: -30,
      happiness: 10,
      experience: 5
    });
  },

  /**
   * 玩耍
   */
  play: async () => {
    const { character } = get();
    if (!character) return;

    await get().interact('play', {
      happiness: 20,
      energy: -15,
      experience: 10
    });
  },

  /**
   * 休息
   */
  rest: async () => {
    const { character } = get();
    if (!character) return;

    await get().interact('rest', {
      energy: 30,
      hunger: 10,
      experience: 3
    });
  },

  /**
   * 通用互动方法
   */
  interact: async (type: InteractionRecord['type'], impact: InteractionRecord['impact']) => {
    const { character } = get();
    if (!character) return;

    // 创建互动记录
    const interaction: InteractionRecord = {
      id: `int_${Date.now()}`,
      characterId: character.id,
      userId: 'current_user', // 应该从用户状态获取
      type,
      impact,
      timestamp: new Date()
    };

    // 保存互动记录
    await dbOps.addInteraction(interaction);

    // 更新角色状态
    const updated = {
      ...character,
      hunger: Math.max(0, Math.min(100, character.hunger + (impact.hunger || 0))),
      happiness: Math.max(0, Math.min(100, character.happiness + (impact.happiness || 0))),
      energy: Math.max(0, Math.min(100, character.energy + (impact.energy || 0))),
      lastInteractionTime: new Date(),
      updatedAt: new Date()
    };

    // 计算心情
    updated.mood = get().calculateMood(updated);

    set({ character: updated });

    // 添加经验值
    if (impact.experience) {
      get().addExperience(impact.experience);
    }

    await get().saveCharacter();
  },

  /**
   * 基于时间更新状态
   */
  updateBasedOnTime: () => {
    const { character } = get();
    if (!character) return;

    const now = new Date();
    const lastUpdate = new Date(character.updatedAt);
    const hoursSinceUpdate = (now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60);

    if (hoursSinceUpdate > 0.1) { // 至少6分钟
      const updated = get().applyDecay(character, hoursSinceUpdate);
      set({ character: updated });
      get().saveCharacter();
    }
  },

  /**
   * 启动自动更新
   */
  startAutoUpdate: () => {
    if (autoUpdateInterval) return;

    // 每5分钟更新一次
    autoUpdateInterval = setInterval(() => {
      get().updateBasedOnTime();
    }, 5 * 60 * 1000);
  },

  /**
   * 停止自动更新
   */
  stopAutoUpdate: () => {
    if (autoUpdateInterval) {
      clearInterval(autoUpdateInterval);
      autoUpdateInterval = null;
    }
  }
}));

import { useState, useCallback, useMemo } from 'react';
import { Interaction, CharacterReaction, InteractionCooldown } from '../types';

// 互动冷却时间配置（毫秒）
const COOLDOWN_CONFIG: Record<'pet' | 'stroke' | 'play', number> = {
  pet: 3000,      // 摸头 3 秒冷却
  stroke: 5000,   // 撸毛 5 秒冷却
  play: 10000,    // 玩耍 10 秒冷却
};

// 互动增加的亲密度
const INTIMACY_GAIN: Record<'pet' | 'stroke' | 'play' | 'feed', number> = {
  pet: 1,
  stroke: 2,
  play: 3,
  feed: 5,
};

// 互动对应的角色反应
const REACTION_MAP: Record<'pet' | 'stroke' | 'play' | 'feed', CharacterReaction> = {
  pet: { emotion: 'happy', intensity: 2, animation: 'bounce' },
  stroke: { emotion: 'content', intensity: 3, animation: 'wiggle' },
  play: { emotion: 'excited', intensity: 4, animation: 'jump' },
  feed: { emotion: 'love', intensity: 5, animation: 'heart' },
};

interface UseInteractionReturn {
  // 状态
  interactions: Interaction[];
  cooldowns: Map<'pet' | 'stroke' | 'play', InteractionCooldown>;
  totalIntimacy: number;
  
  // 方法
  triggerInteraction: (type: 'pet' | 'stroke' | 'play', userId: string) => Interaction | null;
  isOnCooldown: (type: 'pet' | 'stroke' | 'play') => boolean;
  getRemainingCooldown: (type: 'pet' | 'stroke' | 'play') => number;
  getInteractionHistory: (limit?: number) => Interaction[];
  clearHistory: () => void;
}

export const useInteraction = (): UseInteractionReturn => {
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [cooldowns, setCooldowns] = useState<Map<'pet' | 'stroke' | 'play', InteractionCooldown>>(new Map());

  // 计算总亲密度
  const totalIntimacy = useMemo(() => {
    return interactions.reduce((total, interaction) => {
      return total + INTIMACY_GAIN[interaction.type];
    }, 0);
  }, [interactions]);

  // 检查是否在冷却中
  const isOnCooldown = useCallback((type: 'pet' | 'stroke' | 'play'): boolean => {
    const cooldown = cooldowns.get(type);
    if (!cooldown) return false;
    
    const now = new Date();
    const elapsed = now.getTime() - cooldown.lastUsed.getTime();
    return elapsed < cooldown.cooldownMs;
  }, [cooldowns]);

  // 获取剩余冷却时间（毫秒）
  const getRemainingCooldown = useCallback((type: 'pet' | 'stroke' | 'play'): number => {
    const cooldown = cooldowns.get(type);
    if (!cooldown) return 0;
    
    const now = new Date();
    const elapsed = now.getTime() - cooldown.lastUsed.getTime();
    const remaining = cooldown.cooldownMs - elapsed;
    return Math.max(0, remaining);
  }, [cooldowns]);

  // 触发互动
  const triggerInteraction = useCallback((
    type: 'pet' | 'stroke' | 'play',
    userId: string
  ): Interaction | null => {
    // 检查冷却
    if (isOnCooldown(type)) {
      return null;
    }

    // 创建互动记录
    const interaction: Interaction = {
      id: `interaction-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      userId,
      timestamp: new Date(),
      characterReaction: { ...REACTION_MAP[type] },
    };

    // 更新互动历史
    setInteractions((prev) => [interaction, ...prev]);

    // 设置冷却
    setCooldowns((prev) => {
      const newCooldowns = new Map(prev);
      newCooldowns.set(type, {
        type,
        lastUsed: new Date(),
        cooldownMs: COOLDOWN_CONFIG[type],
      });
      return newCooldowns;
    });

    return interaction;
  }, [isOnCooldown]);

  // 获取互动历史
  const getInteractionHistory = useCallback((limit: number = 20): Interaction[] => {
    return interactions.slice(0, limit);
  }, [interactions]);

  // 清除历史
  const clearHistory = useCallback(() => {
    setInteractions([]);
    setCooldowns(new Map());
  }, []);

  return {
    interactions,
    cooldowns,
    totalIntimacy,
    triggerInteraction,
    isOnCooldown,
    getRemainingCooldown,
    getInteractionHistory,
    clearHistory,
  };
};

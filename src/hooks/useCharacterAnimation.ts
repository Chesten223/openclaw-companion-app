import { useState, useEffect, useCallback, useRef } from 'react';

export type AnimationState = 'idle' | 'happy' | 'eating' | 'sleeping' | 'excited';

export interface CharacterAnimationConfig {
  autoSwitch: boolean;
  idleInterval: number; // ms
  blinkInterval: number; // ms
}

const DEFAULT_CONFIG: CharacterAnimationConfig = {
  autoSwitch: true,
  idleInterval: 3000,
  blinkInterval: 4000,
};

export const useCharacterAnimation = (
  initialState: AnimationState = 'idle',
  config: Partial<CharacterAnimationConfig> = {}
) => {
  const [animationState, setAnimationState] = useState<AnimationState>(initialState);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isReacting, setIsReacting] = useState(false);
  
  const configRef = useRef({ ...DEFAULT_CONFIG, ...config });
  const blinkTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 清除定时器
  const clearTimers = useCallback(() => {
    if (blinkTimerRef.current) {
      clearInterval(blinkTimerRef.current);
      blinkTimerRef.current = null;
    }
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  // 眨眼动画
  const startBlinking = useCallback(() => {
    if (blinkTimerRef.current) {
      clearInterval(blinkTimerRef.current);
    }

    blinkTimerRef.current = setInterval(() => {
      if (animationState !== 'sleeping') {
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 150);
      }
    }, configRef.current.blinkInterval + Math.random() * 2000);
  }, [animationState]);

  // 触发动画状态
  const triggerAnimation = useCallback((state: AnimationState, duration?: number) => {
    setAnimationState(state);
    setIsReacting(true);

    // 如果指定了持续时间，自动返回idle
    if (duration) {
      idleTimerRef.current = setTimeout(() => {
        setAnimationState('idle');
        setIsReacting(false);
      }, duration);
    }
  }, []);

  // 触发点击/触摸反应
  const triggerReaction = useCallback(() => {
    setIsReacting(true);
    const reactions: AnimationState[] = ['happy', 'excited'];
    const randomReaction = reactions[Math.floor(Math.random() * reactions.length)];
    
    triggerAnimation(randomReaction, 2000);
  }, [triggerAnimation]);

  // 立即停止动画并返回idle
  const resetToIdle = useCallback(() => {
    clearTimers();
    setAnimationState('idle');
    setIsReacting(false);
    startBlinking();
  }, [clearTimers, startBlinking]);

  // 监听动画状态变化
  useEffect(() => {
    if (configRef.current.autoSwitch && !isReacting) {
      startBlinking();
    }

    return () => {
      if (blinkTimerRef.current) {
        clearInterval(blinkTimerRef.current);
      }
    };
  }, [animationState, isReacting, startBlinking]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  return {
    animationState,
    isBlinking,
    isReacting,
    triggerAnimation,
    triggerReaction,
    resetToIdle,
    setAnimationState,
  };
};

import { useState, useEffect, useCallback } from 'react';
import { useInteraction } from '../hooks/useInteraction';
import { PetAnimation } from './PetAnimation';
import { Interaction, CharacterReaction } from '../types';

interface InteractionButtonProps {
  type: 'pet' | 'stroke' | 'play';
  label: string;
  icon: string;
  isOnCooldown: boolean;
  remainingCooldown: number;
  onClick: () => void;
}

const InteractionButton = ({
  type,
  label,
  icon,
  isOnCooldown,
  remainingCooldown,
  onClick,
}: InteractionButtonProps) => {
  const [displayTime, setDisplayTime] = useState(0);

  useEffect(() => {
    if (isOnCooldown && remainingCooldown > 0) {
      setDisplayTime(Math.ceil(remainingCooldown / 1000));
      const timer = setInterval(() => {
        setDisplayTime((prev) => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(timer);
    } else {
      setDisplayTime(0);
    }
  }, [isOnCooldown, remainingCooldown]);

  return (
    <button
      onClick={onClick}
      disabled={isOnCooldown}
      className={`interaction-button interaction-button--${type} ${isOnCooldown ? 'on-cooldown' : ''}`}
      title={isOnCooldown ? `冷却中: ${displayTime}秒` : label}
    >
      <span className="interaction-icon">{icon}</span>
      <span className="interaction-label">{label}</span>
      {isOnCooldown && (
        <span className="cooldown-overlay">
          <span className="cooldown-time">{displayTime}s</span>
        </span>
      )}
    </button>
  );
};

interface InteractionPanelProps {
  userId: string;
  onInteraction?: (interaction: Interaction) => void;
}

export const InteractionPanel = ({ userId, onInteraction }: InteractionPanelProps) => {
  const {
    triggerInteraction,
    isOnCooldown,
    getRemainingCooldown,
    totalIntimacy,
  } = useInteraction();

  const [currentReaction, setCurrentReaction] = useState<CharacterReaction | null>(null);
  const [showAnimation, setShowAnimation] = useState(false);

  const handleInteraction = useCallback((type: 'pet' | 'stroke' | 'play') => {
    const interaction = triggerInteraction(type, userId);
    if (interaction) {
      setCurrentReaction(interaction.characterReaction);
      setShowAnimation(true);
      
      // 通知父组件
      if (onInteraction) {
        onInteraction(interaction);
      }

      // 动画结束后隐藏
      setTimeout(() => {
        setShowAnimation(false);
      }, 1500);
    }
  }, [triggerInteraction, userId, onInteraction]);

  return (
    <div className="interaction-panel">
      <div className="intimacy-display">
        <span className="intimacy-icon">💕</span>
        <span className="intimacy-value">{totalIntimacy}</span>
      </div>

      <div className="interaction-buttons">
        <InteractionButton
          type="pet"
          label="摸摸"
          icon="👋"
          isOnCooldown={isOnCooldown('pet')}
          remainingCooldown={getRemainingCooldown('pet')}
          onClick={() => handleInteraction('pet')}
        />
        
        <InteractionButton
          type="stroke"
          label="撸毛"
          icon="🤚"
          isOnCooldown={isOnCooldown('stroke')}
          remainingCooldown={getRemainingCooldown('stroke')}
          onClick={() => handleInteraction('stroke')}
        />
        
        <InteractionButton
          type="play"
          label="玩耍"
          icon="🎾"
          isOnCooldown={isOnCooldown('play')}
          remainingCooldown={getRemainingCooldown('play')}
          onClick={() => handleInteraction('play')}
        />
      </div>

      {showAnimation && currentReaction && (
        <PetAnimation
          reaction={currentReaction}
          interactionType={currentReaction.animation as 'bounce' | 'wiggle' | 'jump' | 'heart'}
        />
      )}
    </div>
  );
};

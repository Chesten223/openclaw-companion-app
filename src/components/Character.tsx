import { useMemo } from 'react';
import { useCharacterAnimation } from '../hooks/useCharacterAnimation';
import type { AnimationState } from '../hooks/useCharacterAnimation';
import '../styles/character.css';

export interface CharacterProps {
  name?: string;
  level?: number;
  mood?: 'happy' | 'curious' | 'sleepy' | 'excited';
  onInteraction?: () => void;
  className?: string;
}

// 心情状态映射到动画状态
const moodToAnimationState = (mood: CharacterProps['mood']): AnimationState => {
  const mapping: Record<NonNullable<CharacterProps['mood']>, AnimationState> = {
    happy: 'happy',
    curious: 'idle',
    sleepy: 'sleeping',
    excited: 'excited',
  };
  return mapping[mood || 'curious'];
};

export const Character = ({
  name = '小星星',
  level = 1,
  mood = 'curious',
  onInteraction,
  className = '',
}: CharacterProps) => {
  const initialAnimationState = useMemo(() => moodToAnimationState(mood), [mood]);
  
  const {
    animationState,
    isBlinking,
    isReacting,
    triggerReaction,
  } = useCharacterAnimation(initialAnimationState);

  const handleClick = () => {
    triggerReaction();
    onInteraction?.();
  };

  const renderEyes = () => {
    const eyeClassName = `eye ${isBlinking ? 'blinking' : ''} ${animationState === 'sleeping' ? 'sleeping' : ''}`;
    
    return (
      <div className="eyes-container">
        <div className={eyeClassName} />
        <div className={eyeClassName} />
      </div>
    );
  };

  const renderMouth = () => {
    let mouthClassName = 'mouth';
    if (animationState === 'happy') mouthClassName += ' happy';
    if (animationState === 'excited') mouthClassName += ' excited';
    if (animationState === 'sleeping') mouthClassName += ' sleeping';
    
    return <div className={mouthClassName} />;
  };

  const renderBlush = () => (
    <>
      <div className="blush left" />
      <div className="blush right" />
    </>
  );

  const renderSleepZ = () => {
    if (animationState !== 'sleeping') return null;
    
    return (
      <>
        <div className="sleep-z">z</div>
        <div className="sleep-z">z</div>
        <div className="sleep-z">z</div>
      </>
    );
  };

  const bodyClassName = `character-body ${animationState} ${isReacting ? 'reacting' : ''} ${className}`.trim();

  return (
    <div className="character-container">
      <div className={bodyClassName} onClick={handleClick}>
        <div className="character-shape">
          {renderEyes()}
          {renderMouth()}
          {renderBlush()}
          {renderSleepZ()}
        </div>
      </div>
      
      <div className="character-info">
        <div className="character-name">{name}</div>
        <div className="character-level">Lv. {level}</div>
      </div>
    </div>
  );
};

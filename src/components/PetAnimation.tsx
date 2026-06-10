import { useEffect, useState, useMemo } from 'react';
import { CharacterReaction } from '../types';

interface Particle {
  id: number;
  x: number;
  y: number;
  type: 'heart' | 'star' | 'sparkle';
  size: number;
  delay: number;
}

interface PetAnimationProps {
  reaction: CharacterReaction;
  interactionType: 'bounce' | 'wiggle' | 'jump' | 'heart';
}

// 生成随机粒子
const generateParticles = (count: number, type: 'heart' | 'star' | 'sparkle'): Particle[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    type,
    size: 10 + Math.random() * 20,
    delay: Math.random() * 0.5,
  }));
};

export const PetAnimation = ({ reaction, interactionType }: PetAnimationProps) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [isVisible, setIsVisible] = useState(true);

  // 根据互动类型生成粒子
  const particleType = useMemo(() => {
    switch (interactionType) {
      case 'heart':
        return 'heart';
      case 'bounce':
      case 'jump':
        return 'star';
      case 'wiggle':
      default:
        return 'sparkle';
    }
  }, [interactionType]);

  // 粒子数量基于强度
  const particleCount = useMemo(() => {
    return reaction.intensity * 3 + 2; // 5-17 个粒子
  }, [reaction.intensity]);

  useEffect(() => {
    setParticles(generateParticles(particleCount, particleType));
    setIsVisible(true);

    // 动画结束后清除
    const timer = setTimeout(() => {
      setIsVisible(false);
      setParticles([]);
    }, 1500);

    return () => clearTimeout(timer);
  }, [particleCount, particleType]);

  if (!isVisible) return null;

  const getParticleEmoji = (type: 'heart' | 'star' | 'sparkle') => {
    switch (type) {
      case 'heart':
        return '❤️';
      case 'star':
        return '⭐';
      case 'sparkle':
        return '✨';
    }
  };

  return (
    <div className={`pet-animation pet-animation--${interactionType}`}>
      {/* 角色动画层 */}
      <div className={`character-animation character-animation--${interactionType}`}>
        <div className="character-body">
          {/* 动画强度影响缩放 */}
          <div 
            className="character-reaction"
            style={{
              transform: `scale(${1 + reaction.intensity * 0.1})`,
            }}
          >
            {reaction.emotion === 'happy' && '😊'}
            {reaction.emotion === 'love' && '🥰'}
            {reaction.emotion === 'excited' && '🤩'}
            {reaction.emotion === 'content' && '😌'}
          </div>
        </div>
      </div>

      {/* 粒子效果层 */}
      <div className="particles-container">
        {particles.map((particle) => (
          <span
            key={particle.id}
            className={`particle particle--${particle.type}`}
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              fontSize: `${particle.size}px`,
              animationDelay: `${particle.delay}s`,
            }}
          >
            {getParticleEmoji(particle.type)}
          </span>
        ))}
      </div>

      {/* 情绪指示器 */}
      <div className="emotion-indicator">
        <span className={`emotion emotion--${reaction.emotion}`}>
          {reaction.emotion === 'happy' && '开心!'}
          {reaction.emotion === 'love' && '好爱你~'}
          {reaction.emotion === 'excited' && '太棒了!'}
          {reaction.emotion === 'content' && '舒服~'}
        </span>
      </div>
    </div>
  );
};

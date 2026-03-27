import { useAppStore } from '../stores/useAppStore';

export const CharacterDisplay = () => {
  const character = useAppStore((state) => state.character);

  return (
    <div className="character-display">
      {/* TODO: 集成 Lottie 动画 */}
      <div className="character-placeholder">
        {character ? (
          <>
            <div className="character-avatar">
              <span role="img" aria-label="character">
                {character.mood === 'happy' && '😊'}
                {character.mood === 'curious' && '🤔'}
                {character.mood === 'sleepy' && '😴'}
                {character.mood === 'excited' && '🤩'}
              </span>
            </div>
            <div className="character-name">{character.name}</div>
            <div className="character-level">Lv. {character.level}</div>
          </>
        ) : (
          <div className="no-character">还未创建角色</div>
        )}
      </div>
    </div>
  );
};

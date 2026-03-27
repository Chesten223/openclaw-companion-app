import { Feed } from '../types';

interface TimelineItemProps {
  feed: Feed;
}

export const TimelineItem = ({ feed }: TimelineItemProps) => {
  const date = new Date(feed.createdAt);
  const dateStr = date.toLocaleDateString('zh-CN', {
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="timeline-item">
      <div className="timeline-item-header">
        <span className="timeline-item-icon">
          {feed.type === 'photo' ? '📷' : '✍️'}
        </span>
        <span className="timeline-item-date">{dateStr}</span>
      </div>
      
      {feed.type === 'photo' ? (
        <div className="timeline-item-content photo">
          <img src={feed.content} alt="Feed" className="feed-image" />
          {feed.caption && <p className="feed-caption">{feed.caption}</p>}
        </div>
      ) : (
        <div className="timeline-item-content text">
          <p>{feed.content}</p>
        </div>
      )}
      
      {feed.characterReaction && (
        <div className="character-reaction">
          <span className="reaction-icon">
            {feed.characterReaction.emotion === 'happy' && '😊'}
            {feed.characterReaction.emotion === 'curious' && '🤔'}
            {feed.characterReaction.emotion === 'sleepy' && '😴'}
            {feed.characterReaction.emotion === 'excited' && '🤩'}
          </span>
        </div>
      )}
    </div>
  );
};

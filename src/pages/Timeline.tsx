import { useEffect, useState } from 'react';
import { TimelineItem } from '../components/TimelineItem';
import { Feed } from '../types';
import { dbOps } from '../utils/db';

export const Timeline = () => {
  const [feeds, setFeeds] = useState<Feed[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFeeds();
  }, []);

  const loadFeeds = async () => {
    try {
      setLoading(true);
      const allFeeds = await dbOps.getAllFeeds();
      setFeeds(allFeeds);
    } catch (error) {
      console.error('加载时间线失败:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page timeline">
      <header className="timeline-header">
        <h1>时间线</h1>
        <button onClick={() => window.location.href = '/'} className="btn-back">
          返回
        </button>
      </header>

      <main className="timeline-main">
        {loading ? (
          <div className="loading">加载中...</div>
        ) : feeds.length === 0 ? (
          <div className="empty-state">
            <p>还没有投喂记录</p>
            <p>去投喂你的小家伙吧！</p>
            <button
              onClick={() => window.location.href = '/feed'}
              className="btn-primary"
            >
              开始投喂
            </button>
          </div>
        ) : (
          <div className="timeline-list">
            {feeds.map((feed) => (
              <TimelineItem key={feed.id} feed={feed} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

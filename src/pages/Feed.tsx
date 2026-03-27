import { useState } from 'react';
import { PhotoUpload } from '../components/PhotoUpload';
import { TextInput } from '../components/TextInput';
import { useAppStore } from '../stores/useAppStore';
import { dbOps } from '../utils/db';
import imageCompression from 'browser-image-compression';

type FeedType = 'photo' | 'text';

export const Feed = () => {
  const [feedType, setFeedType] = useState<FeedType | null>(null);
  const addFeed = useAppStore((state) => state.addFeed);

  const handlePhotoUpload = async (file: File, caption: string) => {
    try {
      // 压缩图片
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1920,
        useWebWorker: true
      };
      const compressedFile = await imageCompression(file, options);
      
      // 创建预览 URL（实际应用中应该上传到服务器）
      const content = URL.createObjectURL(compressedFile);
      
      const feed = {
        id: Date.now().toString(),
        userId: 'current-user-id', // TODO: 从 store 获取
        type: 'photo' as const,
        content,
        caption,
        createdAt: new Date(),
      };

      // 保存到 IndexedDB
      await dbOps.addFeed(feed);
      
      // 更新状态
      addFeed(feed);
      
      // 重置
      setFeedType(null);
      
      alert('投喂成功！');
    } catch (error) {
      console.error('图片处理失败:', error);
      alert('投喂失败，请重试');
    }
  };

  const handleTextInput = async (content: string) => {
    const feed = {
      id: Date.now().toString(),
      userId: 'current-user-id', // TODO: 从 store 获取
      type: 'text' as const,
      content,
      createdAt: new Date(),
    };

    // 保存到 IndexedDB
    await dbOps.addFeed(feed);
    
    // 更新状态
    addFeed(feed);
    
    // 重置
    setFeedType(null);
    
    alert('投喂成功！');
  };

  return (
    <div className="page feed">
      <header className="feed-header">
        <h1>投喂</h1>
        <button onClick={() => window.location.href = '/'} className="btn-back">
          返回
        </button>
      </header>

      <main className="feed-main">
        {!feedType ? (
          <div className="feed-type-choice">
            <button onClick={() => setFeedType('photo')} className="feed-type-btn">
              <span className="icon">📷</span>
              <span>照片投喂</span>
            </button>
            <button onClick={() => setFeedType('text')} className="feed-type-btn">
              <span className="icon">✍️</span>
              <span>文字投喂</span>
            </button>
          </div>
        ) : (
          <>
            {feedType === 'photo' && (
              <PhotoUpload onUpload={handlePhotoUpload} />
            )}
            {feedType === 'text' && (
              <TextInput onSubmit={handleTextInput} />
            )}
            <button
              onClick={() => setFeedType(null)}
              className="btn-secondary"
            >
              返回
            </button>
          </>
        )}
      </main>
    </div>
  );
};

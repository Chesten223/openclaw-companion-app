export const FeedButton = () => {
  const handleFeed = () => {
    // 跳转到投喂流页面
    window.location.href = '/feed';
  };

  return (
    <button onClick={handleFeed} className="feed-button">
      <span className="icon">🍼</span>
      <span>投喂</span>
    </button>
  );
};

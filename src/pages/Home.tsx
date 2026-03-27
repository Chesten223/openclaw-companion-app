import { CharacterDisplay } from '../components/CharacterDisplay';
import { FeedButton } from '../components/FeedButton';
import { NavButton } from '../components/NavButton';

export const Home = () => {
  return (
    <div className="page home">
      <header className="home-header">
        <h1>我的小家伙</h1>
      </header>

      <main className="home-main">
        <CharacterDisplay />
        
        <div className="action-buttons">
          <FeedButton />
          <NavButton to="/timeline" icon="📖" label="时间线" />
          <NavButton to="/bind" icon="👥" label="绑定" />
        </div>
      </main>
    </div>
  );
};

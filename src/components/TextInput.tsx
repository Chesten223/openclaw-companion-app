import { useState } from 'react';

interface TextInputProps {
  onSubmit: (content: string) => void;
}

export const TextInput = ({ onSubmit }: TextInputProps) => {
  const [content, setContent] = useState('');

  const handleSubmit = () => {
    if (content.trim()) {
      onSubmit(content.trim());
      setContent('');
    }
  };

  return (
    <div className="text-input">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="和你的小家伙说点什么..."
        className="input-textarea"
        maxLength={500}
      />
      <div className="input-actions">
        <span className="char-count">{content.length}/500</span>
        <button
          onClick={handleSubmit}
          disabled={!content.trim()}
          className="btn-primary"
        >
          投喂
        </button>
      </div>
    </div>
  );
};

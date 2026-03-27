import { useState } from 'react';

interface InviteCodeInputProps {
  onSubmit: (code: string) => void;
}

export const InviteCodeInput = ({ onSubmit }: InviteCodeInputProps) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (code.length !== 6) {
      setError('请输入 6 位邀请码');
      return;
    }
    onSubmit(code.toUpperCase());
  };

  return (
    <div className="invite-code-input">
      <h2>输入邀请码</h2>
      <input
        type="text"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        placeholder="输入 6 位邀请码"
        maxLength={6}
        className="code-input"
      />
      {error && <div className="error">{error}</div>}
      <button onClick={handleSubmit} className="btn-primary">
        确认绑定
      </button>
    </div>
  );
};

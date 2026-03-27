import { useState } from 'react';

export const InviteCodeGenerator = () => {
  const [inviteCode, setInviteCode] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const generateCode = () => {
    // 生成 6 位邀请码
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    setInviteCode(code);
  };

  const copyCode = async () => {
    if (inviteCode) {
      await navigator.clipboard.writeText(inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="invite-code-generator">
      <h2>邀请你的伙伴</h2>
      {!inviteCode ? (
        <button onClick={generateCode} className="btn-primary">
          生成邀请码
        </button>
      ) : (
        <div className="code-display">
          <div className="code">{inviteCode}</div>
          <button onClick={copyCode} className="btn-secondary">
            {copied ? '已复制！' : '复制邀请码'}
          </button>
          <button onClick={generateCode} className="btn-text">
            重新生成
          </button>
        </div>
      )}
    </div>
  );
};

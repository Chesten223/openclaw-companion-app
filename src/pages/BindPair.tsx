import { useState } from 'react';
import { InviteCodeGenerator } from '../components/InviteCodeGenerator';
import { InviteCodeInput } from '../components/InviteCodeInput';
import { BindConfirm } from '../components/BindConfirm';

type BindStep = 'choice' | 'generate' | 'input' | 'confirm';

export const BindPair = () => {
  const [currentStep, setCurrentStep] = useState<BindStep>('choice');
  const [pendingPartner, setPendingPartner] = useState('');

  const handleCodeSubmit = (code: string) => {
    // TODO: 验证邀请码并获取伙伴信息
    setPendingPartner('伙伴用户'); // 临时占位
    setCurrentStep('confirm');
  };

  const handleConfirm = () => {
    // TODO: 完成绑定逻辑
    console.log('绑定完成');
    // 跳转到主界面
    window.location.href = '/';
  };

  const handleCancel = () => {
    setCurrentStep('choice');
    setPendingPartner('');
  };

  return (
    <div className="page bind-pair">
      <h1>双人绑定</h1>
      
      {currentStep === 'choice' && (
        <div className="bind-choice">
          <p>选择你的绑定方式</p>
          <button onClick={() => setCurrentStep('generate')} className="btn-primary">
            生成邀请码
          </button>
          <button onClick={() => setCurrentStep('input')} className="btn-secondary">
            输入邀请码
          </button>
        </div>
      )}

      {currentStep === 'generate' && (
        <InviteCodeGenerator />
      )}

      {currentStep === 'input' && (
        <InviteCodeInput onSubmit={handleCodeSubmit} />
      )}

      {currentStep === 'confirm' && (
        <BindConfirm
          partnerName={pendingPartner}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      )}
    </div>
  );
};

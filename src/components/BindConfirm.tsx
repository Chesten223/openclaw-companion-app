interface BindConfirmProps {
  partnerName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const BindConfirm = ({ partnerName, onConfirm, onCancel }: BindConfirmProps) => {
  return (
    <div className="bind-confirm">
      <h2>确认绑定</h2>
      <p>你将与 <strong>{partnerName}</strong> 共同抚养一个 AI 小家伙</p>
      <div className="actions">
        <button onClick={onConfirm} className="btn-primary">
          确认绑定
        </button>
        <button onClick={onCancel} className="btn-secondary">
          取消
        </button>
      </div>
    </div>
  );
};

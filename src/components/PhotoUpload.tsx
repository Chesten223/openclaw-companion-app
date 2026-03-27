import { useState, useRef } from 'react';

interface PhotoUploadProps {
  onUpload: (file: File, caption: string) => void;
}

export const PhotoUpload = ({ onUpload }: PhotoUploadProps) => {
  const [preview, setPreview] = useState<string>('');
  const [caption, setCaption] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 创建预览
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = () => {
    if (fileInputRef.current?.files?.[0]) {
      onUpload(fileInputRef.current.files[0], caption);
      // 重置
      setPreview('');
      setCaption('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="photo-upload">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="file-input"
      />
      
      {preview ? (
        <div className="upload-preview">
          <img src={preview} alt="Preview" className="preview-image" />
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="写点什么..."
            className="caption-input"
            maxLength={200}
          />
          <div className="preview-actions">
            <button onClick={handleUpload} className="btn-primary">
              投喂
            </button>
            <button
              onClick={() => {
                setPreview('');
                setCaption('');
              }}
              className="btn-secondary"
            >
              取消
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => fileInputRef.current?.click()}
          className="upload-trigger"
        >
          <span className="icon">📷</span>
          <span>上传照片</span>
        </button>
      )}
    </div>
  );
};

// 用户类型
export interface User {
  id: string;
  name: string;
  avatar?: string;
  partnerId?: string;
}

// 投喂记录类型
export interface Feed {
  id: string;
  userId: string;
  type: 'photo' | 'text';
  content: string; // 照片URL或文字内容
  caption?: string;
  createdAt: Date;
  characterReaction?: {
    emotion: string;
    animation?: string;
  };
}

// 角色状态类型
export interface CharacterState {
  id: string;
  name: string;
  mood: 'happy' | 'curious' | 'sleepy' | 'excited';
  level: number;
  lastFeedTime?: Date;
}

// 绑定码类型
export interface InviteCode {
  code: string;
  createdBy: string;
  status: 'pending' | 'accepted' | 'expired';
  createdAt: Date;
  expiresAt: Date;
}

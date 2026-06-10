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
  experience: number;
  hunger: number; // 0-100
  happiness: number; // 0-100
  energy: number; // 0-100
  lastFeedTime?: Date;
  lastInteractionTime?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// 互动记录类型
export interface InteractionRecord {
  id: string;
  characterId: string;
  userId: string;
  type: 'feed' | 'play' | 'rest' | 'chat' | 'pet';
  impact: {
    hunger?: number;
    happiness?: number;
    energy?: number;
    experience?: number;
  };
  timestamp: Date;
  metadata?: Record<string, any>;
}

// 用户设置类型
export interface UserSettings {
  id: string;
  userId: string;
  notifications: boolean;
  soundEnabled: boolean;
  autoSave: boolean;
  theme: 'light' | 'dark' | 'auto';
  language: string;
  updatedAt: Date;
}

// 关系数据类型
export interface RelationshipData {
  id: string;
  characterId: string;
  userId: string;
  intimacy: number; // 0-100
  trust: number; // 0-100
  totalInteractions: number;
  lastInteractionDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// 绑定码类型
export interface InviteCode {
  code: string;
  createdBy: string;
  status: 'pending' | 'accepted' | 'expired';
  createdAt: Date;
  expiresAt: Date;
}

// 互动类型
export interface Interaction {
  id: string;
  type: 'pet' | 'stroke' | 'play' | 'feed';
  userId: string;
  timestamp: Date;
  characterReaction: CharacterReaction;
}

// 角色反应类型
export interface CharacterReaction {
  emotion: 'happy' | 'love' | 'excited' | 'content';
  intensity: number; // 1-5
  animation: string;
}

// 互动冷却状态
export interface InteractionCooldown {
  type: 'pet' | 'stroke' | 'play';
  lastUsed: Date;
  cooldownMs: number;
}

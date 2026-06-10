# 状态管理文档

本文档详细描述 OpenClaw Companion App 的状态管理设计，包括 Store 结构、Actions、持久化策略和同步机制。

## 概述

应用使用 **Zustand** 作为状态管理解决方案。Zustand 是一个轻量级（~1KB）的状态管理库，具有以下优势：

- 无需 Provider 包裹
- 极简的 API
- 优秀的 TypeScript 支持
- 支持选择性订阅
- 内置持久化中间件

## Store 结构

Store 定义在 `src/stores/useAppStore.ts`：

```typescript
import { create } from 'zustand';
import { User, Feed, CharacterState } from '../types';

interface AppState {
  // ========== 状态字段 ==========
  
  // 用户状态
  currentUser: User | null;      // 当前登录用户
  partner: User | null;          // 绑定的伙伴
  
  // 角色状态
  character: CharacterState | null;  // AI 角色信息
  
  // 投喂记录
  feeds: Feed[];                 // 投喂时间线数组

  // ========== Actions ==========
  
  // 用户相关
  setCurrentUser: (user: User) => void;
  setPartner: (partner: User) => void;
  
  // 角色相关
  setCharacter: (character: CharacterState) => void;
  
  // 投喂相关
  addFeed: (feed: Feed) => void;
  
  // 绑定相关
  bindPartner: (inviteCode: string) => Promise<boolean>;
}

export const useAppStore = create<AppState>((set, get) => ({
  // ========== 初始状态 ==========
  currentUser: null,
  partner: null,
  character: null,
  feeds: [],

  // ========== Actions 实现 ==========
  
  setCurrentUser: (user) => set({ currentUser: user }),

  setPartner: (partner) => set({ partner }),

  setCharacter: (character) => set({ character }),

  addFeed: (feed) => set((state) => ({
    feeds: [feed, ...state.feeds]  // 新记录在前
  })),

  bindPartner: async (inviteCode: string) => {
    // TODO: 实现后端绑定逻辑
    return true;
  },
}));
```

## 状态字段详解

### currentUser

**类型**: `User | null`

**描述**: 当前登录用户的信息

```typescript
interface User {
  id: string;           // 用户唯一标识
  name: string;         // 用户昵称
  avatar?: string;      // 头像 URL（可选）
  partnerId?: string;   // 绑定伙伴的 ID（可选）
}
```

**使用场景**:
- 判断用户是否已登录
- 显示用户信息
- 关联投喂记录

### partner

**类型**: `User | null`

**描述**: 与当前用户绑定的伙伴信息

**使用场景**:
- 显示双人绑定状态
- 在时间线中区分投喂来源

### character

**类型**: `CharacterState | null`

**描述**: AI 角色的当前状态

```typescript
interface CharacterState {
  id: string;           // 角色唯一标识
  name: string;         // 角色名称
  mood: 'happy' | 'curious' | 'sleepy' | 'excited';  // 心情
  level: number;        // 等级
  lastFeedTime?: Date;  // 最后投喂时间
}
```

**使用场景**:
- 首页角色展示
- 根据心情显示不同动画
- 等级成长系统

### feeds

**类型**: `Feed[]`

**描述**: 投喂记录数组，按时间倒序排列

```typescript
interface Feed {
  id: string;           // 记录唯一标识
  userId: string;       // 投喂者 ID
  type: 'photo' | 'text';  // 投喂类型
  content: string;      // 内容（URL 或文字）
  caption?: string;     // 照片说明（可选）
  createdAt: Date;      // 创建时间
  characterReaction?: { // 角色反应（可选）
    emotion: string;
    animation?: string;
  };
}
```

**使用场景**:
- 时间线展示
- 统计投喂次数
- 角色成长计算

## Actions 详解

### setCurrentUser

**签名**: `(user: User) => void`

**描述**: 设置当前用户

**使用示例**:
```typescript
const setCurrentUser = useAppStore((state) => state.setCurrentUser);

// 登录成功后
setCurrentUser({
  id: 'user-123',
  name: '小明',
  avatar: '/avatars/xiaoming.jpg'
});
```

### setPartner

**签名**: `(partner: User) => void`

**描述**: 设置绑定伙伴

**使用示例**:
```typescript
const setPartner = useAppStore((state) => state.setPartner);

// 绑定成功后
setPartner({
  id: 'user-456',
  name: '小红',
  partnerId: 'user-123'
});
```

### setCharacter

**签名**: `(character: CharacterState) => void`

**描述**: 设置角色状态

**使用示例**:
```typescript
const setCharacter = useAppStore((state) => state.setCharacter);

// 创建或更新角色
setCharacter({
  id: 'char-001',
  name: '小星星',
  mood: 'happy',
  level: 5,
  lastFeedTime: new Date()
});
```

### addFeed

**签名**: `(feed: Feed) => void`

**描述**: 添加新的投喂记录到列表开头

**使用示例**:
```typescript
const addFeed = useAppStore((state) => state.addFeed);

// 投喂成功后
addFeed({
  id: Date.now().toString(),
  userId: 'user-123',
  type: 'photo',
  content: '/uploads/photo.jpg',
  caption: '今天的小家伙',
  createdAt: new Date(),
  characterReaction: {
    emotion: 'happy'
  }
});
```

### bindPartner

**签名**: `(inviteCode: string) => Promise<boolean>`

**描述**: 通过邀请码绑定伙伴

**使用示例**:
```typescript
const bindPartner = useAppStore((state) => state.bindPartner);

const handleBind = async () => {
  const success = await bindPartner('ABC123');
  if (success) {
    console.log('绑定成功');
  } else {
    console.log('绑定失败');
  }
};
```

## 持久化策略

### IndexedDB 集成

应用使用 **Dexie** 操作 IndexedDB 实现数据持久化。

**数据库结构** (`src/utils/db.ts`):

```typescript
class CompanionDatabase extends Dexie {
  feeds!: Table<Feed>;
  users!: Table<User>;

  constructor() {
    super('CompanionAppDB');
    this.version(1).stores({
      feeds: 'id, userId, createdAt',
      users: 'id, partnerId'
    });
  }
}

export const db = new CompanionDatabase();
```

### 持久化操作

```typescript
// 投喂记录操作
export const dbOps = {
  // 添加投喂记录
  async addFeed(feed: Feed) {
    return await db.feeds.add(feed);
  },

  // 获取用户的所有投喂
  async getFeeds(userId: string): Promise<Feed[]> {
    return await db.feeds
      .where('userId')
      .equals(userId)
      .reverse()
      .sortBy('createdAt');
  },

  // 获取所有投喂记录
  async getAllFeeds(): Promise<Feed[]> {
    return await db.feeds.reverse().sortBy('createdAt');
  },

  // 保存用户
  async saveUser(user: User) {
    return await db.users.put(user);
  },

  // 获取用户
  async getUser(userId: string): Promise<User | undefined> {
    return await db.users.get(userId);
  }
};
```

### Store 与 IndexedDB 同步

**写入流程**:

```typescript
// 在 Feed 页面中的实现
const handlePhotoUpload = async (file: File, caption: string) => {
  // 1. 创建 Feed 对象
  const feed = {
    id: Date.now().toString(),
    userId: 'current-user-id',
    type: 'photo',
    content: url,
    caption,
    createdAt: new Date(),
  };

  // 2. 持久化到 IndexedDB
  await dbOps.addFeed(feed);
  
  // 3. 更新 Store
  addFeed(feed);
};
```

**读取流程**:

```typescript
// 在 Timeline 页面中的实现
const loadFeeds = async () => {
  setLoading(true);
  
  try {
    // 从 IndexedDB 读取
    const allFeeds = await dbOps.getAllFeeds();
    
    // 更新本地状态
    setFeeds(allFeeds);
  } catch (error) {
    console.error('加载失败:', error);
  } finally {
    setLoading(false);
  }
};
```

## 状态同步机制

### 内存状态 vs 持久化状态

```
┌──────────────────────────────────────────────────────┐
│                    应用运行时                         │
│                                                      │
│  ┌─────────────┐              ┌─────────────┐       │
│  │   Zustand   │   页面加载   │  IndexedDB  │       │
│  │   Store     │ <─────────── │  (Dexie)    │       │
│  │  (内存)     │              │  (持久化)   │       │
│  └──────┬──────┘              └─────────────┘       │
│         │                                            │
│         │ 订阅                                       │
│         ▼                                            │
│  ┌─────────────┐                                     │
│  │ React 组件  │                                     │
│  └─────────────┘                                     │
│                                                      │
└──────────────────────────────────────────────────────┘
```

### 数据流原则

1. **读取**: 启动时/页面加载时从 IndexedDB 读取 → 写入 Store
2. **写入**: 操作时先写 IndexedDB → 再更新 Store
3. **展示**: 组件从 Store 订阅状态，不直接读取 IndexedDB

### 最佳实践

```typescript
// ✅ 好的做法：在页面组件中初始化数据
const Timeline = () => {
  const [feeds, setFeeds] = useState<Feed[]>([]);
  
  useEffect(() => {
    // 从 IndexedDB 加载数据
    loadFeeds();
  }, []);

  const loadFeeds = async () => {
    const data = await dbOps.getAllFeeds();
    setFeeds(data);
  };

  return <FeedList feeds={feeds} />;
};

// ❌ 避免：在组件渲染时直接读取 IndexedDB
const Timeline = () => {
  // 这会导致每次渲染都触发异步操作
  const feeds = await dbOps.getAllFeeds(); // 错误！
};
```

## 扩展 Store

### 添加新状态字段

1. 更新类型定义:

```typescript
interface AppState {
  // ... 现有字段
  
  // 新增
  notifications: Notification[];
}
```

2. 添加初始值:

```typescript
export const useAppStore = create<AppState>((set, get) => ({
  // ... 现有初始值
  notifications: [],
}));
```

3. 添加 Action:

```typescript
addNotification: (notification: Notification) => 
  set((state) => ({
    notifications: [...state.notifications, notification]
  })),
```

### 添加中间件

如果需要自动持久化到 localStorage:

```typescript
import { persist } from 'zustand/middleware';

export const useAppStore = create(
  persist<AppState>(
    (set, get) => ({
      // ... store 定义
    }),
    {
      name: 'companion-app-storage',
    }
  )
);
```

## 调试技巧

### 在控制台查看状态

```javascript
// 获取当前状态快照
console.log(useAppStore.getState());

// 订阅状态变化
useAppStore.subscribe((state) => {
  console.log('State changed:', state);
});
```

### React DevTools

Zustand 自动与 React DevTools 集成，可以查看状态变化历史。

## 未来改进

### 短期
- [ ] 实现后端同步
- [ ] 添加离线队列
- [ ] 优化大列表性能

### 中期
- [ ] 实时同步（WebSocket）
- [ ] 冲突解决策略
- [ ] 增量同步

### 长期
- [ ] 多设备同步
- [ ] 状态版本控制
- [ ] 时间旅行调试

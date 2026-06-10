# 架构设计文档

本文档描述 OpenClaw Companion App 的系统架构和关键设计决策。

## 整体架构

```
┌─────────────────────────────────────────────────────────┐
│                      用户界面层                          │
│  ┌───────┐  ┌───────┐  ┌───────┐  ┌───────┐           │
│  │ Home  │  │ Feed  │  │Timeline│  │BindPair│           │
│  └───┬───┘  └───┬───┘  └───┬───┘  └───┬───┘           │
│      │          │          │          │                 │
│  ┌───┴──────────┴──────────┴──────────┴───┐            │
│  │           可复用组件层                   │            │
│  │  CharacterDisplay, PhotoUpload, etc.   │            │
│  └────────────────┬────────────────────────┘            │
└─────────────────────┼───────────────────────────────────┘
                      │
┌─────────────────────┼───────────────────────────────────┐
│                状态管理层                               │
│  ┌──────────────────┴──────────────────┐               │
│  │         Zustand Store                │               │
│  │  ┌─────────────────────────────────┐│               │
│  │  │ currentUser | partner | feeds   ││               │
│  │  │ character | ...actions          ││               │
│  │  └─────────────────────────────────┘│               │
│  └──────────────────┬──────────────────┘               │
└─────────────────────┼───────────────────────────────────┘
                      │
┌─────────────────────┼───────────────────────────────────┐
│                数据持久层                               │
│  ┌──────────────────┴──────────────────┐               │
│  │      IndexedDB (Dexie)              │               │
│  │  ┌─────────────┐ ┌───────────────┐  │               │
│  │  │ feeds 表    │ │ users 表      │  │               │
│  │  └─────────────┘ └───────────────┘  │               │
│  └─────────────────────────────────────┘               │
└─────────────────────────────────────────────────────────┘
```

### 架构层次说明

1. **用户界面层** - 页面组件，处理路由和页面级逻辑
2. **可复用组件层** - 独立的 UI 组件，可组合复用
3. **状态管理层** - Zustand 集中管理应用状态
4. **数据持久层** - IndexedDB 实现本地数据存储

## 状态管理设计

### Store 结构

应用使用单一全局 Store，结构清晰：

```typescript
interface AppState {
  // 用户状态
  currentUser: User | null;      // 当前用户信息
  partner: User | null;          // 绑定的伙伴信息

  // 角色状态
  character: CharacterState | null;  // AI 角色状态

  // 投喂记录
  feeds: Feed[];                 // 投喂时间线

  // Actions
  setCurrentUser: (user: User) => void;
  setPartner: (partner: User) => void;
  setCharacter: (character: CharacterState) => void;
  addFeed: (feed: Feed) => void;
  bindPartner: (inviteCode: string) => Promise<boolean>;
}
```

### 设计原则

1. **单一数据源**：所有共享状态集中在 Store
2. **不可变更新**：使用 immer 或展开运算符
3. **选择性订阅**：组件只订阅需要的状态

## 数据流说明

### 投喂流程

```
用户操作 ──> PhotoUpload/TextInput 组件
              │
              ├── 图片压缩（如果是照片）
              │
              ▼
           Feed 页面处理
              │
              ├── 1. 创建 Feed 对象
              ├── 2. 保存到 IndexedDB
              ├── 3. 更新 Zustand Store
              │
              ▼
           UI 自动更新
              │
              ├── CharacterDisplay 显示反应
              └── Timeline 显示新记录
```

### 绑定流程

```
BindPair 页面
    │
    ├── [生成邀请码]
    │       │
    │       ▼
    │   InviteCodeGenerator 生成 6 位码
    │       │
    │       ▼
    │   分享给伙伴
    │
    └── [输入邀请码]
            │
            ▼
        InviteCodeInput 验证
            │
            ▼
        BindConfirm 确认
            │
            ▼
        更新 Store (partner)
            │
            ▼
        保存到 IndexedDB
```

### 数据同步机制

```
┌─────────────┐     ┌─────────────┐
│ Zustand     │────>│ IndexedDB   │
│ (内存状态)  │ <───│ (持久化)    │
└─────────────┘     └─────────────┘
       │
       │ 订阅
       ▼
┌─────────────┐
│ React 组件  │
└─────────────┘
```

**写入流程**：
1. 组件调用 Action
2. Action 更新 Store 状态
3. Action 同步写入 IndexedDB
4. React 自动重渲染

**读取流程**：
1. 页面加载时从 IndexedDB 读取
2. 写入 Store 初始化状态
3. 后续操作直接使用 Store

## 组件层级结构

```
App
├── BrowserRouter
│   ├── Home (首页)
│   │   ├── CharacterDisplay (角色展示)
│   │   ├── FeedButton (投喂入口)
│   │   └── NavButton × 2 (导航按钮)
│   │
│   ├── Feed (投喂页)
│   │   ├── PhotoUpload (照片上传)
│   │   │   └── [预览模式]
│   │   │       ├── img (预览图)
│   │   │       └── textarea (说明文字)
│   │   └── TextInput (文字输入)
│   │       └── textarea
│   │
│   ├── Timeline (时间线)
│   │   └── TimelineItem × N (投喂记录)
│   │       ├── [照片类型]
│   │       │   ├── img
│   │       │   └── p.caption
│   │       └── [文字类型]
│   │           └── p.content
│   │
│   └── BindPair (绑定页)
│       ├── InviteCodeGenerator (生成邀请码)
│       ├── InviteCodeInput (输入邀请码)
│       └── BindConfirm (确认绑定)
```

## 关键设计决策

### 1. 为什么选择 Zustand？

**理由**：
- 轻量（~1KB），无样板代码
- 不需要 Context Provider 包裹
- 支持选择性订阅，避免不必要的重渲染
- TypeScript 支持良好

**对比 Redux**：
```typescript
// Redux: 需要 action, reducer, dispatch
dispatch({ type: 'ADD_FEED', payload: feed });

// Zustand: 直接调用函数
addFeed(feed);
```

### 2. 为什么使用 IndexedDB？

**理由**：
- 浏览器原生支持，容量大（~50MB+）
- 支持复杂查询和索引
- 异步 API，不阻塞主线程
- Dexie 提供友好的 Promise 封装

**对比 localStorage**：
- localStorage 同步操作，可能阻塞
- 容量限制 ~5MB
- 只能存储字符串

### 3. 为什么使用 PWA？

**理由**：
- 可安装到主屏幕，类原生体验
- 离线访问支持
- 资源缓存，提升加载速度
- 符合移动优先的设计理念

### 4. 图片压缩策略

**配置**：
```typescript
const options = {
  maxSizeMB: 1,              // 最大 1MB
  maxWidthOrHeight: 1920,    // 最大边长 1920px
  useWebWorker: true         // 使用 Web Worker 避免阻塞
};
```

**原因**：
- 减少存储空间占用
- 加快上传和加载速度
- 移动端网络优化

### 5. 路由设计

采用 SPA 路由（React Router），而非多页面：

```
/           → Home (主页)
/feed       → Feed (投喂)
/timeline   → Timeline (时间线)
/bind       → BindPair (绑定)
```

**好处**：
- 页面切换流畅，无白屏
- 共享应用状态
- 更好的用户体验

## 性能优化

### 1. 组件级优化

```typescript
// 使用选择器避免不必要的重渲染
const character = useAppStore((state) => state.character);
// 而不是
const { character } = useAppStore();
```

### 2. 图片懒加载

时间线中的图片应实现懒加载（TODO）：
```typescript
<img loading="lazy" src={feed.content} />
```

### 3. 虚拟列表

对于长列表，考虑使用虚拟滚动（TODO）。

## 扩展计划

### 短期
- [ ] 后端 API 集成
- [ ] 实时同步（WebSocket）
- [ ] 用户认证

### 中期
- [ ] 推送通知
- [ ] 更多角色动画
- [ ] 角色成长系统

### 长期
- [ ] 多角色支持
- [ ] 社交功能
- [ ] AI 对话能力

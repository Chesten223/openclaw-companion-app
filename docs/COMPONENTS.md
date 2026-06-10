# 组件文档

本文档详细描述 OpenClaw Companion App 的所有组件、Props 接口和使用方法。

## 组件概览

| 组件 | 类型 | 职责 | 文件 |
|------|------|------|------|
| CharacterDisplay | 展示 | 显示 AI 角色状态 | `components/CharacterDisplay.tsx` |
| PhotoUpload | 交互 | 照片选择和上传 | `components/PhotoUpload.tsx` |
| TextInput | 交互 | 文字输入和提交 | `components/TextInput.tsx` |
| FeedButton | 导航 | 投喂入口按钮 | `components/FeedButton.tsx` |
| NavButton | 导航 | 通用导航按钮 | `components/NavButton.tsx` |
| TimelineItem | 展示 | 时间线单条记录 | `components/TimelineItem.tsx` |
| InviteCodeGenerator | 交互 | 生成邀请码 | `components/InviteCodeGenerator.tsx` |
| InviteCodeInput | 交互 | 输入邀请码 | `components/InviteCodeInput.tsx` |
| BindConfirm | 交互 | 绑定确认对话框 | `components/BindConfirm.tsx` |

---

## 页面组件

### Home

**文件**: `pages/Home.tsx`

**职责**: 应用主页面，展示角色和主要操作入口

**使用**:
```tsx
import { Home } from './pages/Home';

<Route path="/" element={<Home />} />
```

**结构**:
```tsx
<div className="page home">
  <header>标题</header>
  <main>
    <CharacterDisplay />
    <div className="action-buttons">
      <FeedButton />
      <NavButton to="/timeline" />
      <NavButton to="/bind" />
    </div>
  </main>
</div>
```

---

### Feed

**文件**: `pages/Feed.tsx`

**职责**: 投喂页面，处理照片和文字投喂

**状态**:
- `feedType`: `'photo' | 'text' | null` - 当前选择的投喂类型

**使用**:
```tsx
import { Feed } from './pages/Feed';

<Route path="/feed" element={<Feed />} />
```

---

### Timeline

**文件**: `pages/Timeline.tsx`

**职责**: 展示所有投喂记录的时间线

**状态**:
- `feeds`: `Feed[]` - 投喂记录列表
- `loading`: `boolean` - 加载状态

**使用**:
```tsx
import { Timeline } from './pages/Timeline';

<Route path="/timeline" element={<Timeline />} />
```

---

### BindPair

**文件**: `pages/BindPair.tsx`

**职责**: 双人绑定流程页面

**状态**:
- `currentStep`: `'choice' | 'generate' | 'input' | 'confirm'`
- `pendingPartner`: `string` - 待确认的伙伴名称

**使用**:
```tsx
import { BindPair } from './pages/BindPair';

<Route path="/bind" element={<BindPair />} />
```

---

## 可复用组件

### CharacterDisplay

**文件**: `components/CharacterDisplay.tsx`

**职责**: 显示 AI 角色的当前状态和心情

**Props**: 无

**状态订阅**:
```tsx
const character = useAppStore((state) => state.character);
```

**使用示例**:
```tsx
import { CharacterDisplay } from '../components/CharacterDisplay';

<CharacterDisplay />
```

**渲染逻辑**:
- 如果 `character` 存在：显示角色 emoji、名称和等级
- 如果不存在：显示"还未创建角色"提示

**心情映射**:
```typescript
happy   → 😊
curious → 🤔
sleepy  → 😴
excited → 🤩
```

---

### PhotoUpload

**文件**: `components/PhotoUpload.tsx`

**职责**: 处理照片选择、预览和上传

**Props**:
```typescript
interface PhotoUploadProps {
  onUpload: (file: File, caption: string) => void;
}
```

**状态**:
- `preview`: `string` - 图片预览 Data URL
- `caption`: `string` - 图片说明文字

**使用示例**:
```tsx
import { PhotoUpload } from '../components/PhotoUpload';

const handleUpload = async (file: File, caption: string) => {
  // 处理上传逻辑
  console.log('上传文件:', file.name);
  console.log('说明:', caption);
};

<PhotoUpload onUpload={handleUpload} />
```

**工作流程**:
1. 点击按钮触发文件选择
2. 选择图片后显示预览
3. 可选填写说明文字（最多 200 字）
4. 点击"投喂"调用 `onUpload`
5. 或点击"取消"重置

---

### TextInput

**文件**: `components/TextInput.tsx`

**职责**: 文字投喂输入框

**Props**:
```typescript
interface TextInputProps {
  onSubmit: (content: string) => void;
}
```

**状态**:
- `content`: `string` - 输入的文字内容

**使用示例**:
```tsx
import { TextInput } from '../components/TextInput';

const handleSubmit = (content: string) => {
  console.log('提交内容:', content);
};

<TextInput onSubmit={handleSubmit} />
```

**限制**:
- 最多 500 字符
- 空白内容禁用提交按钮

---

### FeedButton

**文件**: `components/FeedButton.tsx`

**职责**: 投喂入口按钮，导航到投喂页面

**Props**: 无

**使用示例**:
```tsx
import { FeedButton } from '../components/FeedButton';

<FeedButton />
```

**行为**: 点击后跳转到 `/feed`

---

### NavButton

**文件**: `components/NavButton.tsx`

**职责**: 通用导航按钮

**Props**:
```typescript
interface NavButtonProps {
  to: string;    // 目标路由
  icon: string;  // 图标（emoji）
  label: string; // 按钮文字
}
```

**使用示例**:
```tsx
import { NavButton } from '../components/NavButton';

<NavButton to="/timeline" icon="📖" label="时间线" />
<NavButton to="/bind" icon="👥" label="绑定" />
```

---

### TimelineItem

**文件**: `components/TimelineItem.tsx`

**职责**: 展示单条投喂记录

**Props**:
```typescript
interface TimelineItemProps {
  feed: Feed;  // 投喂记录数据
}
```

**Feed 类型**:
```typescript
interface Feed {
  id: string;
  userId: string;
  type: 'photo' | 'text';
  content: string;
  caption?: string;
  createdAt: Date;
  characterReaction?: {
    emotion: string;
    animation?: string;
  };
}
```

**使用示例**:
```tsx
import { TimelineItem } from '../components/TimelineItem';

const feed: Feed = {
  id: '1',
  userId: 'user-1',
  type: 'photo',
  content: '/path/to/image.jpg',
  caption: '今天的小家伙',
  createdAt: new Date(),
};

<TimelineItem feed={feed} />
```

**渲染内容**:
- 投喂类型图标（📷 或 ✍️）
- 时间戳（格式化为中文日期）
- 内容区域：
  - 照片类型：图片 + 可选说明
  - 文字类型：纯文字
- 角色反应（如果有）

---

### InviteCodeGenerator

**文件**: `components/InviteCodeGenerator.tsx`

**职责**: 生成和分享邀请码

**Props**: 无

**状态**:
- `inviteCode`: `string` - 生成的邀请码
- `copied`: `boolean` - 是否已复制

**使用示例**:
```tsx
import { InviteCodeGenerator } from '../components/InviteCodeGenerator';

<InviteCodeGenerator />
```

**功能**:
- 生成 6 位大写字母数字混合码
- 支持复制到剪贴板
- 支持重新生成

---

### InviteCodeInput

**文件**: `components/InviteCodeInput.tsx`

**职责**: 输入和验证邀请码

**Props**:
```typescript
interface InviteCodeInputProps {
  onSubmit: (code: string) => void;
}
```

**状态**:
- `code`: `string` - 用户输入的邀请码
- `error`: `string` - 错误提示

**使用示例**:
```tsx
import { InviteCodeInput } from '../components/InviteCodeInput';

const handleSubmit = (code: string) => {
  console.log('提交邀请码:', code);
  // 验证并处理绑定逻辑
};

<InviteCodeInput onSubmit={handleSubmit} />
```

**验证规则**:
- 必须为 6 位
- 自动转换为大写

---

### BindConfirm

**文件**: `components/BindConfirm.tsx`

**职责**: 绑定确认对话框

**Props**:
```typescript
interface BindConfirmProps {
  partnerName: string;     // 伙伴名称
  onConfirm: () => void;   // 确认回调
  onCancel: () => void;    // 取消回调
}
```

**使用示例**:
```tsx
import { BindConfirm } from '../components/BindConfirm';

<BindConfirm
  partnerName="小明"
  onConfirm={() => console.log('确认绑定')}
  onCancel={() => console.log('取消绑定')}
/>
```

---

## 组件间通信

### 状态提升模式

组件通过 Zustand Store 共享状态：

```
┌─────────────┐
│   Feed 页面  │
└──────┬──────┘
       │ 调用 addFeed
       ▼
┌─────────────┐     订阅      ┌─────────────┐
│   Store     │ ────────────> │ Timeline 页面│
│  (feeds)    │               │  (自动更新)  │
└─────────────┘               └─────────────┘
```

### 回调模式

父子组件通过 props 传递回调：

```tsx
// 父组件
const Feed = () => {
  const handlePhotoUpload = (file: File, caption: string) => {
    // 处理上传
  };

  return <PhotoUpload onUpload={handlePhotoUpload} />;
};

// 子组件
const PhotoUpload = ({ onUpload }: PhotoUploadProps) => {
  const handleUpload = () => {
    if (file) {
      onUpload(file, caption);
    }
  };
  // ...
};
```

### 路由导航

使用 React Router 进行页面间导航：

```tsx
// 声明式
<NavButton to="/timeline" />

// 编程式
const navigate = useNavigate();
navigate('/feed');
```

---

## 最佳实践

### 1. 保持组件纯净

```tsx
// ✅ 好的做法：组件只关心渲染
const TimelineItem = ({ feed }: TimelineItemProps) => {
  return <div>...</div>;
};

// ❌ 避免：组件内部直接操作全局状态
const TimelineItem = ({ feed }: TimelineItemProps) => {
  useAppStore.getState().addFeed(feed); // 不要这样做
  return <div>...</div>;
};
```

### 2. 选择性订阅

```tsx
// ✅ 好的做法：只订阅需要的状态
const character = useAppStore((state) => state.character);

// ❌ 避免：订阅整个 store
const store = useAppStore();
const character = store.character;
```

### 3. Props 类型完整

```tsx
// ✅ 好的做法：完整的类型定义
interface PhotoUploadProps {
  onUpload: (file: File, caption: string) => void;
}

// ❌ 避免：使用 any
interface PhotoUploadProps {
  onUpload: any;
}
```

### 4. 条件渲染清晰

```tsx
// ✅ 好的做法
{loading ? (
  <Loading />
) : feeds.length === 0 ? (
  <EmptyState />
) : (
  <FeedList feeds={feeds} />
)}
```

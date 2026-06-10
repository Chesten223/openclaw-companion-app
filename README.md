# OpenClaw Companion App

> 双人共养 AI 小家伙 - 让爱与陪伴跨越距离

## 项目介绍

OpenClaw Companion App 是一个创新的移动端 Web 应用，让两个人可以共同抚养一个 AI 虚拟角色（"小家伙"）。通过照片和文字"投喂"，双方可以共同见证小家伙的成长，建立独特的情感连接。

### 核心理念

- **共同陪伴**：两人一起参与，分享成长点滴
- **简单互动**：通过投喂照片或文字与角色互动
- **情感记录**：时间线记录所有美好瞬间
- **随时可访问**：PWA 支持，可安装到手机主屏幕

## 技术栈

### 前端框架
- **React 19** - 最新的 React 版本，支持并发渲染
- **TypeScript 5.9** - 类型安全，提升开发体验
- **Vite 8** - 极速开发服务器和构建工具

### 状态管理
- **Zustand 5** - 轻量级状态管理，简单直观
- **Dexie 4** - IndexedDB 封装，本地数据持久化

### UI 和交互
- **React Router 7** - 客户端路由
- **Lottie React** - 高质量动画支持
- **browser-image-compression** - 图片压缩处理

### 工具链
- **ESLint 9** - 代码质量检查
- **TypeScript ESLint** - TypeScript 专用 lint 规则
- **vite-plugin-pwa** - PWA 支持

## 快速开始

### 环境要求

- Node.js >= 18
- pnpm / npm / yarn

### 安装依赖

```bash
# 使用 pnpm（推荐）
pnpm install

# 或使用 npm
npm install
```

### 开发模式

```bash
pnpm dev
# 或
npm run dev
```

应用将在 `http://localhost:5173` 启动。

### 构建生产版本

```bash
pnpm build
# 或
npm run build
```

构建产物将输出到 `dist/` 目录。

### 预览生产构建

```bash
pnpm preview
# 或
npm run preview
```

## 项目结构

```
openclaw-companion-app/
├── docs/                    # 项目文档
│   ├── ARCHITECTURE.md      # 架构设计
│   ├── COMPONENTS.md        # 组件文档
│   ├── STATE_MANAGEMENT.md  # 状态管理
│   └── CONTRIBUTING.md      # 贡献指南
├── public/                  # 静态资源
├── src/
│   ├── components/          # 可复用组件
│   │   ├── BindConfirm.tsx
│   │   ├── CharacterDisplay.tsx
│   │   ├── FeedButton.tsx
│   │   ├── InviteCodeGenerator.tsx
│   │   ├── InviteCodeInput.tsx
│   │   ├── NavButton.tsx
│   │   ├── PhotoUpload.tsx
│   │   ├── TextInput.tsx
│   │   └── TimelineItem.tsx
│   ├── pages/               # 页面组件
│   │   ├── Home.tsx
│   │   ├── BindPair.tsx
│   │   ├── Feed.tsx
│   │   └── Timeline.tsx
│   ├── stores/              # Zustand 状态管理
│   │   └── useAppStore.ts
│   ├── types/               # TypeScript 类型定义
│   │   └── index.ts
│   ├── utils/               # 工具函数
│   │   └── db.ts            # IndexedDB 操作
│   ├── App.css              # 全局样式
│   ├── App.tsx              # 根组件
│   └── main.tsx             # 应用入口
├── eslint.config.js         # ESLint 配置
├── package.json
├── tsconfig.json
└── vite.config.ts           # Vite 配置（含 PWA）
```

## 开发指南

### 代码规范

项目使用 ESLint 进行代码检查：

```bash
pnpm lint
```

### 类型检查

TypeScript 严格模式已启用，建议使用 VS Code 并安装推荐扩展。

### 组件开发原则

1. **单一职责**：每个组件只做一件事
2. **Props 类型化**：所有 props 必须有 TypeScript 类型定义
3. **状态提升**：共享状态放在 Zustand store
4. **本地优先**：用户数据优先存储在 IndexedDB

### 添加新页面

1. 在 `src/pages/` 创建页面组件
2. 在 `src/App.tsx` 添加路由
3. 如需状态，在 `src/stores/useAppStore.ts` 添加

### 添加新组件

1. 在 `src/components/` 创建组件文件
2. 定义 Props 接口
3. 导出组件

## 构建和部署

### 构建优化

Vite 自动进行以下优化：
- 代码分割
- Tree shaking
- 资源压缩
- CSS 代码分割

### PWA 特性

应用已配置 PWA 支持：
- 离线访问
- 可安装到主屏幕
- 资源缓存策略

PWA manifest 配置位于 `vite.config.ts`。

### 部署到静态托管

```bash
# 构建
pnpm build

# dist/ 目录可直接部署到：
# - Vercel
# - Netlify
# - Cloudflare Pages
# - GitHub Pages
# - 任何静态文件服务器
```

### 环境变量

创建 `.env.local` 文件配置环境变量：

```bash
# API 端点（如果有）
VITE_API_URL=https://api.example.com
```

## 文档索引

- [架构设计](./docs/ARCHITECTURE.md) - 系统架构和数据流
- [组件文档](./docs/COMPONENTS.md) - 所有组件的详细说明
- [状态管理](./docs/STATE_MANAGEMENT.md) - Store 结构和使用方法
- [贡献指南](./docs/CONTRIBUTING.md) - 如何参与开发

## 许可证

MIT License

---

Made with ❤️ for OpenClaw

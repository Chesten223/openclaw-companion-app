# 贡献指南

感谢你对 OpenClaw Companion App 的关注！本文档将帮助你了解如何参与项目开发。

## 目录

- [行为准则](#行为准则)
- [如何贡献](#如何贡献)
- [开发环境设置](#开发环境设置)
- [代码规范](#代码规范)
- [提交信息格式](#提交信息格式)
- [Pull Request 流程](#pull-request-流程)
- [测试要求](#测试要求)
- [问题反馈](#问题反馈)

---

## 行为准则

### 我们的承诺

为了营造开放和友好的环境，我们承诺：
- 尊重不同的观点和经验
- 优雅地接受建设性批评
- 关注对社区最有利的事情
- 对其他社区成员表示同理心

### 不可接受的行为

- 使用性化的语言或图像
- 人身攻击或侮辱性评论
- 骚扰行为
- 未经许可发布他人私人信息

---

## 如何贡献

### 报告 Bug

1. 在 Issues 中搜索是否已有相同问题
2. 如果没有，创建新的 Issue
3. 使用 Bug 报告模板填写详细信息

**Bug 报告应包含**:
- 简洁明了的标题
- 重现步骤
- 预期行为
- 实际行为
- 截图（如果适用）
- 环境信息（浏览器、操作系统等）

### 建议新功能

1. 在 Issues 中搜索是否已有相同建议
2. 创建 Feature Request Issue
3. 详细描述功能和使用场景

### 提交代码

1. Fork 项目
2. 创建功能分支
3. 编写代码
4. 提交 Pull Request

---

## 开发环境设置

### 环境要求

- **Node.js**: >= 18.0.0
- **包管理器**: pnpm（推荐）/ npm / yarn
- **编辑器**: VS Code（推荐）

### VS Code 推荐扩展

创建 `.vscode/extensions.json`:

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-typescript-next"
  ]
}
```

### 克隆和安装

```bash
# 克隆你的 fork
git clone https://github.com/YOUR_USERNAME/openclaw-companion-app.git

# 进入项目目录
cd openclaw-companion-app

# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev
```

### 项目设置检查清单

- [ ] Node.js 版本 >= 18
- [ ] 已安装 pnpm
- [ ] 已安装 VS Code 扩展
- [ ] 开发服务器可以正常启动
- [ ] ESLint 无报错

---

## 代码规范

### TypeScript 规范

#### 类型定义

```typescript
// ✅ 好的做法：使用 interface 定义对象类型
interface User {
  id: string;
  name: string;
}

// ✅ 好的做法：使用 type 定义联合类型
type FeedType = 'photo' | 'text';

// ❌ 避免：滥用 any
const data: any = {}; // 不要这样
```

#### 组件 Props

```typescript
// ✅ 好的做法：定义清晰的 Props 接口
interface PhotoUploadProps {
  onUpload: (file: File, caption: string) => void;
  maxSizeMB?: number;  // 可选属性
}

// ✅ 好的做法：导出 Props 类型供其他组件使用
export type { PhotoUploadProps };
```

### React 规范

#### 组件结构

```typescript
// ✅ 好的做法：函数组件 + 清晰的结构
export const PhotoUpload = ({ onUpload, maxSizeMB = 1 }: PhotoUploadProps) => {
  // 1. Hooks 声明
  const [preview, setPreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // 2. 事件处理函数
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    // ...
  };
  
  // 3. 副作用
  useEffect(() => {
    // ...
  }, []);
  
  // 4. 渲染
  return (
    <div className="photo-upload">
      {/* ... */}
    </div>
  );
};
```

#### 命名规范

```typescript
// ✅ 组件：PascalCase
export const CharacterDisplay = () => { /* ... */ };

// ✅ 函数/变量：camelCase
const handleUpload = () => { /* ... */ };
const isLoading = true;

// ✅ 常量：UPPER_SNAKE_CASE
const MAX_FILE_SIZE = 1024 * 1024;

// ✅ 类型/接口：PascalCase
interface User { /* ... */ }
type FeedType = 'photo' | 'text';
```

### CSS 规范

#### 类名命名

```css
/* ✅ 使用 BEM 风格 */
.photo-upload { }
.photo-upload__preview { }
.photo-upload__button--primary { }

/* ✅ 或使用语义化的短类名 */
.upload-trigger { }
.feed-type-btn { }
```

### 文件命名

```
组件文件：PascalCase.tsx
  - CharacterDisplay.tsx
  - PhotoUpload.tsx

页面文件：PascalCase.tsx
  - Home.tsx
  - Timeline.tsx

工具文件：camelCase.ts
  - db.ts
  - api.ts

类型文件：index.ts（集中导出）
```

### ESLint 规则

项目使用 ESLint 进行代码检查。运行检查：

```bash
pnpm lint
```

常见规则：
- `no-unused-vars`: 禁止未使用的变量
- `react-hooks/rules-of-hooks`: Hook 使用规则
- `@typescript-eslint/explicit-function-return-type`: 可选的返回类型注解

---

## 提交信息格式

我们使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范。

### 格式

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Type 类型

| Type | 描述 |
|------|------|
| `feat` | 新功能 |
| `fix` | Bug 修复 |
| `docs` | 文档更新 |
| `style` | 代码格式（不影响功能） |
| `refactor` | 重构（不添加功能或修复 Bug） |
| `perf` | 性能优化 |
| `test` | 添加或修改测试 |
| `chore` | 构建过程或辅助工具变动 |
| `ci` | CI 配置变动 |

### Scope（可选）

- `home`: 首页相关
- `feed`: 投喂功能
- `timeline`: 时间线功能
- `bind`: 绑定功能
- `store`: 状态管理
- `db`: 数据库相关

### 示例

```bash
# 新功能
feat(feed): 添加图片滤镜功能

# Bug 修复
fix(timeline): 修复时间线排序错误

# 文档更新
docs(readme): 更新安装说明

# 重构
refactor(store): 优化状态更新逻辑

# 包含 Breaking Change
feat(api)!: 重构 API 接口

BREAKING CHANGE: API 响应格式已变更
```

### 提交信息检查

提交前请确保：
- [ ] Type 正确
- [ ] Subject 简洁明了（50 字符以内）
- [ ] 使用中文或英文（保持一致）
- [ ] Body 解释了"为什么"而不是"做什么"

---

## Pull Request 流程

### 1. 创建分支

```bash
# 从 main 创建功能分支
git checkout main
git pull origin main
git checkout -b feat/photo-filter
```

分支命名规范：
- `feat/xxx`: 新功能
- `fix/xxx`: Bug 修复
- `refactor/xxx`: 重构
- `docs/xxx`: 文档

### 2. 开发和提交

```bash
# 开发...
git add .
git commit -m "feat(feed): 添加图片滤镜功能"
```

### 3. 推送和创建 PR

```bash
git push origin feat/photo-filter
```

然后在 GitHub 上创建 Pull Request。

### 4. PR 描述模板

```markdown
## 变更类型
- [ ] 新功能
- [ ] Bug 修复
- [ ] 重构
- [ ] 文档更新

## 描述
简要描述这个 PR 的内容

## 相关 Issue
Closes #123

## 测试
- [ ] 已在本地测试
- [ ] 已通过 lint 检查
- [ ] 已更新相关文档

## 截图
（如果适用）
```

### 5. Code Review

- 响应 Review 意见
- 及时修改并推送更新
- 保持讨论专业和友好

### 6. 合并要求

PR 必须满足：
- [ ] 通过所有 CI 检查
- [ ] 至少一位 Reviewer 批准
- [ ] 没有合并冲突
- [ ] 符合代码规范

---

## 测试要求

### 单元测试（计划中）

```bash
# 运行测试
pnpm test

# 运行测试并生成覆盖率
pnpm test:coverage
```

### 测试规范

```typescript
// 测试文件命名：ComponentName.test.tsx
describe('PhotoUpload', () => {
  it('应该显示上传按钮', () => {
    // ...
  });

  it('应该在选择文件后显示预览', () => {
    // ...
  });
});
```

### 手动测试清单

提交前请测试：
- [ ] 开发服务器正常启动
- [ ] 无 TypeScript 错误
- [ ] 无 ESLint 警告
- [ ] 功能按预期工作
- [ ] 在移动端和桌面端都测试过

---

## 问题反馈

### 创建 Issue

1. 使用提供的 Issue 模板
2. 提供尽可能多的信息
3. 添加合适的标签

### Issue 标签

- `bug`: Bug 报告
- `enhancement`: 功能请求
- `documentation`: 文档相关
- `good first issue`: 适合新贡献者
- `help wanted`: 需要帮助

---

## 获取帮助

- 在 Issue 中提问
- 查看 [文档](./docs/)
- 联系维护者

---

再次感谢你的贡献！🎉

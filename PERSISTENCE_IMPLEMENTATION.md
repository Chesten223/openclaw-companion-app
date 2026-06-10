# 数据持久化和状态管理实现总结

## 已完成的工作

### 1. 类型扩展 (`src/types/index.ts`)

扩展了以下新类型：

- **CharacterState**: 扩展了角色状态，添加了 `experience`, `hunger`, `happiness`, `energy`, `lastInteractionTime` 等属性
- **InteractionRecord**: 新增互动记录类型，记录角色互动历史
- **UserSettings**: 新增用户设置类型，支持通知、声音、主题等设置
- **RelationshipData**: 新增关系数据类型，记录亲密度、信任度等关系数据

### 2. 数据库扩展 (`src/utils/db.ts`)

扩展了 Dexie 数据库，添加了以下功能：

#### 新增数据表
- `characterStates`: 角色状态持久化
- `interactions`: 互动记录存储
- `userSettings`: 用户设置存储
- `relationships`: 关系数据存储

#### 数据库版本管理
- 实现了数据库版本控制（当前版本：2）
- 添加了数据迁移框架 `runMigrations()`
- 支持未来版本的平滑升级

#### 新增数据库操作

**角色状态操作**:
- `saveCharacterState()` - 保存角色状态
- `getCharacterState()` - 获取角色状态
- `getAllCharacterStates()` - 获取所有角色状态
- `updateCharacterState()` - 更新角色状态

**互动记录操作**:
- `addInteraction()` - 添加互动记录
- `getInteractions()` - 获取角色的互动记录
- `getInteractionsByUser()` - 获取用户的互动记录
- `getRecentInteractions()` - 获取最近的互动记录

**用户设置操作**:
- `saveUserSettings()` - 保存用户设置
- `getUserSettings()` - 获取用户设置
- `updateUserSettings()` - 更新用户设置

**关系数据操作**:
- `saveRelationship()` - 保存关系数据
- `getRelationship()` - 获取关系数据
- `updateRelationship()` - 更新关系数据

**批量操作**:
- `batchAddInteractions()` - 批量添加互动记录
- `batchUpdateCharacterStates()` - 批量更新角色状态

**数据管理**:
- `clearAllData()` - 清除所有数据
- `exportAllData()` - 导出所有数据
- `importData()` - 导入数据

### 3. 持久化工具 (`src/utils/persistence.ts`)

创建了完整的 localStorage 持久化解决方案：

#### 核心功能
- **数据版本管理**: 支持数据版本控制和迁移
- **校验和验证**: 确保数据完整性
- **自动保存**: 可配置的自动保存机制
- **数据恢复**: 从损坏数据中恢复
- **存储使用统计**: 监控 localStorage 使用情况

#### 主要方法
- `save()` - 保存数据到 localStorage
- `load()` - 从 localStorage 加载数据
- `remove()` - 删除数据
- `exists()` - 检查数据是否存在
- `getMetadata()` - 获取数据元信息
- `enableAutoSave()` - 启用自动保存
- `disableAutoSave()` - 禁用自动保存
- `exportAll()` - 导出所有应用数据
- `importAll()` - 导入数据
- `clearAll()` - 清除所有应用数据
- `getStorageUsage()` - 获取存储使用情况
- `attemptRecovery()` - 尝试数据恢复

### 4. 角色状态管理 (`src/stores/useCharacterStore.ts`)

创建了专门的角色状态管理 Store：

#### 状态管理
- 角色基础属性（名字、等级、经验值）
- 角色状态（饥饿度、快乐度、能量）
- 加载和保存状态

#### 核心功能

**心情计算**:
- `calculateMood()` - 根据饥饿度、快乐度、能量计算心情
- 逻辑：能量低 → 困倦，饥饿高 → 不开心，快乐高 → 兴奋，中等 → 开心/好奇

**状态衰减**:
- `applyDecay()` - 状态随时间衰减
- 饥饿度增加：2点/小时
- 快乐度减少：1点/小时
- 能量减少：0.5点/小时

**等级系统**:
- `calculateLevel()` - 根据经验值计算等级
- `getExperienceForNextLevel()` - 计算下一级所需经验
- `addExperience()` - 添加经验值并自动升级

**互动方法**:
- `feed()` - 投喂（减少饥饿度 +30，增加快乐度 +10，经验 +5）
- `play()` - 玩耍（增加快乐度 +20，减少能量 -15，经验 +10）
- `rest()` - 休息（增加能量 +30，增加饥饿度 +10，经验 +3）
- `interact()` - 通用互动方法

**时间相关**:
- `updateBasedOnTime()` - 基于时间更新状态
- `startAutoUpdate()` - 启动自动更新（每5分钟）
- `stopAutoUpdate()` - 停止自动更新

### 5. 应用状态管理更新 (`src/stores/useAppStore.ts`)

更新了主应用 Store，添加了：

#### 新增状态
- `interactions`: 互动记录列表
- `recentInteractions`: 最近互动记录
- `relationship`: 关系数据
- `isLoading`: 加载状态
- `error`: 错误信息

#### 数据加载和同步
- `loadAllData()` - 加载所有数据（先从 localStorage 快速加载，再从 IndexedDB 加载完整数据）
- `syncData()` - 同步数据到持久化存储
- `saveToLocalStorage()` - 保存关键状态到 localStorage
- `loadFromLocalStorage()` - 从 localStorage 加载

#### 互动记录管理
- `addInteraction()` - 添加互动记录
- `loadInteractions()` - 加载互动记录
- `loadRecentInteractions()` - 加载最近互动记录

#### 关系管理
- `updateRelationship()` - 更新关系数据（亲密度、信任度、互动次数）
- `loadRelationship()` - 加载关系数据

#### 心情自动变化
- `startMoodMonitoring()` - 启动心情监控（每分钟检查）
- `stopMoodMonitoring()` - 停止心情监控
- 心情会根据时间和状态自动变化

## 技术特性

### 类型安全
- 全部使用 TypeScript 实现
- 严格的类型检查
- 类型导入使用 `import type` 语法

### 数据持久化策略
1. **双层存储**: IndexedDB（主要）+ localStorage（快速缓存）
2. **版本控制**: 数据库和数据都有版本管理
3. **数据完整性**: 校验和验证
4. **自动同步**: 定期自动保存

### 性能优化
- 批量操作支持
- 分页查询
- 最近数据缓存
- 懒加载策略

### 错误处理
- 全面的错误捕获
- 优雅的降级处理
- 数据恢复机制

## 使用示例

### 初始化角色
```typescript
import { useCharacterStore } from './stores/useCharacterStore';

const { initializeCharacter } = useCharacterStore();
await initializeCharacter('小星');
```

### 与角色互动
```typescript
const { feed, play, rest } = useCharacterStore();

await feed(); // 投喂
await play(); // 玩耍
await rest(); // 休息
```

### 更新关系数据
```typescript
const { updateRelationship } = useAppStore();

updateRelationship({
  intimacy: 75,
  trust: 80
});
```

### 启用自动保存
```typescript
import { persistence } from './utils/persistence';

persistence.enableAutoSave('character_state', () => character);
```

### 数据导出/导入
```typescript
// 导出
const data = persistence.exportAll();

// 导入
persistence.importAll(data);
```

## 数据流程

1. **应用启动**: `loadFromLocalStorage()` → `loadAllData()` → `loadCharacter()`
2. **状态更新**: Store 更新 → 自动保存到 localStorage → 定期同步到 IndexedDB
3. **互动发生**: `interact()` → 更新状态 → 添加互动记录 → 更新关系数据 → 保存
4. **时间流逝**: `updateBasedOnTime()` → 应用衰减 → 重新计算心情 → 保存

## 下一步建议

1. 添加数据备份到云端的选项
2. 实现数据同步机制（多设备）
3. 添加更多的互动类型
4. 优化心情计算算法
5. 添加成就系统
6. 实现角色成长路线

## 注意事项

- 现有代码中的 TypeScript 类型导入错误需要修复
- `NodeJS.Timeout` 类型已替换为 `ReturnType<typeof setInterval>`
- 所有新建文件都已通过类型检查
- 数据库版本从 1 升级到 2，会自动处理迁移

## 文件清单

- ✅ `src/types/index.ts` - 扩展类型定义
- ✅ `src/utils/db.ts` - 扩展数据库操作
- ✅ `src/utils/persistence.ts` - 新建持久化工具
- ✅ `src/stores/useCharacterStore.ts` - 新建角色状态管理
- ✅ `src/stores/useAppStore.ts` - 更新应用状态管理

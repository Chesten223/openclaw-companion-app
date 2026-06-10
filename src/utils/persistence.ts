/**
 * 持久化工具
 * 提供 localStorage 封装、数据版本管理、自动保存和数据恢复功能
 */

const STORAGE_PREFIX = 'companion_app_';
const CURRENT_DATA_VERSION = 1;

interface StorageMetadata {
  version: number;
  lastUpdated: string;
  checksum?: string;
}

/**
 * 生成存储键
 */
function getStorageKey(key: string): string {
  return `${STORAGE_PREFIX}${key}`;
}

/**
 * 生成简单的校验和
 */
function generateChecksum(data: string): string {
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(16);
}

/**
 * 持久化存储类
 */
export class PersistenceManager {
  private static instance: PersistenceManager;
  private autoSaveTimers: Map<string, ReturnType<typeof setInterval>> = new Map();
  private autoSaveInterval: number = 5000; // 5秒

  private constructor() {}

  static getInstance(): PersistenceManager {
    if (!PersistenceManager.instance) {
      PersistenceManager.instance = new PersistenceManager();
    }
    return PersistenceManager.instance;
  }

  /**
   * 保存数据到 localStorage
   */
  save<T>(key: string, data: T): boolean {
    try {
      const storageKey = getStorageKey(key);
      const serialized = JSON.stringify(data);
      const metadata: StorageMetadata = {
        version: CURRENT_DATA_VERSION,
        lastUpdated: new Date().toISOString(),
        checksum: generateChecksum(serialized)
      };

      const wrapper = {
        metadata,
        data: serialized
      };

      localStorage.setItem(storageKey, JSON.stringify(wrapper));
      return true;
    } catch (error) {
      console.error(`Failed to save data for key ${key}:`, error);
      return false;
    }
  }

  /**
   * 从 localStorage 加载数据
   */
  load<T>(key: string): T | null {
    try {
      const storageKey = getStorageKey(key);
      const item = localStorage.getItem(storageKey);

      if (!item) return null;

      const wrapper = JSON.parse(item);

      // 版本检查
      if (wrapper.metadata?.version !== CURRENT_DATA_VERSION) {
        console.warn(`Data version mismatch for ${key}. Expected ${CURRENT_DATA_VERSION}, got ${wrapper.metadata?.version}`);
        // 可以在这里添加数据迁移逻辑
        return this.migrateData(wrapper);
      }

      // 校验和验证
      if (wrapper.metadata?.checksum) {
        const currentChecksum = generateChecksum(wrapper.data);
        if (currentChecksum !== wrapper.metadata.checksum) {
          console.warn(`Checksum mismatch for ${key}. Data may be corrupted.`);
          return null;
        }
      }

      return JSON.parse(wrapper.data) as T;
    } catch (error) {
      console.error(`Failed to load data for key ${key}:`, error);
      return null;
    }
  }

  /**
   * 删除数据
   */
  remove(key: string): boolean {
    try {
      const storageKey = getStorageKey(key);
      localStorage.removeItem(storageKey);
      return true;
    } catch (error) {
      console.error(`Failed to remove data for key ${key}:`, error);
      return false;
    }
  }

  /**
   * 检查数据是否存在
   */
  exists(key: string): boolean {
    const storageKey = getStorageKey(key);
    return localStorage.getItem(storageKey) !== null;
  }

  /**
   * 获取数据的元数据
   */
  getMetadata(key: string): StorageMetadata | null {
    try {
      const storageKey = getStorageKey(key);
      const item = localStorage.getItem(storageKey);

      if (!item) return null;

      const wrapper = JSON.parse(item);
      return wrapper.metadata || null;
    } catch (error) {
      return null;
    }
  }

  /**
   * 数据迁移（未来版本使用）
   */
  private migrateData<T>(wrapper: any): T | null {
    // 未来可以在这里添加数据迁移逻辑
    // 例如：if (wrapper.metadata.version === 1) { ... }
    try {
      return JSON.parse(wrapper.data) as T;
    } catch (error) {
      console.error('Failed to migrate data:', error);
      return null;
    }
  }

  /**
   * 设置自动保存
   */
  enableAutoSave<T>(
    key: string,
    getData: () => T,
    interval?: number
  ): void {
    if (interval) {
      this.autoSaveInterval = interval;
    }

    // 清除现有的定时器
    this.disableAutoSave(key);

    const timer = setInterval(() => {
      const data = getData();
      this.save(key, data);
    }, this.autoSaveInterval);

    this.autoSaveTimers.set(key, timer);
  }

  /**
   * 禁用自动保存
   */
  disableAutoSave(key: string): void {
    const timer = this.autoSaveTimers.get(key);
    if (timer) {
      clearInterval(timer);
      this.autoSaveTimers.delete(key);
    }
  }

  /**
   * 禁用所有自动保存
   */
  disableAllAutoSaves(): void {
    this.autoSaveTimers.forEach((timer) => {
      clearInterval(timer);
    });
    this.autoSaveTimers.clear();
  }

  /**
   * 导出所有应用数据
   */
  exportAll(): Record<string, any> {
    const exported: Record<string, any> = {};

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        const data = this.load(key.replace(STORAGE_PREFIX, ''));
        if (data !== null) {
          exported[key.replace(STORAGE_PREFIX, '')] = data;
        }
      }
    }

    return {
      ...exported,
      exportDate: new Date().toISOString(),
      version: CURRENT_DATA_VERSION
    };
  }

  /**
   * 导入数据
   */
  importAll(data: Record<string, any>): boolean {
    try {
      for (const [key, value] of Object.entries(data)) {
        if (key !== 'exportDate' && key !== 'version') {
          this.save(key, value);
        }
      }
      return true;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }

  /**
   * 清除所有应用数据
   */
  clearAll(): void {
    const keysToRemove: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach(key => localStorage.removeItem(key));
    this.disableAllAutoSaves();
  }

  /**
   * 获取存储使用情况
   */
  getStorageUsage(): { used: number; total: number; percentage: number } {
    let used = 0;
    const total = 5 * 1024 * 1024; // 假设 localStorage 限制为 5MB

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        const item = localStorage.getItem(key);
        if (item) {
          used += item.length * 2; // UTF-16 编码
        }
      }
    }

    return {
      used,
      total,
      percentage: (used / total) * 100
    };
  }

  /**
   * 数据恢复 - 尝试从损坏的数据中恢复
   */
  attemptRecovery(key: string): any | null {
    try {
      const storageKey = getStorageKey(key);
      const item = localStorage.getItem(storageKey);

      if (!item) return null;

      // 尝试直接解析
      try {
        return JSON.parse(item);
      } catch {
        // 如果失败，尝试提取数据部分
        const match = item.match(/"data":"(.*?)"/);
        if (match && match[1]) {
          // 移除转义字符
          const unescaped = match[1].replace(/\\"/g, '"').replace(/\\\\/g, '\\');
          return JSON.parse(unescaped);
        }
      }

      return null;
    } catch (error) {
      console.error(`Recovery failed for ${key}:`, error);
      return null;
    }
  }
}

// 导出单例实例
export const persistence = PersistenceManager.getInstance();

// 便捷函数
export const saveToStorage = <T>(key: string, data: T) => persistence.save(key, data);
export const loadFromStorage = <T>(key: string) => persistence.load<T>(key);
export const removeFromStorage = (key: string) => persistence.remove(key);
export const existsInStorage = (key: string) => persistence.exists(key);

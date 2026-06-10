import Dexie, { type Table } from 'dexie';
import type { Feed, User, CharacterState, InteractionRecord, UserSettings, RelationshipData } from '../types';

class CompanionDatabase extends Dexie {
  feeds!: Table<Feed>;
  users!: Table<User>;
  characterStates!: Table<CharacterState>;
  interactions!: Table<InteractionRecord>;
  userSettings!: Table<UserSettings>;
  relationships!: Table<RelationshipData>;

  constructor() {
    super('CompanionAppDB');
    this.version(2).stores({
      feeds: 'id, userId, createdAt',
      users: 'id, partnerId',
      characterStates: 'id, name, level',
      interactions: 'id, characterId, userId, type, timestamp',
      userSettings: 'id, userId',
      relationships: 'id, characterId, userId'
    });
  }
}

export const db = new CompanionDatabase();

// 数据库版本信息
const DB_VERSION = 2;

// 数据迁移函数
async function runMigrations() {
  const currentVersion = localStorage.getItem('db_version');

  if (!currentVersion || parseInt(currentVersion) < DB_VERSION) {
    console.log(`Migrating database from version ${currentVersion || 'none'} to ${DB_VERSION}`);

    // 未来版本迁移逻辑可以在这里添加
    // if (parseInt(currentVersion || '0') < 2) {
    //   // 迁移到版本2的逻辑
    // }

    localStorage.setItem('db_version', DB_VERSION.toString());
  }
}

// 初始化时运行迁移
runMigrations().catch(console.error);

// 导出数据库操作函数
export const dbOps = {
  // Feed 操作
  async addFeed(feed: Feed) {
    return await db.feeds.add(feed);
  },

  async getFeeds(userId: string): Promise<Feed[]> {
    return await db.feeds
      .where('userId')
      .equals(userId)
      .reverse()
      .sortBy('createdAt');
  },

  async getAllFeeds(): Promise<Feed[]> {
    return await db.feeds.reverse().sortBy('createdAt');
  },

  async deleteFeed(feedId: string) {
    return await db.feeds.delete(feedId);
  },

  // User 操作
  async saveUser(user: User) {
    return await db.users.put(user);
  },

  async getUser(userId: string): Promise<User | undefined> {
    return await db.users.get(userId);
  },

  async getAllUsers(): Promise<User[]> {
    return await db.users.toArray();
  },

  // Character State 操作
  async saveCharacterState(character: CharacterState) {
    return await db.characterStates.put(character);
  },

  async getCharacterState(characterId: string): Promise<CharacterState | undefined> {
    return await db.characterStates.get(characterId);
  },

  async getAllCharacterStates(): Promise<CharacterState[]> {
    return await db.characterStates.toArray();
  },

  async updateCharacterState(characterId: string, updates: Partial<CharacterState>) {
    return await db.characterStates.update(characterId, {
      ...updates,
      updatedAt: new Date()
    });
  },

  // Interaction 操作
  async addInteraction(interaction: InteractionRecord) {
    return await db.interactions.add(interaction);
  },

  async getInteractions(characterId: string, limit?: number): Promise<InteractionRecord[]> {
    let query = db.interactions
      .where('characterId')
      .equals(characterId)
      .reverse()
      .sortBy('timestamp');

    const results = await query;
    return limit ? results.slice(0, limit) : results;
  },

  async getInteractionsByUser(userId: string, limit?: number): Promise<InteractionRecord[]> {
    let query = db.interactions
      .where('userId')
      .equals(userId)
      .reverse()
      .sortBy('timestamp');

    const results = await query;
    return limit ? results.slice(0, limit) : results;
  },

  async getRecentInteractions(hours: number = 24): Promise<InteractionRecord[]> {
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
    return await db.interactions
      .where('timestamp')
      .above(cutoff)
      .reverse()
      .sortBy('timestamp');
  },

  // User Settings 操作
  async saveUserSettings(settings: UserSettings) {
    return await db.userSettings.put(settings);
  },

  async getUserSettings(userId: string): Promise<UserSettings | undefined> {
    return await db.userSettings.where('userId').equals(userId).first();
  },

  async updateUserSettings(userId: string, updates: Partial<UserSettings>) {
    const existing = await db.userSettings.where('userId').equals(userId).first();
    if (existing) {
      return await db.userSettings.update(existing.id, {
        ...updates,
        updatedAt: new Date()
      });
    }
    return null;
  },

  // Relationship 操作
  async saveRelationship(relationship: RelationshipData) {
    return await db.relationships.put(relationship);
  },

  async getRelationship(characterId: string, userId: string): Promise<RelationshipData | undefined> {
    return await db.relationships
      .where(['characterId', 'userId'])
      .equals([characterId, userId])
      .first();
  },

  async updateRelationship(
    characterId: string,
    userId: string,
    updates: Partial<RelationshipData>
  ) {
    const existing = await db.relationships
      .where(['characterId', 'userId'])
      .equals([characterId, userId])
      .first();

    if (existing) {
      return await db.relationships.update(existing.id, {
        ...updates,
        updatedAt: new Date()
      });
    }
    return null;
  },

  // 批量操作
  async batchAddInteractions(interactions: InteractionRecord[]) {
    return await db.interactions.bulkAdd(interactions);
  },

  async batchUpdateCharacterStates(characters: CharacterState[]) {
    return await db.characterStates.bulkPut(characters);
  },

  // 清理操作
  async clearAllData() {
    await db.feeds.clear();
    await db.users.clear();
    await db.characterStates.clear();
    await db.interactions.clear();
    await db.userSettings.clear();
    await db.relationships.clear();
    localStorage.removeItem('db_version');
  },

  async exportAllData() {
    return {
      feeds: await db.feeds.toArray(),
      users: await db.users.toArray(),
      characterStates: await db.characterStates.toArray(),
      interactions: await db.interactions.toArray(),
      userSettings: await db.userSettings.toArray(),
      relationships: await db.relationships.toArray(),
      exportDate: new Date(),
      version: DB_VERSION
    };
  },

  async importData(data: any) {
    if (data.feeds) await db.feeds.bulkPut(data.feeds);
    if (data.users) await db.users.bulkPut(data.users);
    if (data.characterStates) await db.characterStates.bulkPut(data.characterStates);
    if (data.interactions) await db.interactions.bulkPut(data.interactions);
    if (data.userSettings) await db.userSettings.bulkPut(data.userSettings);
    if (data.relationships) await db.relationships.bulkPut(data.relationships);
  }
};

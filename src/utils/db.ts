import Dexie, { Table } from 'dexie';
import { Feed, User } from '../types';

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

// 导出数据库操作函数
export const dbOps = {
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

  async saveUser(user: User) {
    return await db.users.put(user);
  },

  async getUser(userId: string): Promise<User | undefined> {
    return await db.users.get(userId);
  }
};

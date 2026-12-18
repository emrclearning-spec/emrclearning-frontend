import { INITIAL_CATEGORIES } from '../../data/mockData';
import { Category } from '../../types';
import { readStorage, STORAGE_KEYS, writeStorage } from '../../utils/storage';

export const mockCategoryService = {
  async getAll(): Promise<Category[]> {
    return readStorage<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  },

  async create(input: Omit<Category, 'id'>): Promise<Category> {
    const all = await this.getAll();
    const created: Category = {
      ...input,
      id: `cat-${Date.now()}`,
    };
    writeStorage(STORAGE_KEYS.CATEGORIES, [...all, created]);
    return created;
  },

  async update(id: string, patch: Partial<Category>): Promise<Category> {
    const all = await this.getAll();
    let updated: Category | undefined;
    const next = all.map((cat) => {
      if (cat.id === id) {
        updated = { ...cat, ...patch };
        return updated;
      }
      return cat;
    });
    if (!updated) throw new Error('Category not found');
    writeStorage(STORAGE_KEYS.CATEGORIES, next);
    return updated;
  },

  async remove(id: string): Promise<void> {
    const all = await this.getAll();
    writeStorage(
      STORAGE_KEYS.CATEGORIES,
      all.filter((cat) => cat.id !== id)
    );
  },
};

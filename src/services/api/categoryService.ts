import { Category } from '../../types';
import { httpClient } from './httpClient';

interface BackendCategoryDto {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  colorVariant: string;
  videoCount: number;
}

function mapCategory(raw: BackendCategoryDto): Category {
  const variant = raw.colorVariant?.toLowerCase();
  return {
    id: raw.id,
    slug: raw.slug,
    name: raw.name,
    description: raw.description,
    icon: raw.icon,
    colorVariant: variant === 'secondary' ? 'secondary' : variant === 'tertiary' ? 'tertiary' : 'primary',
    videoCount: Number(raw.videoCount) || 0,
  };
}

export const apiCategoryService = {
  async getAll(): Promise<Category[]> {
    const { data } = await httpClient.get<BackendCategoryDto[]>('/categories');
    return data.map(mapCategory);
  },

  async create(input: Omit<Category, 'id'>): Promise<Category> {
    const { data } = await httpClient.post<BackendCategoryDto>('/categories', {
      name: input.name,
      description: input.description,
      icon: input.icon,
      colorVariant: input.colorVariant,
      videoCount: input.videoCount ?? 12,
    });
    return mapCategory(data);
  },

  async update(id: string, patch: Partial<Category>): Promise<Category> {
    const { data } = await httpClient.put<BackendCategoryDto>(`/categories/${id}`, {
      name: patch.name,
      description: patch.description,
      icon: patch.icon,
      colorVariant: patch.colorVariant ?? 'primary',
      videoCount: patch.videoCount ?? 12,
    });
    return mapCategory(data);
  },

  async remove(id: string): Promise<void> {
    await httpClient.delete(`/categories/${id}`);
  },
};

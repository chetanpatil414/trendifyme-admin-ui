import type { HomeSection } from './homeBanner';

export interface HomeSectionProductResponse {
  id: number;
  section: HomeSection;
  productId: number;
  productName: string;
  productImageUrl?: string;
  productPrice?: number;
  productCurrency?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface HomeSectionProductCreatePayload {
  section: HomeSection;
  productId: number;
  displayOrder: number;
  isActive: boolean;
}

export type HomeSectionProductUpdatePayload = Partial<
  Pick<HomeSectionProductCreatePayload, 'displayOrder' | 'isActive'>
>;

export interface NavigationItemResponse {
  id: number;
  label: string;
  href: string;
  displayOrder: number;
  isActive: boolean;
  openInNewTab: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NavigationItemCreatePayload {
  label: string;
  href: string;
  displayOrder: number;
  isActive: boolean;
  openInNewTab: boolean;
}

export type NavigationItemUpdatePayload = Partial<NavigationItemCreatePayload>;

export interface NavigationItemFormData {
  label: string;
  href: string;
  displayOrder: number;
  isActive: boolean;
  openInNewTab: boolean;
}

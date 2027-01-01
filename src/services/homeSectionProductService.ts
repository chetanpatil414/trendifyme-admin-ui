import type {
  HomeSectionProductCreatePayload,
  HomeSectionProductResponse,
  HomeSectionProductUpdatePayload,
} from '../types/homeSectionProduct';
import type { HomeSection } from '../types/homeBanner';

import { API_BASE_URL } from '../config/api';

const ADMIN_API_URL = `${API_BASE_URL}/api/v1/admin/home/section-products`;

export const getSectionProducts = async (
  section?: HomeSection
): Promise<HomeSectionProductResponse[]> => {
  const url = section ? `${ADMIN_API_URL}?section=${section}` : ADMIN_API_URL;
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    const err = await response.json().catch(() => null);
    throw new Error(err?.message || `Failed to fetch section products [${response.status}]`);
  }
  return response.json();
};

export const createSectionProduct = async (
  payload: HomeSectionProductCreatePayload
): Promise<HomeSectionProductResponse> => {
  const response = await fetch(ADMIN_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => null);
    throw new Error(err?.message || `Failed to add product [${response.status}]`);
  }
  return response.json();
};

export const updateSectionProduct = async (
  id: number,
  payload: HomeSectionProductUpdatePayload
): Promise<HomeSectionProductResponse> => {
  const response = await fetch(`${ADMIN_API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => null);
    throw new Error(err?.message || `Failed to update placement [${response.status}]`);
  }
  return response.json();
};

export const deleteSectionProduct = async (id: number): Promise<void> => {
  const response = await fetch(`${ADMIN_API_URL}/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    const err = await response.json().catch(() => null);
    throw new Error(err?.message || `Failed to remove product [${response.status}]`);
  }
};

export const updateSectionProductStatus = async (
  id: number,
  active: boolean
): Promise<HomeSectionProductResponse> => {
  const response = await fetch(`${ADMIN_API_URL}/${id}/status?active=${active}`, {
    method: 'PATCH',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    const err = await response.json().catch(() => null);
    throw new Error(err?.message || `Failed to update status [${response.status}]`);
  }
  return response.json();
};

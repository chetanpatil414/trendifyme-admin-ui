import type {
  NavigationItemCreatePayload,
  NavigationItemResponse,
  NavigationItemUpdatePayload,
} from '../types/navigationItem';
import { ADMIN_API_BASE_URL, apiRequest } from '../utils/apiClient';

const NAV_API_URL = `${ADMIN_API_BASE_URL}/navigation`;

export const getAllNavigationItems = (): Promise<NavigationItemResponse[]> =>
  apiRequest<NavigationItemResponse[]>(NAV_API_URL, {}, 'Failed to fetch navigation items');

export const getNavigationItemById = (id: number): Promise<NavigationItemResponse> =>
  apiRequest<NavigationItemResponse>(`${NAV_API_URL}/${id}`, {}, 'Failed to fetch navigation item');

export const createNavigationItem = (
  payload: NavigationItemCreatePayload
): Promise<NavigationItemResponse> =>
  apiRequest<NavigationItemResponse>(
    NAV_API_URL,
    { method: 'POST', body: JSON.stringify(payload) },
    'Failed to create navigation item'
  );

export const updateNavigationItem = (
  id: number,
  payload: NavigationItemUpdatePayload
): Promise<NavigationItemResponse> =>
  apiRequest<NavigationItemResponse>(
    `${NAV_API_URL}/${id}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    'Failed to update navigation item'
  );

export const deleteNavigationItem = async (id: number): Promise<void> => {
  await apiRequest<unknown>(
    `${NAV_API_URL}/${id}`,
    { method: 'DELETE' },
    'Failed to delete navigation item'
  );
};

export const updateNavigationItemStatus = (
  id: number,
  active: boolean
): Promise<NavigationItemResponse> =>
  apiRequest<NavigationItemResponse>(
    `${NAV_API_URL}/${id}/status?active=${active}`,
    { method: 'PATCH' },
    'Failed to update navigation item status'
  );

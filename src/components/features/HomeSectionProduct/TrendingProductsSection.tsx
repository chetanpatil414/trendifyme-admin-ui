import React, { useState } from 'react';
import Button from '../../ui/Button';
import Badge from '../../ui/Badge';
import {
  ChevronDown,
  ChevronRight,
  Edit2,
  Image,
  Plus,
  ToggleLeft,
  ToggleRight,
  Trash2,
  ArrowDown,
  ArrowUp,
} from 'lucide-react';
import type { HomeSectionProductResponse } from '../../../types/homeSectionProduct';
import AddTrendingProductModal from './AddTrendingProductModal';

interface TrendingProductsSectionProps {
  products: HomeSectionProductResponse[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  onDeleteRequest: (item: HomeSectionProductResponse) => void;
  onToggleStatus: (item: HomeSectionProductResponse) => Promise<void>;
  onUpdateOrder: (item: HomeSectionProductResponse, newOrder: number) => Promise<void>;
}

function formatPrice(amount?: number, currency?: string) {
  if (amount == null) return '—';
  const symbol =
    currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
  return `${symbol}${amount.toFixed(2)}`;
}

export default function TrendingProductsSection({
  products,
  loading,
  onRefresh,
  onToast,
  onDeleteRequest,
  onToggleStatus,
  onUpdateOrder,
}: TrendingProductsSectionProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState<HomeSectionProductResponse | null>(null);

  const sorted = [...products].sort((a, b) => a.displayOrder - b.displayOrder);

  const handleMove = async (item: HomeSectionProductResponse, direction: 'up' | 'down') => {
    const idx = sorted.findIndex((p) => p.id === item.id);
    if (idx < 0) return;
    const swapWith = direction === 'up' ? sorted[idx - 1] : sorted[idx + 1];
    if (!swapWith) return;
    try {
      await onUpdateOrder(item, swapWith.displayOrder);
      await onUpdateOrder(swapWith, item.displayOrder);
      await onRefresh();
      onToast('Display order updated.', 'success');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to reorder';
      onToast(message, 'error');
    }
  };

  return (
    <>
      <div className="border border-[rgba(160,180,203,0.2)] rounded-2xl overflow-hidden">
        <div className="w-full flex items-center justify-between px-5 py-4 bg-[#f8fbff]">
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="flex items-center gap-3 flex-1 text-left hover:opacity-80"
          >
            <span className="w-2 h-2 rounded-full bg-[#0058cd]" />
            <span className="text-sm font-bold text-[#213447]">Trending Products</span>
            <span className="text-xs px-2 py-0.5 rounded-md bg-[#edf4ff] text-[#0058cd] font-semibold">
              {products.length}
            </span>
            {collapsed ? (
              <ChevronRight size={16} className="text-[#697d92] ml-auto" />
            ) : (
              <ChevronDown size={16} className="text-[#697d92] ml-auto" />
            )}
          </button>
          <Button
            variant="secondary"
            size="sm"
            icon={Plus}
            className="ml-3 shrink-0"
            onClick={() => {
              setEditTarget(null);
              setShowAddModal(true);
            }}
          >
            Add Product
          </Button>
        </div>

        {!collapsed && (
          <div className="divide-y divide-[rgba(160,180,203,0.1)]">
            {loading ? (
              <p className="px-5 py-4 text-xs text-[#4e6175]">Loading…</p>
            ) : sorted.length === 0 ? (
              <p className="px-5 py-4 text-xs text-[#4e6175] italic">
                No trending products configured yet.
              </p>
            ) : (
              sorted.map((item, index) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 px-5 py-3 hover:bg-[#f8fbff] transition-colors"
                >
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#edf4ff] flex-shrink-0">
                    {item.productImageUrl ? (
                      <img
                        src={item.productImageUrl}
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Image size={14} className="text-[#a0b4cb]" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#213447] truncate">
                      {item.productName}
                    </p>
                    <p className="text-xs text-[#697d92]">
                      {formatPrice(item.productPrice, item.productCurrency)} · Order:{' '}
                      {item.displayOrder}
                    </p>
                  </div>
                  <Badge variant={item.isActive ? 'success' : 'neutral'}>
                    {item.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      title="Move up"
                      disabled={index === 0}
                      onClick={() => handleMove(item, 'up')}
                      className="w-8 h-8 rounded-lg hover:bg-[#edf4ff] flex items-center justify-center text-[#697d92] disabled:opacity-30"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      title="Move down"
                      disabled={index === sorted.length - 1}
                      onClick={() => handleMove(item, 'down')}
                      className="w-8 h-8 rounded-lg hover:bg-[#edf4ff] flex items-center justify-center text-[#697d92] disabled:opacity-30"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      title={item.isActive ? 'Deactivate' : 'Activate'}
                      onClick={() => onToggleStatus(item)}
                      className="w-8 h-8 rounded-lg hover:bg-[#edf4ff] flex items-center justify-center text-[#697d92] hover:text-[#0058cd]"
                    >
                      {item.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                    </button>
                    <button
                      type="button"
                      title="Edit order"
                      onClick={() => {
                        setEditTarget(item);
                        setShowAddModal(true);
                      }}
                      className="w-8 h-8 rounded-lg hover:bg-[#edf4ff] flex items-center justify-center text-[#697d92] hover:text-[#0058cd]"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      title="Remove"
                      onClick={() => onDeleteRequest(item)}
                      className="w-8 h-8 rounded-lg hover:bg-red-50 flex items-center justify-center text-[#697d92] hover:text-[#a83836]"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {showAddModal && (
        <AddTrendingProductModal
          editTarget={editTarget}
          existingProductIds={products.map((p) => p.productId)}
          nextDisplayOrder={
            products.length === 0
              ? 0
              : Math.max(...products.map((p) => p.displayOrder)) + 1
          }
          onClose={() => {
            setShowAddModal(false);
            setEditTarget(null);
          }}
          onSuccess={async () => {
            setShowAddModal(false);
            setEditTarget(null);
            await onRefresh();
          }}
          onToast={onToast}
        />
      )}
    </>
  );
}

import React, { useEffect, useState } from 'react';
import Button from '../../ui/Button';
import {
  createSectionProduct,
  updateSectionProduct,
} from '../../../services/homeSectionProductService';
import { searchProductsByName } from '../../../services/productService';
import type { HomeSectionProductResponse } from '../../../types/homeSectionProduct';

interface SearchHit {
  id: number;
  name: string;
  price?: number;
  currency?: string;
  images?: string[];
}

interface AddTrendingProductModalProps {
  editTarget: HomeSectionProductResponse | null;
  existingProductIds: number[];
  nextDisplayOrder: number;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  onToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(160,180,203,0.2)]">
          <h2 className="text-base font-bold text-[#213447]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl hover:bg-[#edf4ff] flex items-center justify-center text-[#697d92]"
          >
            ✕
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export default function AddTrendingProductModal({
  editTarget,
  existingProductIds,
  nextDisplayOrder,
  onClose,
  onSuccess,
  onToast,
}: AddTrendingProductModalProps) {
  const isEdit = editTarget != null;
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<SearchHit | null>(null);
  const [displayOrder, setDisplayOrder] = useState(
    editTarget?.displayOrder ?? nextDisplayOrder
  );
  const [isActive, setIsActive] = useState(editTarget?.isActive ?? true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isEdit) return;
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const data = await searchProductsByName(query, 0, 8);
        const hits: SearchHit[] = (data.content ?? []).map((p: Record<string, unknown>) => ({
          id: Number(p.id),
          name: String(p.name ?? ''),
          price: typeof p.price === 'number' ? p.price : undefined,
          currency: typeof p.currency === 'string' ? p.currency : undefined,
          images: Array.isArray(p.images) ? (p.images as string[]) : [],
        }));
        setResults(hits.filter((h) => !existingProductIds.includes(h.id)));
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Search failed';
        onToast(message, 'error');
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query, isEdit, existingProductIds, onToast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isEdit && editTarget) {
        await updateSectionProduct(editTarget.id, { displayOrder, isActive });
        onToast('Trending product updated.', 'success');
      } else {
        if (!selected) {
          onToast('Select a product to add.', 'error');
          return;
        }
        await createSectionProduct({
          section: 'TRENDING',
          productId: selected.id,
          displayOrder,
          isActive,
        });
        onToast('Product added to Trending.', 'success');
      }
      await onSuccess();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Save failed';
      onToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title={isEdit ? 'Edit Trending Product' : 'Add Trending Product'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {!isEdit && (
          <div>
            <label className="block text-xs font-semibold text-[#4e6175] mb-1.5">
              Search by product name
            </label>
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelected(null);
              }}
              placeholder="Type at least 2 characters…"
              className="w-full px-3 py-2.5 rounded-xl border border-[rgba(160,180,203,0.4)] text-sm"
            />
            {searching && (
              <p className="text-xs text-[#697d92] mt-2">Searching…</p>
            )}
            {results.length > 0 && (
              <ul className="mt-2 border border-[rgba(160,180,203,0.2)] rounded-xl max-h-48 overflow-y-auto divide-y">
                {results.map((hit) => (
                  <li key={hit.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(hit)}
                      className={`w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-[#f8fbff] ${
                        selected?.id === hit.id ? 'bg-[#edf4ff]' : ''
                      }`}
                    >
                      {hit.images?.[0] ? (
                        <img
                          src={hit.images[0]}
                          alt=""
                          className="w-10 h-10 rounded object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded bg-[#edf4ff]" />
                      )}
                      <span className="text-sm font-medium text-[#213447]">{hit.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {selected && (
              <p className="text-xs text-[#0058cd] mt-2">Selected: {selected.name}</p>
            )}
          </div>
        )}

        {isEdit && editTarget && (
          <p className="text-sm text-[#213447] font-semibold">{editTarget.productName}</p>
        )}

        <div>
          <label className="block text-xs font-semibold text-[#4e6175] mb-1.5">
            Display order
          </label>
          <input
            type="number"
            min={0}
            value={displayOrder}
            onChange={(e) => setDisplayOrder(Number(e.target.value))}
            className="w-full px-3 py-2.5 rounded-xl border border-[rgba(160,180,203,0.4)] text-sm"
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-[#213447]">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
          Active on home page
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {isEdit ? 'Save' : 'Add to Trending'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

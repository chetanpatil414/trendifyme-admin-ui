import React, { useEffect, useMemo, useState } from 'react';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { ToastContainer, ToastData } from '../components/ui/Toast';
import ConfirmationModal from '../components/ui/ConfirmationModal';
import NavigationItemForm from '../components/features/NavigationBar/NavigationItemForm';
import {
  getAllNavigationItems,
  createNavigationItem,
  updateNavigationItem,
  deleteNavigationItem,
  updateNavigationItemStatus,
} from '../services/navigationItemService';
import type {
  NavigationItemFormData,
  NavigationItemResponse,
} from '../types/navigationItem';
import {
  ArrowDown,
  ArrowUp,
  Edit2,
  ExternalLink,
  Link2,
  Plus,
  ToggleLeft,
  ToggleRight,
  Trash2,
} from 'lucide-react';

export default function NavigationBarManagement() {
  const [items, setItems] = useState<NavigationItemResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState<NavigationItemResponse | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NavigationItemResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reorderingId, setReorderingId] = useState<number | null>(null);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) =>
    setToasts((prev) => prev.filter((t) => t.id !== id));

  const load = async () => {
    setLoading(true);
    try {
      const data = await getAllNavigationItems();
      setItems(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load navigation items';
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const sortedItems = useMemo(
    () =>
      [...items].sort((a, b) =>
        a.displayOrder !== b.displayOrder ? a.displayOrder - b.displayOrder : a.id - b.id
      ),
    [items]
  );

  const nextDisplayOrder = useMemo(() => {
    if (sortedItems.length === 0) return 0;
    return Math.max(...sortedItems.map((i) => i.displayOrder)) + 1;
  }, [sortedItems]);

  const handleCreate = async (form: NavigationItemFormData) => {
    setIsSubmitting(true);
    try {
      await createNavigationItem({
        label: form.label,
        href: form.href,
        displayOrder: form.displayOrder,
        isActive: form.isActive,
        openInNewTab: form.openInNewTab,
      });
      addToast('Navigation item created successfully!', 'success');
      setShowAddModal(false);
      await load();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create navigation item';
      addToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (form: NavigationItemFormData) => {
    if (!editTarget) return;
    setIsSubmitting(true);
    try {
      await updateNavigationItem(editTarget.id, {
        label: form.label,
        href: form.href,
        displayOrder: form.displayOrder,
        isActive: form.isActive,
        openInNewTab: form.openInNewTab,
      });
      addToast('Navigation item updated successfully!', 'success');
      setEditTarget(null);
      await load();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update navigation item';
      addToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteNavigationItem(deleteTarget.id);
      addToast('Navigation item deleted.', 'success');
      setDeleteTarget(null);
      await load();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete navigation item';
      addToast(message, 'error');
    }
  };

  const handleToggleStatus = async (item: NavigationItemResponse) => {
    try {
      await updateNavigationItemStatus(item.id, !item.isActive);
      addToast(
        `Navigation item ${!item.isActive ? 'shown' : 'hidden'}.`,
        'success'
      );
      await load();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update visibility';
      addToast(message, 'error');
    }
  };

  const handleMove = async (item: NavigationItemResponse, direction: 'up' | 'down') => {
    const idx = sortedItems.findIndex((i) => i.id === item.id);
    if (idx < 0) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    const swapWith = sortedItems[swapIdx];
    if (!swapWith) return;

    setReorderingId(item.id);
    try {
      if (item.displayOrder !== swapWith.displayOrder) {
        await Promise.all([
          updateNavigationItem(item.id, { displayOrder: swapWith.displayOrder }),
          updateNavigationItem(swapWith.id, { displayOrder: item.displayOrder }),
        ]);
      } else {
        // Normalize sequential orders when two adjacent items share the same displayOrder
        const reordered = [...sortedItems];
        reordered[idx] = swapWith;
        reordered[swapIdx] = item;
        await Promise.all(
          reordered.map((entry, orderIndex) =>
            entry.displayOrder !== orderIndex
              ? updateNavigationItem(entry.id, { displayOrder: orderIndex })
              : Promise.resolve(entry)
          )
        );
      }
      await load();
      addToast('Display order updated.', 'success');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to reorder navigation items';
      addToast(message, 'error');
    } finally {
      setReorderingId(null);
    }
  };

  const editInitial: Partial<NavigationItemFormData> | undefined = editTarget
    ? {
        label: editTarget.label,
        href: editTarget.href,
        displayOrder: editTarget.displayOrder,
        isActive: editTarget.isActive,
        openInNewTab: editTarget.openInNewTab,
      }
    : undefined;

  return (
    <Layout
      breadcrumbs={['Website', 'Navigation Bar']}
      headerActions={
        <Button
          variant="primary"
          icon={Plus}
          onClick={() => setShowAddModal(true)}
          id="btn-add-navigation-item"
        >
          Add Navigation Item
        </Button>
      }
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-slide-up">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#213447]">Navigation Bar Management</h1>
          <p className="text-sm text-[#4e6175] mt-1">
            Manage storefront navigation links, visibility, and display order.
          </p>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="h-16 bg-white rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="border border-[rgba(160,180,203,0.2)] rounded-2xl overflow-hidden bg-white">
            {/* Section Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-[#f8fbff] border-b border-[rgba(160,180,203,0.15)]">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#0058cd]" />
                <span className="text-sm font-bold text-[#213447]">Navigation Items</span>
                <span className="text-xs px-2 py-0.5 rounded-md bg-[#edf4ff] text-[#0058cd] font-semibold">
                  {sortedItems.length}
                </span>
              </div>
              <span className="text-xs text-[#697d92]">
                {sortedItems.filter((i) => i.isActive).length} visible
              </span>
            </div>

            {/* Rows */}
            <div className="divide-y divide-[rgba(160,180,203,0.1)]">
              {sortedItems.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <p className="text-sm text-[#4e6175] italic">
                    No navigation items configured yet.
                  </p>
                </div>
              ) : (
                sortedItems.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 px-5 py-3.5 hover:bg-[#f8fbff] transition-colors"
                  >
                    {/* Order indicator */}
                    <div className="w-10 h-10 rounded-xl bg-[#edf4ff] flex items-center justify-center flex-shrink-0 text-xs font-bold text-[#0058cd]">
                      #{item.displayOrder}
                    </div>

                    {/* Label & Link */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-[#213447] truncate">
                          {item.label}
                        </p>
                        {item.openInNewTab && (
                          <ExternalLink
                            size={12}
                            className="text-[#697d92] flex-shrink-0"
                            aria-label="Opens in new tab"
                          />
                        )}
                      </div>
                      <p className="text-xs text-[#697d92] truncate flex items-center gap-1 mt-0.5">
                        <Link2 size={12} className="flex-shrink-0" />
                        <span className="truncate">{item.href}</span>
                      </p>
                    </div>

                    {/* Status Badge */}
                    <Badge variant={item.isActive ? 'success' : 'neutral'}>
                      {item.isActive ? 'Visible' : 'Hidden'}
                    </Badge>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        title="Move up"
                        disabled={index === 0 || reorderingId !== null}
                        onClick={() => handleMove(item, 'up')}
                        className="w-8 h-8 rounded-lg hover:bg-[#edf4ff] flex items-center justify-center text-[#697d92] hover:text-[#0058cd] disabled:opacity-30 transition-all"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        title="Move down"
                        disabled={index === sortedItems.length - 1 || reorderingId !== null}
                        onClick={() => handleMove(item, 'down')}
                        className="w-8 h-8 rounded-lg hover:bg-[#edf4ff] flex items-center justify-center text-[#697d92] hover:text-[#0058cd] disabled:opacity-30 transition-all"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        title={item.isActive ? 'Hide' : 'Show'}
                        onClick={() => handleToggleStatus(item)}
                        className="w-8 h-8 rounded-lg hover:bg-[#edf4ff] flex items-center justify-center text-[#697d92] hover:text-[#0058cd] transition-all"
                      >
                        {item.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                      </button>
                      <button
                        type="button"
                        title="Edit"
                        onClick={() => setEditTarget(item)}
                        className="w-8 h-8 rounded-lg hover:bg-[#edf4ff] flex items-center justify-center text-[#697d92] hover:text-[#0058cd] transition-all"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        title="Delete"
                        onClick={() => setDeleteTarget(item)}
                        className="w-8 h-8 rounded-lg hover:bg-red-50 flex items-center justify-center text-[#697d92] hover:text-[#a83836] transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {showAddModal && (
        <Modal title="Add Navigation Item" onClose={() => setShowAddModal(false)}>
          <NavigationItemForm
            initial={{ displayOrder: nextDisplayOrder }}
            onSubmit={handleCreate}
            onCancel={() => setShowAddModal(false)}
            isSubmitting={isSubmitting}
            submitLabel="Create Item"
          />
        </Modal>
      )}

      {editTarget && (
        <Modal title="Edit Navigation Item" onClose={() => setEditTarget(null)}>
          <NavigationItemForm
            initial={editInitial}
            onSubmit={handleUpdate}
            onCancel={() => setEditTarget(null)}
            isSubmitting={isSubmitting}
            submitLabel="Update Item"
          />
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmationModal
          isOpen={true}
          title="Delete Navigation Item"
          message={`Are you sure you want to delete "${deleteTarget.label}"? This action cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </Layout>
  );
}

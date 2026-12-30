import React, { useState } from 'react';
import Input from '../../ui/Input';
import Button from '../../ui/Button';
import type { NavigationItemFormData } from '../../../types/navigationItem';

interface NavigationItemFormProps {
  initial?: Partial<NavigationItemFormData>;
  onSubmit: (data: NavigationItemFormData) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  submitLabel?: string;
}

export default function NavigationItemForm({
  initial = {},
  onSubmit,
  onCancel,
  isSubmitting,
  submitLabel = 'Save Item',
}: NavigationItemFormProps) {
  const [form, setForm] = useState<NavigationItemFormData>({
    label: '',
    href: '',
    displayOrder: 0,
    isActive: true,
    openInNewTab: false,
    ...initial,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof NavigationItemFormData, string>>>({});

  const set = <K extends keyof NavigationItemFormData>(key: K, val: NavigationItemFormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof NavigationItemFormData, string>> = {};
    if (!form.label.trim()) nextErrors.label = 'Label is required';
    if (!form.href.trim()) nextErrors.href = 'Target URL / path is required';
    if (form.displayOrder < 0 || Number.isNaN(form.displayOrder)) {
      nextErrors.displayOrder = 'Display order must be 0 or greater';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit({
      ...form,
      label: form.label.trim(),
      href: form.href.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="nav-label"
        label="Label"
        required
        placeholder="e.g. Shirts, New Arrivals, Sale"
        value={form.label}
        onChange={(e) => set('label', e.target.value)}
        error={errors.label}
      />

      <Input
        id="nav-href"
        label="Link Path / URL"
        required
        placeholder="e.g. /shirts or https://..."
        value={form.href}
        onChange={(e) => set('href', e.target.value)}
        error={errors.href}
        hint="Use a relative path like /shirts for internal pages, or a full https:// URL for external links."
      />

      <Input
        id="nav-display-order"
        label="Display Order"
        type="number"
        min={0}
        required
        value={String(form.displayOrder)}
        onChange={(e) => set('displayOrder', Math.max(0, Number(e.target.value) || 0))}
        error={errors.displayOrder}
        hint="Lower numbers appear first in the navigation bar."
      />

      <div className="flex flex-col gap-3 pt-1">
        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => set('isActive', e.target.checked)}
            className="w-4 h-4 rounded border-[rgba(160,180,203,0.5)] text-[#0058cd] focus:ring-[#0058cd]"
          />
          <span className="text-sm font-medium text-[#213447]">
            Visible in navigation bar
          </span>
        </label>

        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={form.openInNewTab}
            onChange={(e) => set('openInNewTab', e.target.checked)}
            className="w-4 h-4 rounded border-[rgba(160,180,203,0.5)] text-[#0058cd] focus:ring-[#0058cd]"
          />
          <span className="text-sm font-medium text-[#213447]">
            Open link in a new tab
          </span>
        </label>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-[rgba(160,180,203,0.2)]">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

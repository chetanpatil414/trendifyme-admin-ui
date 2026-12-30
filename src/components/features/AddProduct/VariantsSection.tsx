// src/components/features/AddProduct/VariantsSection.tsx
import React from 'react';
import AttributeManager from '../ProductForm/AttributeManager';
import VariantActions from '../ProductForm/VariantActions';
import VariantTable from '../ProductForm/VariantTable';
import { AttributeGroupUI, VariantRowUI } from '../../../types/ui';
import { ValidationResult } from '../../../utils/validation';

interface VariantsSectionProps {
  attributes: AttributeGroupUI[];
  variants: VariantRowUI[];
  validation: ValidationResult;
  isStale: boolean;
  // Handlers from useProductState
  addAttribute: (attributeId: number, name: string, displayName: string) => void;
  removeAttribute: (attributeId: number) => void;
  addAttributeValue: (attributeId: number, optionId: number, value: string, displayValue: string) => void;
  removeValue: (attributeId: number, optionId: number) => void;
  generateVariants: () => void;
  regenerateSkus: () => void;
  updatePrice: (idx: number, val: number) => void;
  updateStock: (idx: number, val: number) => void;
  updateSku: (idx: number, val: string) => void;
  removeVariant: (idx: number) => void;
}

export default function VariantsSection({
  attributes,
  variants,
  validation,
  isStale,
  addAttribute,
  removeAttribute,
  addAttributeValue,
  removeValue,
  generateVariants,
  regenerateSkus,
  updatePrice,
  updateStock,
  updateSku,
  removeVariant,
}: VariantsSectionProps) {
  
  // Determine which attributes are "active" (i.e. used in current variants)
  // This helps show deletion warnings in AttributeManager
  const activeAttributeNames = variants.length > 0 
    ? attributes.map(a => a.name.toLowerCase()) 
    : [];

  return (
    <div className="space-y-6" id="section-variants">
      {/* 1. Attribute Management */}
      <AttributeManager
        attributes={attributes}
        variantsCount={variants.length}
        activeAttributeNames={activeAttributeNames}
        onAddAttribute={addAttribute}
        onRemoveAttribute={removeAttribute}
        onAddValue={addAttributeValue}
        onRemoveValue={removeValue}
        isStale={isStale}
        onGenerate={generateVariants}
      />

      {/* 2. Actions (Generate/Auto-fill) */}
      <VariantActions
        attributes={attributes}
        hasVariants={variants.length > 0}
        onGenerate={generateVariants}
        onRegenerateSkus={regenerateSkus}
      />

      {/* 3. Variant Table */}
      <VariantTable
        variants={variants}
        attributes={attributes}
        validation={validation}
        onUpdatePrice={updatePrice}
        onUpdateStock={updateStock}
        onUpdateSku={updateSku}
        onRemoveVariant={removeVariant}
      />
    </div>
  );
}

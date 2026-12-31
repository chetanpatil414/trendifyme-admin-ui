// src/components/features/AddProduct/ProductDetailsSection.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Card, { CardHeader } from '../../ui/Card';
import Input, { Select, Textarea, type SelectOption } from '../../ui/Input';
import { ListChecks } from 'lucide-react';
import { Product } from '../../../types/product';
import type { AttributeApi } from '../../../types/attribute';
import { fetchAttributes } from '../../../services/attributeService';

interface ProductDetailsSectionProps {
  data: Partial<Product>;
  onChange: (data: Partial<Product>) => void;
  errors?: Record<string, string>;
}

function extractAttributeOptions(attributes: AttributeApi[], attributeKey: string): SelectOption[] {
  const target = attributeKey.toLowerCase();
  const matchedAttr = attributes.find(
    (attr) =>
      attr.active !== false &&
      (attr.name.toLowerCase() === target || attr.displayName.toLowerCase() === target)
  );
  return (matchedAttr?.options ?? [])
    .filter((opt) => opt.active !== false)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((opt) => ({
      value: opt.displayValue || opt.value,
      label: opt.displayValue || opt.value,
    }));
}

export default function ProductDetailsSection({ data, onChange, errors }: ProductDetailsSectionProps) {
  const [colorOptions, setColorOptions] = useState<SelectOption[]>([]);
  const [fitOptions, setFitOptions] = useState<SelectOption[]>([]);
  const [loadingAttributes, setLoadingAttributes] = useState(true);

  useEffect(() => {
    let active = true;
    fetchAttributes()
      .then((attributes) => {
        if (!active) return;
        setColorOptions(extractAttributeOptions(attributes, 'color'));
        setFitOptions(extractAttributeOptions(attributes, 'fit'));
      })
      .catch(() => {
        if (active) {
          setColorOptions([]);
          setFitOptions([]);
        }
      })
      .finally(() => {
        if (active) setLoadingAttributes(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const update = (field: keyof Product) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    onChange({ ...data, [field]: e.target.value });

  return (
    <Card className="animate-fade-slide-up" id="section-product-details">
      <CardHeader
        icon={ListChecks}
        title="Product Details & Highlights"
        subtitle="Key highlights and expandable content shown on the product page"
      />

      <div className="space-y-8">
        {/* Key Highlights */}
        <div>
          <h3 className="text-sm font-semibold text-[#213447] mb-4">Key Highlights</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <Select
                id="product-fit"
                label="Fit"
                placeholder={loadingAttributes ? 'Loading fits...' : 'Select a fit'}
                value={data.fit || ''}
                onChange={update('fit')}
                options={fitOptions}
                error={errors?.['fit']}
                disabled={loadingAttributes}
              />
              <Link
                to="/attributes"
                className="text-xs font-medium text-[#0058cd] hover:underline self-end"
              >
                Manage fits in Attributes →
              </Link>
            </div>
            <Input
              id="product-occasion"
              label="Occasion"
              placeholder="e.g. Casual"
              value={data.occasion || ''}
              onChange={update('occasion')}
              error={errors?.['occasion']}
            />
            <Input
              id="product-neck"
              label="Neck"
              placeholder="e.g. Round"
              value={data.neck || ''}
              onChange={update('neck')}
              error={errors?.['neck']}
            />
            <Input
              id="product-fabric"
              label="Fabric"
              placeholder="e.g. 100% Cotton"
              value={data.fabric || ''}
              onChange={update('fabric')}
              error={errors?.['fabric']}
            />
            <Input
              id="product-pattern-coverage"
              label="Pattern Coverage"
              placeholder="e.g. Printed"
              value={data.patternCoverage || ''}
              onChange={update('patternCoverage')}
              error={errors?.['patternCoverage']}
            />
            <div className="flex flex-col gap-1">
              <Select
                id="product-color"
                label="Color"
                placeholder={loadingAttributes ? 'Loading colors...' : 'Select a color'}
                value={data.color || ''}
                onChange={update('color')}
                options={colorOptions}
                error={errors?.['color']}
                disabled={loadingAttributes}
              />
              <Link
                to="/attributes"
                className="text-xs font-medium text-[#0058cd] hover:underline self-end"
              >
                Manage colors in Attributes →
              </Link>
            </div>
          </div>
        </div>

        {/* Accordion Content */}
        <div>
          <h3 className="text-sm font-semibold text-[#213447] mb-4">Accordion Content</h3>
          <div className="space-y-5">
            <Textarea
              id="product-disclaimer"
              label="Product Disclaimer"
              placeholder="Legal disclaimers, usage warnings, or product limitations..."
              value={data.productDisclaimer || ''}
              onChange={update('productDisclaimer')}
              error={errors?.['productDisclaimer']}
              rows={3}
              maxLength={2000}
            />
            <Textarea
              id="product-wash-care"
              label="Wash Care"
              placeholder="Washing, drying, and garment care instructions..."
              value={data.washCare || ''}
              onChange={update('washCare')}
              error={errors?.['washCare']}
              rows={3}
              maxLength={2000}
            />
            <Textarea
              id="product-manufacturing-details"
              label="Manufacturing Details"
              placeholder="Country of origin, factory details, production information..."
              value={data.manufacturingDetails || ''}
              onChange={update('manufacturingDetails')}
              error={errors?.['manufacturingDetails']}
              rows={3}
              maxLength={2000}
            />
          </div>
        </div>
      </div>
    </Card>
  );
}

// src/components/features/AddProduct/ProductDetailsSection.tsx
import React from 'react';
import Card, { CardHeader } from '../../ui/Card';
import Input, { Textarea } from '../../ui/Input';
import { ListChecks } from 'lucide-react';
import { Product } from '../../../types/product';

interface ProductDetailsSectionProps {
  data: Partial<Product>;
  onChange: (data: Partial<Product>) => void;
  errors?: Record<string, string>;
}

export default function ProductDetailsSection({ data, onChange, errors }: ProductDetailsSectionProps) {
  const update = (field: keyof Product) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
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
            <Input
              id="product-fit"
              label="Fit"
              placeholder="e.g. Oversized Fit"
              value={data.fit || ''}
              onChange={update('fit')}
              error={errors?.['fit']}
            />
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

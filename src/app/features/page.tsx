import type { Metadata } from "next";
import { Suspense } from 'react';
import FeaturesPageClient from './FeaturesPageClient';

import { archivedMeta } from "@/lib/seo";
export const metadata: Metadata = archivedMeta("JS Features (old)");

export default function FeaturesPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading content...</div>}>
      <FeaturesPageClient />
    </Suspense>
  );
}

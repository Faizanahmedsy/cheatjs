import { archivedMeta } from '@/lib/seo';
import { Suspense } from 'react';
import AIPageContent from './AIPageContent';

export const metadata = archivedMeta('AI Engineering (old)');

export default function AIPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading content...</div>}>
      <AIPageContent />
    </Suspense>
  );
}

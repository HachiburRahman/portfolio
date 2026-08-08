'use client';

import { ResourcePage } from '@/components/admin/resource-page';
import { EXPERIENCE } from '@/components/admin/resource-config';

export default function AdminExperiencePage() {
  return <ResourcePage config={EXPERIENCE} />;
}

'use client';

import { ResourcePage } from '@/components/admin/resource-page';
import { EDUCATION } from '@/components/admin/resource-config';

export default function AdminEducationPage() {
  return <ResourcePage config={EDUCATION} />;
}

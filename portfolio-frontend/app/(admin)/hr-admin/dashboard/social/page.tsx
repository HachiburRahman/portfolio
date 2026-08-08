'use client';

import { ResourcePage } from '@/components/admin/resource-page';
import { SOCIAL } from '@/components/admin/resource-config';

export default function AdminSocialPage() {
  return <ResourcePage config={SOCIAL} />;
}

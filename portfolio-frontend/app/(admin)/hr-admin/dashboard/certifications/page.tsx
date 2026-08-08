'use client';

import { ResourcePage } from '@/components/admin/resource-page';
import { CERTIFICATIONS } from '@/components/admin/resource-config';

export default function AdminCertificationsPage() {
  return <ResourcePage config={CERTIFICATIONS} />;
}

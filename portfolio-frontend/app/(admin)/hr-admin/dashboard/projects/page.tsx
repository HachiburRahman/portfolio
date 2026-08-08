'use client';

import { ResourcePage } from '@/components/admin/resource-page';
import { PROJECTS } from '@/components/admin/resource-config';

export default function AdminProjectsPage() {
  return <ResourcePage config={PROJECTS} />;
}

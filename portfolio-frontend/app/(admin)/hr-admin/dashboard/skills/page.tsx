'use client';

import { ResourcePage } from '@/components/admin/resource-page';
import { SKILLS } from '@/components/admin/resource-config';

export default function AdminSkillsPage() {
  return <ResourcePage config={SKILLS} />;
}

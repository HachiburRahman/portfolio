import { Github, Linkedin, Mail, MessageCircle, Twitter, Globe, Instagram, Facebook } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/**
 * Maps the `icon` string stored on a SocialLink document to a component.
 * Unknown values fall back to a globe rather than rendering nothing, so adding
 * a platform from the dashboard never leaves a hole in the layout.
 */
const ICONS: Record<string, LucideIcon> = {
  github: Github,
  linkedin: Linkedin,
  mail: Mail,
  email: Mail,
  whatsapp: MessageCircle,
  twitter: Twitter,
  x: Twitter,
  instagram: Instagram,
  facebook: Facebook,
  website: Globe,
};

export function SocialIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name?.toLowerCase()] ?? Globe;
  return <Icon className={className} aria-hidden />;
}

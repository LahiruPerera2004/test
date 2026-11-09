import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, ExternalLink, Menu, Sparkles, X } from 'lucide-react';
import type { SVGProps } from 'react';

const icons = {
  'arrow-down': ArrowDown,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up-right': ArrowUpRight,
  'chevron-down': ChevronDown,
  'external-link': ExternalLink,
  menu: Menu,
  sparkles: Sparkles,
  x: X,
} as const;

type ActionIconProps = SVGProps<SVGSVGElement> & {
  name: keyof typeof icons;
};

export default function ActionIcon({ name, className = '', ...props }: ActionIconProps) {
  const Icon = icons[name];
  return <Icon {...props} aria-hidden="true" className={`action-icon ${className}`.trim()} strokeWidth={2.25} />;
}

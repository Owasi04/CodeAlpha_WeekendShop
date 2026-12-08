import {
  Apple,
  Armchair,
  Coffee,
  Droplets,
  Laptop,
  Package,
  PenTool,
  ShoppingBag,
  Sparkles,
  Tag
} from 'lucide-react';

const ICON_MAP = {
  desk: Laptop,
  kitchen: Coffee,
  stationery: PenTool,
  accessories: ShoppingBag,
  everyday: Package,
  beauty: Sparkles,
  fragrances: Droplets,
  furniture: Armchair,
  groceries: Apple
};

export default function CategoryIcon({ category, className = 'w-4 h-4' }) {
  const key = (category || '').trim().toLowerCase();
  const Icon = ICON_MAP[key] || Tag;
  return <Icon className={className} />;
}

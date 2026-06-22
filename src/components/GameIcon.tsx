import * as Icons from 'lucide-react';
import type { LucideProps } from 'lucide-react';

interface IconProps extends LucideProps {
  name: string;
  className?: string;
  size?: number;
}

export function GameIcon({ name, className, size = 18, ...rest }: IconProps) {
  const Comp = (Icons as unknown as Record<string, React.ComponentType<LucideProps>>)[name] ?? Icons.HelpCircle;
  return <Comp className={className} size={size} {...rest} />;
}

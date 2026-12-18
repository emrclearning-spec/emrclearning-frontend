import React from 'react';
import {
  BookOpen,
  BrainCircuit,
  ClipboardCheck,
  FlaskConical,
  Layers,
  Sparkles,
  Users,
} from 'lucide-react';

export const CategoryIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'h-5 w-5',
}) => {
  switch (name) {
    case 'brain-circuit':
      return <BrainCircuit className={className} aria-hidden="true" />;
    case 'book-open':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'users':
      return <Users className={className} aria-hidden="true" />;
    case 'flask-conical':
      return <FlaskConical className={className} aria-hidden="true" />;
    case 'clipboard-check':
      return <ClipboardCheck className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    default:
      return <Layers className={className} aria-hidden="true" />;
  }
};

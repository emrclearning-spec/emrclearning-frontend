import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action }) => {
  return (
    <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-10 text-center flex flex-col items-center gap-3">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-light-primary-container text-light-primary">
        <Inbox className="h-6 w-6" />
      </span>
      <h3 className="font-title text-title-md text-light-on-surface">{title}</h3>
      <p className="font-body text-body-md text-light-on-surface-variant max-w-md">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
};

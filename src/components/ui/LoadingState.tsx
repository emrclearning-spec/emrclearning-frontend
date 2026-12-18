import React from 'react';

export const LoadingState: React.FC<{ label?: string }> = ({ label = 'Loading training workspace...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-100 border-t-light-primary" />
      <p className="font-body text-body-md text-light-on-surface-variant">{label}</p>
    </div>
  );
};

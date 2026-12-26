import React from 'react';
import { Compass, GraduationCap, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PublicLayout } from '../../layouts/PublicLayout';

export const NotFoundPage: React.FC = () => {
  useDocumentTitle('Page Not Found — EMRC Learning Hub');

  return (
    <PublicLayout showSearch={false}>
      <section className="mx-auto max-w-2xl px-4 sm:px-6 py-20 text-center flex flex-col items-center gap-5 animate-fade-in-up">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-light-primary-container text-light-primary">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="font-mono text-mono-md text-light-primary">404 · PAGE NOT FOUND</p>
        <h1 className="font-headline text-headline-lg text-light-on-surface">
          We couldn&apos;t find that page
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
          The link may have moved or the URL may be mistyped. Choose a portal below to continue.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-primary-800"
          >
            <Home className="h-4 w-4" />
            <span>Teacher Home</span>
          </Link>
          <Link
            to="/student"
            className="inline-flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2.5 font-label text-label-lg text-light-on-surface hover:border-light-primary"
          >
            <GraduationCap className="h-4 w-4" />
            <span>Student Portal</span>
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
};

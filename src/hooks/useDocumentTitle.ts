import { useEffect } from 'react';

interface SeoOptions {
  description?: string;
  noIndex?: boolean;
  courseSchema?: {
    name: string;
    description: string;
    providerName?: string;
    rating?: number;
    reviewCount?: number;
  };
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function useDocumentTitle(title: string, options?: SeoOptions): void {
  const description = options?.description;
  const noIndex = options?.noIndex;
  const courseName = options?.courseSchema?.name;
  const courseDesc = options?.courseSchema?.description;
  const providerName = options?.courseSchema?.providerName;
  const rating = options?.courseSchema?.rating;
  const reviewCount = options?.courseSchema?.reviewCount;

  useEffect(() => {
    document.title = title;
    upsertMeta('property', 'og:title', title);
    upsertMeta('name', 'twitter:title', title);

    if (description) {
      upsertMeta('name', 'description', description);
      upsertMeta('property', 'og:description', description);
      upsertMeta('name', 'twitter:description', description);
    }

    if (noIndex !== undefined) {
      upsertMeta(
        'name',
        'robots',
        noIndex
          ? 'noindex, nofollow'
          : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      );
    }

    const scriptId = 'dynamic-course-schema';
    const existingScript = document.getElementById(scriptId);
    if (courseName && courseDesc) {
      const schemaObj: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: courseName,
        description: courseDesc,
        provider: {
          '@type': 'EducationalOrganization',
          name: providerName || 'EMRC, Osmania University, Hyderabad',
        },
      };
      if (rating && reviewCount) {
        schemaObj.aggregateRating = {
          '@type': 'AggregateRating',
          ratingValue: rating,
          reviewCount,
        };
      }
      const script = existingScript || document.createElement('script');
      script.id = scriptId;
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(schemaObj);
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, noIndex, courseName, courseDesc, providerName, rating, reviewCount]);
}

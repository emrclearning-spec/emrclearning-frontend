import React, { useEffect, useMemo, useState } from 'react';
import { Check, Layers, ShoppingCart, Star } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { CategoryIcon } from '../../components/ui/CategoryIcon';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { SafeImage } from '../../components/ui/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { TeacherLayout } from '../../layouts/TeacherLayout';
import { services } from '../../services';
import { Category, Course, Enrollment } from '../../types';
import { formatCurrency } from '../../utils/format';

export const TeacherCatalogPage: React.FC = () => {
  useDocumentTitle('Training Catalog — EMRC Learning Hub Teacher');
  const { user } = useAuth();
  const { addItem, setIsCartOpen } = useCart();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');

  useEffect(() => {
    if (!user) return;
    Promise.all([
      services.courses.getPublished('teacher'),
      services.categories.getAll(),
      services.enrollments.getByTeacher(user.id),
    ]).then(([c, cat, enr]) => {
      setCourses(c);
      setCategories(cat);
      setEnrollments(enr);
      setLoading(false);
    });
  }, [user]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((c) => {
      const catOk = selectedCategory === 'all' || c.categoryId === selectedCategory;
      const diffOk = difficultyFilter === 'all' || c.difficulty === difficultyFilter;
      const qOk =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.trainerName.toLowerCase().includes(q);
      return catOk && diffOk && qOk;
    });
  }, [courses, selectedCategory, difficultyFilter, searchQuery]);

  if (loading) {
    return (
      <TeacherLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
        <LoadingState />
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search teacher training courses, tracks, or trainers..."
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Browse Training Catalog
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Select Online streaming, Offline download packs, or Live workshop seats.
          </p>
        </div>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          aria-label="Filter by difficulty"
          className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-label text-label-lg text-light-on-surface focus:border-light-primary focus:outline-none w-fit"
        >
          <option value="all">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-label text-label-lg transition-colors ${
            selectedCategory === 'all'
              ? 'bg-light-primary text-light-on-primary'
              : 'border border-light-surface-container bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>All Tracks</span>
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-label text-label-lg transition-colors ${
              selectedCategory === cat.id
                ? 'bg-light-primary text-light-on-primary'
                : 'border border-light-surface-container bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary'
            }`}
          >
            <CategoryIcon name={cat.icon} className="h-4 w-4" />
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching training courses"
          description="Try resetting your category or search query."
          action={
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setDifficultyFilter('all');
                setSearchQuery('');
              }}
              className="rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 items-stretch">
          {filtered.map((course) => {
            const owned = enrollments.find((e) => e.courseId === course.id);
            return (
              <article
                key={course.id}
                className="group flex flex-col overflow-hidden rounded-md border border-light-surface-container bg-light-surface-container-lowest shadow-sm hover:shadow-md transition-all h-full"
              >
                <Link to={`/courses/${course.id}`} className="block relative overflow-hidden">
                  <SafeImage
                    src={course.thumbnail}
                    alt={course.title}
                    className="h-44 w-full object-cover"
                  />
                  {owned ? (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-success px-2.5 py-1 font-label text-label-md text-on-success">
                      <Check className="h-3.5 w-3.5" /> Enrolled ({owned.format})
                    </span>
                  ) : (
                    <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-light-primary px-2.5 py-1 font-label text-label-md text-light-on-primary">
                      {course.badgeLabel}
                    </span>
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5 gap-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-light-primary">
                        {course.categoryName}
                      </span>
                      <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                        {course.durationLabel}
                      </span>
                    </div>
                    <Link
                      to={`/courses/${course.id}`}
                      className="font-title text-title-lg text-light-on-surface group-hover:text-light-primary transition-colors"
                    >
                      {course.title}
                    </Link>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {course.trainerName} · {course.pdHours} PD hrs
                    </p>
                    <div className="flex items-center gap-1.5 pt-1">
                      <span className="font-label text-label-lg tabular-nums text-light-on-surface">
                        {course.rating.toFixed(1)}
                      </span>
                      <Star className="h-4 w-4 text-warning fill-warning" />
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        ({course.enrolledCount} teachers)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-light-surface-container-low pt-4 gap-2">
                    {owned ? (
                      <Link
                        to={`/teacher/learn/${course.id}`}
                        className="w-full inline-flex items-center justify-center rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800 transition-colors"
                      >
                        Open Training Player
                      </Link>
                    ) : (
                      <>
                        <div>
                          <span className="font-headline text-headline-md tabular-nums text-light-on-surface">
                            {formatCurrency(course.pricing.online)}
                          </span>
                          <span className="font-body text-body-sm text-light-on-surface-variant ml-1">
                            online
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/courses/${course.id}`}
                            className="rounded border border-light-outline-variant px-3 py-2 font-label text-label-md text-light-on-surface hover:border-light-primary"
                          >
                            Details
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              addItem(course.id, 'online');
                              showToast(`Added "${course.title}" to cart.`);
                              setIsCartOpen(true);
                            }}
                            className="inline-flex items-center gap-1.5 rounded bg-light-primary px-3 py-2 font-label text-label-md text-light-on-primary hover:bg-primary-800"
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            <span>Buy</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </TeacherLayout>
  );
};

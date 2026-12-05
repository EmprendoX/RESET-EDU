import { useEffect } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ZodError } from 'zod';
import { ChevronRight } from 'lucide-react';
import {
  businessProfileFormSchema,
  type BusinessProfileFormInput,
} from '@/lib/business/businessProfileSchema';
import { useBusinessProfile } from '@/hooks/useBusinessProfile';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { FullScreenSpinner, LoadingSkeleton } from '@/components/common';
import { ErrorState } from '@/components/common/ErrorState';
import { buildLoginUrl } from '@/lib/auth/loginRedirect';
import { brand } from '@/config/brand';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { useI18n } from '@/i18n';
import { LanguageSwitch } from '@/components/common/LanguageSwitch';

function SectionTitle({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="md:col-span-2">
      <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
        {title}
      </h2>
      {description ? (
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      ) : null}
    </div>
  );
}

export function BusinessProfilePage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isOnboarding = searchParams.get('onboarding') === '1';
  const { isAuthenticated, authReady } = useAuth();
  const { t } = useI18n();
  const {
    profile,
    isLoading,
    isError,
    refetch,
    saveProfile,
    isSaving,
    saveError,
  } = useBusinessProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BusinessProfileFormInput>({
    defaultValues: {
      business_name: '',
      industry: '',
      business_model: '',
      target_customer: '',
      main_goal: '',
      main_challenge: '',
      current_stage: '',
      country: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (!profile) return;
    reset({
      business_name: profile.business_name,
      industry: profile.industry,
      business_model: profile.business_model,
      target_customer: profile.target_customer,
      main_goal: profile.main_goal,
      main_challenge: profile.main_challenge,
      current_stage: profile.current_stage,
      country: profile.country,
      notes: profile.notes ?? '',
    });
  }, [profile, reset]);

  if (!authReady) {
    return <FullScreenSpinner label={t.common.loadingSession} />;
  }
  if (!isAuthenticated) {
    if (isSupabaseConfigured()) {
      return (
        <Navigate
          to={buildLoginUrl(location.pathname, location.search)}
          replace
        />
      );
    }
    return <Navigate to="/" replace />;
  }

  async function onSubmit(values: BusinessProfileFormInput) {
    const parsed = businessProfileFormSchema.safeParse(values);
    if (!parsed.success) return;
    await saveProfile(parsed.data);
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-10">
        <LoadingSkeleton variant="sidebar" rows={6} />
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <ErrorState
          title={t.business.loadError}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const saveErr =
    saveError instanceof ZodError
      ? saveError.errors.map((e) => e.message).join(' ')
      : saveError instanceof Error
        ? saveError.message
        : saveError
          ? t.business.saveError
          : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div className="flex items-center justify-between gap-3">
        <nav className="flex flex-wrap items-center gap-1 text-xs text-slate-500">
          <Link to="/" className="hover:text-slate-800">
            {t.common.home}
          </Link>
          <ChevronRight className="h-3 w-3" aria-hidden />
          <Link to="/dashboard" className="hover:text-slate-800">
            {t.header.myClassroom}
          </Link>
          <ChevronRight className="h-3 w-3" aria-hidden />
          <span className="text-slate-800">{t.business.breadcrumb}</span>
        </nav>
        <LanguageSwitch />
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {t.business.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {t.business.subtitle}
        </p>
      </div>

      {isOnboarding ? (
        <div
          className="flex flex-col gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-5 py-4 text-sm text-brand-900 sm:flex-row sm:items-center sm:justify-between"
          role="status"
        >
          <div>
            <p className="font-semibold">{t.business.welcome(brand.name)}</p>
            <p className="mt-1 text-xs text-brand-800">
              {t.business.onboardingBody}
            </p>
          </div>
          <Link
            to="/dashboard"
            className="self-start whitespace-nowrap rounded-lg border border-brand-300 bg-white px-3 py-1.5 text-xs font-medium text-brand-700 hover:bg-brand-100 sm:self-auto"
          >
            {t.business.skip}
          </Link>
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="surface-panel space-y-8 p-6"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <SectionTitle
            title={t.business.generalTitle}
            description={t.business.generalDescription}
          />
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600">
              {t.business.businessName}
            </label>
            <input
              className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              {...register('business_name')}
            />
            {errors.business_name ? (
              <p className="mt-1 text-xs text-rose-600">
                {errors.business_name.message}
              </p>
            ) : null}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">
              {t.business.industry}
            </label>
            <input
              className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              {...register('industry')}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">
              {t.business.country}
            </label>
            <input
              className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              {...register('country')}
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600">
              {t.business.businessModel}
            </label>
            <textarea
              rows={2}
              className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              {...register('business_model')}
            />
          </div>

          <SectionTitle
            title={t.business.customerTitle}
            description={t.business.customerDescription}
          />
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600">
              {t.business.targetCustomer}
            </label>
            <textarea
              rows={3}
              className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              {...register('target_customer')}
            />
          </div>

          <SectionTitle
            title={t.business.goalsTitle}
            description={t.business.goalsDescription}
          />
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600">
              {t.business.mainGoal}
            </label>
            <textarea
              rows={2}
              className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              {...register('main_goal')}
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600">
              {t.business.mainChallenge}
            </label>
            <textarea
              rows={2}
              className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              {...register('main_challenge')}
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600">
              {t.business.stage}
            </label>
            <input
              className="focus-ring mt-1 w-full max-w-md rounded-lg border border-slate-200 px-3 py-2 text-sm"
              {...register('current_stage')}
              placeholder={t.business.stagePlaceholder}
            />
          </div>

          <SectionTitle
            title={t.business.notesTitle}
            description={t.business.notesDescription}
          />
          <div className="md:col-span-2">
            <textarea
              rows={4}
              className="focus-ring mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              {...register('notes')}
              placeholder={t.business.notesPlaceholder}
            />
          </div>
        </div>

        {saveErr ? (
          <p className="text-sm text-rose-600">{saveErr}</p>
        ) : null}

        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
          <Link
            to="/dashboard"
            className="focus-ring inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            {t.business.back}
          </Link>
          <Button type="submit" loading={isSaving}>
            {t.business.save}
          </Button>
        </div>
      </form>
    </div>
  );
}

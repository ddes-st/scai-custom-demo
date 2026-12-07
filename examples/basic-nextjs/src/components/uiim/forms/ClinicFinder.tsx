'use client';

import React, { JSX, useState } from 'react';
import { Field, ImageField, NextImage, Text } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface ClinicFinderFields {
  Title?: Field<string>;
  Placeholder?: Field<string>;
  SubmitLabel?: Field<string>;
  LocationLabel?: Field<string>;
  MapImage?: ImageField;
}

type ClinicFinderProps = ComponentProps & {
  fields: ClinicFinderFields;
};

const ClinicFinderDefaultComponent = (): JSX.Element => (
  <div className="component clinic-finder">
    <span className="is-empty-hint">ClinicFinder</span>
  </div>
);

const SearchForm = ({
  fields,
  isEditing,
  tone,
  inputId,
}: {
  fields: ClinicFinderFields;
  isEditing?: boolean;
  tone: 'light' | 'teal';
  inputId: string;
}): JSX.Element => {
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const onLight = tone === 'light';

  const locate = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setMessage('Location is unavailable in this browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setQuery(`${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`);
        setMessage('');
      },
      () => {
        setMessage('Location permission was not granted.');
      }
    );
  };

  return (
    <form
      className="flex w-full max-w-3xl flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setMessage(query.trim());
      }}
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor={inputId}>
          {fields.Placeholder?.value || fields.Title?.value || 'City or postcode'}
        </label>
        <Input
          id={inputId}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={fields.Placeholder?.value || ''}
          className="h-12 flex-1 border-0 bg-white px-5 text-base shadow-none placeholder:text-[var(--brand-heading,#595959)]"
          style={{
            borderRadius: '100px',
            color: 'var(--brand-fg, #212529)',
            fontFamily: 'var(--brand-body-font, inherit)',
          }}
        />
        <Button
          type="submit"
          className="h-12 px-8 text-base font-medium shadow-none hover:opacity-90"
          style={{
            borderRadius: 'var(--brand-button-radius, 100px)',
            backgroundColor: 'var(--brand-primary, #413c3c)',
            color: 'var(--brand-primary-foreground, #ffffff)',
            fontFamily: 'var(--brand-body-font, inherit)',
          }}
        >
          <Text field={fields.SubmitLabel} />
        </Button>
      </div>
      {(fields.LocationLabel?.value || isEditing) && (
        <button
          type="button"
          onClick={locate}
          className="w-fit text-sm underline underline-offset-4"
          style={{
            color: onLight ? 'var(--brand-fg, #212529)' : 'var(--brand-secondary-foreground, #212529)',
            fontFamily: 'var(--brand-body-font, inherit)',
          }}
        >
          <Text field={fields.LocationLabel} />
        </button>
      )}
      {isEditing && <Text field={fields.Placeholder} className="text-xs opacity-70" />}
      {message && (
        <p className="text-sm" style={{ fontFamily: 'var(--brand-body-font, inherit)' }}>
          {message}
        </p>
      )}
    </form>
  );
};

export const Default = ({ fields, params, page }: ClinicFinderProps): JSX.Element => {
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;

  if (!fields) return <ClinicFinderDefaultComponent />;

  return (
    <section
      className={cn('component clinic-finder w-full px-6 py-16', styles)}
      id={RenderingIdentifier}
      style={{ backgroundColor: 'var(--brand-bg, #ffffff)' }}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        {(fields.Title?.value || isEditing) && (
          <Text
            field={fields.Title}
            tag="h2"
            className="text-3xl font-extrabold md:text-5xl"
            style={{
              color: 'var(--brand-heading, #595959)',
              fontFamily: 'var(--brand-heading-font, inherit)',
            }}
          />
        )}
        <SearchForm
          fields={fields}
          isEditing={isEditing}
          tone="light"
          inputId={`${RenderingIdentifier || 'clinic-finder'}-query`}
        />
      </div>
    </section>
  );
};

export const Band = (props: ClinicFinderProps): JSX.Element => {
  const { fields, params, page } = props;
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;
  const route = (
    page as { layout?: { sitecore?: { route?: { templateName?: string; templateId?: string } } } }
  )?.layout?.sitecore?.route;
  const templateId = String(route?.templateId || '').replace(/[{}-]/g, '').toLowerCase();
  if (route?.templateName === 'Blog Article' || templateId === 'e46dceb2324047e489da1d21569e7d23') {
    return WithMap(props);
  }

  if (!fields) return <ClinicFinderDefaultComponent />;

  return (
    <section
      className={cn('component clinic-finder w-full px-6 py-12', styles)}
      id={RenderingIdentifier}
      style={{ backgroundColor: 'var(--brand-secondary, #78dfe5)' }}
    >
      <div className="mx-auto flex max-w-[72rem] flex-col items-start gap-5">
        {(fields.Title?.value || isEditing) && (
          <Text
            field={fields.Title}
            tag="h2"
            className="text-2xl font-extrabold md:text-[2rem]"
            style={{
              color: 'var(--brand-heading, #595959)',
              fontFamily: 'var(--brand-heading-font, inherit)',
            }}
          />
        )}
        <SearchForm
          fields={fields}
          isEditing={isEditing}
          tone="teal"
          inputId={`${RenderingIdentifier || 'clinic-finder-band'}-query`}
        />
      </div>
    </section>
  );
};

export const WithMap = ({ fields, params, page }: ClinicFinderProps): JSX.Element => {
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;
  const hasMap = Boolean(fields.MapImage?.value?.src);

  if (!fields) return <ClinicFinderDefaultComponent />;

  return (
    <section
      className={cn('component clinic-finder w-full px-6 py-16', styles)}
      id={RenderingIdentifier}
      style={{ backgroundColor: 'var(--brand-accent, #d2f4f6)' }}
    >
      <div className="mx-auto grid max-w-[72rem] items-center gap-10 md:grid-cols-2">
        {(hasMap || isEditing) && fields.MapImage && (
          <NextImage
            field={fields.MapImage}
            className="h-auto w-full object-contain"
          />
        )}
        <div className="flex flex-col gap-5">
          {(fields.Title?.value || isEditing) && (
            <Text
              field={fields.Title}
              tag="h2"
              className="text-2xl font-extrabold md:text-[2rem]"
              style={{
                color: 'var(--brand-heading, #595959)',
                fontFamily: 'var(--brand-heading-font, inherit)',
              }}
            />
          )}
          <SearchForm
            fields={fields}
            isEditing={isEditing}
            tone="light"
            inputId={`${RenderingIdentifier || 'clinic-finder-map'}-query`}
          />
        </div>
      </div>
    </section>
  );
};


import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { IconBriefcase2 } from "@tabler/icons-react";

import Card from "../../../app/components/ui/Card";

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

const AuthLayout = ({
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) => {
  return (
    <main className="relative isolate h-dvh w-full overflow-x-hidden overflow-y-auto overscroll-y-contain bg-background text-primary-text">
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -right-40 -top-40 size-120 rounded-full bg-brand/6 blur-[120px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-48 -left-40 size-105 rounded-full bg-brand/4 blur-[120px]"
      />

      <div className="relative mx-auto flex min-h-full w-full max-w-110 flex-col px-6 pb-6 pt-7 sm:max-w-md sm:justify-center sm:px-6 sm:py-10">
        {/* Brand */}
        <header className="mb-8 flex shrink-0 justify-center sm:mb-9">
          <Link
            to="/"
            aria-label="J&G Pursuits home"
            className="inline-flex items-center gap-3 rounded-xl outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            <span className="flex size-11 items-center justify-center rounded-xl border border-brand/20 bg-brand/10 text-brand">
              <IconBriefcase2 size={23} stroke={2.1} />
            </span>

            <span className="text-xl font-extrabold tracking-tight">
              J&G <span className="text-brand">Pursuits</span>
            </span>
          </Link>
        </header>

        {/* Form area */}
        <section className="flex flex-1 flex-col justify-center sm:flex-none">
          <Card
            padding="none"
            className="rounded-none border-0 bg-transparent shadow-none sm:rounded-2xl sm:border sm:border-border/80 sm:bg-surface sm:p-8 sm:shadow-[0_24px_80px_rgba(0,0,0,0.24)]"
          >
            <div className="mb-6 space-y-2 sm:mb-7">
              <h1 className="text-2xl font-extrabold tracking-tight text-primary-text sm:text-[1.75rem]">
                {title}
              </h1>

              <p className="text-sm leading-6 text-secondary-text">
                {description}
              </p>
            </div>

            {children}
          </Card>
        </section>

        {/* Footer */}
        <div className="mt-8 shrink-0 sm:mt-6">
          {footer && (
            <div className="text-center text-sm text-secondary-text">
              {footer}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default AuthLayout;

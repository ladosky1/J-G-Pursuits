import { Link } from "react-router-dom";
import {
  IconArrowRight,
  IconBriefcase2,
} from "@tabler/icons-react";

import ProductPreview from "../components/ProductPreview";

const WelcomePage = () => {
  return (
    <main className="relative h-dvh overflow-hidden bg-background text-primary-text">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 size-120 rounded-full bg-brand/5 blur-[120px]"
      />

      <div className="relative mx-auto flex h-full w-full max-w-7xl flex-col px-5 py-5 sm:px-10 sm:py-7 lg:px-12">
        {/* Brand */}
        <Link
          to="/"
          aria-label="J&G Pursuits home"
          className="flex w-fit shrink-0 items-center gap-3"
        >
          <span className="flex size-11 items-center justify-center rounded-xl border border-brand/20 bg-brand/10 text-brand">
            <IconBriefcase2 size={23} stroke={2.1} />
          </span>

          <span className="text-xl font-extrabold tracking-tight">
            J&G <span className="text-brand">Pursuits</span>
          </span>
        </Link>

        {/* Main content */}
        <section className="mt-5 grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)_auto] gap-2 lg:mt-0 lg:grid-cols-[1fr_1fr] lg:grid-rows-1 lg:items-center lg:gap-6">
          {/* Heading and description */}
          <div className="flex min-w-0 flex-col justify-center lg:pr-4">
            <h1 className="text-[2.25rem] font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Take control of
              <span className="block text-brand">
                your next move.
              </span>
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-secondary-text sm:mt-5 sm:text-lg sm:leading-8">
              Keep your job applications and freelance gigs organized,
              stay ahead of important follow-ups, and understand your
              progress — all in one place.
            </p>
          </div>

          {/* Product visual */}
          <div className="flex min-h-0 w-full items-center justify-center lg:pl-4">
            <ProductPreview />
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 pb-1 sm:flex-row sm:gap-3 lg:hidden">
            <Link
              to="/register"
              className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-[#17191F] transition-all hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Create your account
              <IconArrowRight size={18} />
            </Link>

            <Link
              to="/login"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-border bg-surface px-6 py-3 text-sm font-semibold text-primary-text transition-colors hover:border-brand/40 hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              I already have an account
            </Link>
          </div>

          {/* Desktop actions stay beside the copy */}
          <div className="hidden lg:absolute lg:bottom-[22%] lg:left-12 lg:flex lg:gap-3">
            <Link
              to="/register"
              className="inline-flex min-h-13 items-center justify-center gap-3 rounded-xl bg-brand px-7 py-3 text-sm font-bold text-[#17191F] transition-all hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Create your account
              <IconArrowRight size={18} />
            </Link>

            <Link
              to="/login"
              className="inline-flex min-h-13 items-center justify-center rounded-xl border border-border bg-surface px-7 py-3 text-sm font-semibold text-primary-text transition-colors hover:border-brand/40 hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              I already have an account
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
};

export default WelcomePage;

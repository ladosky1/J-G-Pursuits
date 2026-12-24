import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  IconBriefcase,
  IconChartBar,
  IconFolders,
  IconHome,
  IconLogout,
  IconMenu2,
  IconPlus,
  IconSettings,
  IconBell,
} from "@tabler/icons-react";

interface MobileNavigationProps {
  onCreateOpportunity: () => void;
  onLogout: () => void;
  isLoggingOut: boolean;
}

const moreNavigation = [
  { label: "Analytics", path: "/analytics", icon: IconChartBar },
  { label: "Categories", path: "/categories", icon: IconFolders },
  { label: "Settings", path: "/settings", icon: IconSettings },
];

const MobileNavigation = ({
  onCreateOpportunity,
  onLogout,
  isLoggingOut,
}: MobileNavigationProps) => {
  const [openMoreRoute, setOpenMoreRoute] = useState<string | null>(null);
  const navigationRef = useRef<HTMLDivElement>(null);

  const location = useLocation();
  const navigate = useNavigate();

  const routeKey = `${location.pathname}${location.search}`;
  const isMoreOpen = openMoreRoute === routeKey;

  useEffect(() => {
    const handleOutsideClick = (event: PointerEvent) => {
      if (
        navigationRef.current &&
        !navigationRef.current.contains(event.target as Node)
      ) {
        setOpenMoreRoute(null);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMoreRoute(null);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const isMoreActive = moreNavigation.some(
    (item) => item.path === location.pathname,
  );

  const renderLink = (
    label: string,
    path: string,
    Icon: typeof IconHome,
  ) => {
    const isActive = location.pathname === path;

    return (
      <NavLink
        to={path}
        end
        aria-label={label}
        aria-current={isActive ? "page" : undefined}
        className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl py-1 transition-colors duration-150 ${
          isActive
            ? "text-brand"
            : "text-muted-text hover:text-primary-text"
        }`}
      >
        <motion.span
          animate={{
            y: isActive ? -2 : 0,
            scale: isActive ? 1.08 : 1,
          }}
          whileTap={{ scale: 0.82 }}
          transition={{ duration: 0.18 }}
        >
          <Icon size={21} stroke={1.8} />
        </motion.span>

        <span className="text-[10px] font-semibold leading-none">
          {label}
        </span>
      </NavLink>
    );
  };

  return (
    <div
      ref={navigationRef}
      className="fixed bottom-[calc(12px+env(safe-area-inset-bottom))] left-1/2 z-50 w-[min(calc(100%-2rem),420px)] -translate-x-1/2 md:hidden"
    >
      <AnimatePresence>
        {isMoreOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className="absolute bottom-[calc(100%+12px)] right-0 w-52 overflow-hidden rounded-2xl border border-border bg-surface p-2 shadow-2xl"
          >
            {moreNavigation.map(({ label, path, icon: Icon }) => (
              <button
                key={path}
                type="button"
                onClick={() => {
                  setOpenMoreRoute(null);
                  navigate(path);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition-colors ${
                  location.pathname === path
                    ? "bg-surface-elevated text-brand"
                    : "text-secondary-text hover:bg-surface-elevated hover:text-primary-text"
                }`}
              >
                <Icon size={18} />
                <span>{label}</span>
              </button>
            ))}

            <div className="my-1 border-t border-border" />

            <button
              type="button"
              disabled={isLoggingOut}
              onClick={onLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-danger transition-colors hover:bg-surface-elevated disabled:opacity-50"
            >
              <IconLogout size={18} />
              <span>
                {isLoggingOut ? "Logging out..." : "Logout"}
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <nav
        aria-label="Mobile navigation"
        className="flex min-h-17 items-center justify-between gap-1 rounded-3xl border border-white/10 bg-surface px-2 py-2 shadow-[0_12px_35px_rgb(0_0_0/30%)]"
      >
        {renderLink("Home", "/dashboard", IconHome)}

        {renderLink("Opportunities", "/opportunities", IconBriefcase)}

        <motion.button
          type="button"
          aria-label="Create opportunity"
          title="Create opportunity"
          onClick={onCreateOpportunity}
          whileTap={{ scale: 0.9 }}
          className="mx-1 flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-brand text-background shadow-[0_4px_14px_rgb(182_255_46/20%)] transition-colors hover:bg-brand-hover"
        >
          <IconPlus size={27} stroke={2.3} />
        </motion.button>

        {renderLink("Reminders", "/reminders", IconBell)}

        <button
          type="button"
          aria-label="More navigation options"
          aria-expanded={isMoreOpen}
          onClick={() =>
            setOpenMoreRoute(isMoreOpen ? null : routeKey)
          }
          className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl py-1 transition-colors duration-150 ${
            isMoreActive || isMoreOpen
              ? "text-brand"
              : "text-muted-text hover:text-primary-text"
          }`}
        >
          <motion.span
            animate={{ rotate: isMoreOpen ? 90 : 0 }}
            transition={{ duration: 0.18 }}
          >
            <IconMenu2 size={21} stroke={1.8} />
          </motion.span>

          <span className="text-[10px] font-semibold leading-none">
            More
          </span>
        </button>
      </nav>
    </div>
  );
};

export default MobileNavigation;

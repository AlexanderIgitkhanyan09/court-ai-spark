import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  ScriptOnce,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { useI18n } from "../i18n";
import { bootScript, useLang, useRevealWhenLangReady } from "../lib/prefs";
import { Toaster } from "../components/ui/sonner";

function NotFoundComponent() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="num text-[120px] leading-none text-ball-ink">404</p>
        <h1 className="mt-4 text-[44px]">{t.notFound.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t.notFound.body}</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-marker px-5 py-2 text-sm font-semibold text-board transition-colors hover:bg-ball hover:text-ember-foreground"
          >
            {t.notFound.home}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  const { t } = useI18n();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-[44px]">{t.error.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t.error.body}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-full bg-marker px-5 py-2 text-sm font-semibold text-board transition-colors hover:bg-ball hover:text-ember-foreground"
          >
            {t.error.retry}
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-full border-2 border-line-strong px-5 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-marker hover:text-board"
          >
            {t.error.home}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "CourtTime — book a basketball court in Armenia" },
      {
        name: "description",
        content:
          "Find an open basketball court in Armenia, book the hour, and see every shot you took.",
      },
      { name: "theme-color", content: "#18233f" },
      { property: "og:title", content: "CourtTime — book a basketball court in Armenia" },
      {
        property: "og:description",
        content:
          "Find an open basketball court in Armenia, book the hour, and see every shot you took.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@600..900&family=Schibsted+Grotesk:wght@400..700&family=Noto+Sans+Armenian:wdth,wght@62.5..100,400..900&family=Noto+Sans:wdth,wght@62.5..100,400..900&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      // the CourtTime ball (BallMark in logo.tsx); ?v=2 skips caches still holding Lovable's icon
      { rel: "icon", href: "/favicon.ico?v=2", sizes: "32x32" },
      { rel: "icon", href: "/favicon.svg?v=2", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=2" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent as never,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* sets the night board and the saved language before first paint */}
        <ScriptOnce>{bootScript}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        {children}
        <Toaster position="bottom-center" />
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const [lang] = useLang();
  useRevealWhenLangReady(lang);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}

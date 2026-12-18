import type { ScopedThreadRef } from "@t3tools/contracts";
import { desktopThreadDeepLink } from "@t3tools/shared/promptLinks";
import * as Schema from "effect/Schema";
import { T, useGT } from "gt-react";

import { useLocalStorage } from "../hooks/useLocalStorage";
import { Button } from "./ui/button";

export function DesktopThreadHandoff({ threadRef }: { threadRef: ScopedThreadRef }) {
  const gt = useGT();
  const [stayInBrowser, setStayInBrowser] = useLocalStorage(
    "t3code:stay-in-browser-for-threads",
    false,
    Schema.Boolean,
  );
  if (
    stayInBrowser ||
    window.desktopBridge ||
    /android|iphone|ipad|ipod/i.test(navigator.userAgent)
  ) {
    return null;
  }

  const href = desktopThreadDeepLink(threadRef.environmentId, threadRef.threadId);
  if (!href) return null;
  return (
    <div className="hidden shrink-0 items-center justify-end gap-2 border-b px-3 py-1 md:flex">
      <Button size="sm" variant="outline" render={<a href={href} />}>
        {gt`Open in ${{ app: "T3 Code (Beta)" }}`}
      </Button>
      <Button size="sm" variant="ghost" onClick={() => setStayInBrowser(true)}>
        <T>Don&apos;t show this again</T>
      </Button>
    </div>
  );
}

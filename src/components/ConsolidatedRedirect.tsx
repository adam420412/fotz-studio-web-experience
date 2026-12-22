import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import routes from "virtual:consolidated-routes";
import { consolidatedTarget } from "@/lib/consolidated-routes.mjs";

/** Catches navigation from code to a page that moved to fotz.pl. Clicks on links
    are handled earlier, in main.tsx, so the old page does not appear at all. */
export function ConsolidatedRedirect() {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    const target = consolidatedTarget(routes, { pathname, search, hash });
    // Replace the entry, so the Back button returns to the previous page.
    if (target) window.location.replace(target);
  }, [pathname, search, hash]);

  return null;
}

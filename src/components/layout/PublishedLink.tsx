import { forwardRef } from "react";
import { Link as RouterLink, type LinkProps } from "react-router-dom";
import { links } from "virtual:consolidated-routes";
import { publishedHref } from "@/lib/published-links.mjs";

// React Router already treats external absolute destinations as normal links.
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(({ to, ...props }, ref) => (
  <RouterLink ref={ref} {...props} to={publishedHref(links, to)} />
));
Link.displayName = "PublishedLink";

/// <reference types="vite/client" />

declare module "virtual:consolidated-routes" {
  const routes: Record<string, string>;
  export const links: Record<string, string>;
  export default routes;
}

import { siteConfig } from "./playwright.shared";

export default siteConfig("node ./node_modules/next/dist/bin/next dev --port 3200", 3200);

import { siteConfig } from "./playwright.shared";

export default siteConfig("node ./node_modules/next/dist/bin/next start --port 3300", 3300);

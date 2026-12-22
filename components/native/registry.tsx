import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import { HomePage } from "./HomePage";
import { AboutPage } from "./AboutPage";
import { ChooseSitePage } from "./ChooseSitePage";
import { ContactPage } from "./ContactPage";
import { DiscordPage } from "./DiscordPage";
import { ItemsPage } from "./ItemsPage";
import { PrivacyPage } from "./PrivacyPage";
import { RedeemPage } from "./RedeemPage";
import { TermsPage } from "./TermsPage";
import { UpdatesPage } from "./UpdatesPage";
import { WhyPage } from "./WhyPage";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/about/": AboutPage,
  "/contact/": ContactPage,
  "/a-bizarre-run-codes-site/": ChooseSitePage,
  "/discord/": DiscordPage,
  "/items/": ItemsPage,
  "/privacy/": PrivacyPage,
  "/redeem/": RedeemPage,
  "/terms/": TermsPage,
  "/updates/": UpdatesPage,
  "/why-codes-not-working/": WhyPage,
};


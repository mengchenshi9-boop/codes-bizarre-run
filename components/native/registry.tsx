import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage";
import ContactPage from "./ContactPage";
import PrivacyPage from "./PrivacyPage";
import TermsPage from "./TermsPage";
import RedeemPage from "./RedeemPage";
import WhyCodesPage from "./WhyCodesPage";
import ItemsPage from "./ItemsPage";
import UpdatesPage from "./UpdatesPage";
import DiscordPage from "./DiscordPage";
import AboutPage from "./AboutPage";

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
  "/contact/": ContactPage,
  "/privacy/": PrivacyPage,
  "/terms/": TermsPage,
  "/redeem/": RedeemPage,
  "/why-codes-not-working/": WhyCodesPage,
  "/items/": ItemsPage,
  "/updates/": UpdatesPage,
  "/discord/": DiscordPage,
  "/about/": AboutPage,
};


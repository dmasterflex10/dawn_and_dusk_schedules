/**
 * Centralized naming constants for the Dawn & Dusk Schedules frontend.
 * Updated automatically by scripts/rename-integration.mjs.
 */
export const DEFAULT_DOMAIN = "dawn_and_dusk_schedules";
export const PANEL_TAG = "dawn-and-dusk-schedules-panel";
export const SIDEBAR_TITLE = "Schedules";
export const INTEGRATION_NAME = "Dawn & Dusk Schedules";

export function getIntegrationDomain(panelConfig?: Record<string, unknown>): string {
  const configured = panelConfig?.domain;
  return typeof configured === "string" && configured.length > 0
    ? configured
    : DEFAULT_DOMAIN;
}

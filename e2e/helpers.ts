import type { Page } from "@playwright/test";

// Text in a closed fold is not drawn; open every fold before reading what it says or where it sits.
export const openFolds = (page: Page) =>
  page.locator("details").evaluateAll((ds) => ds.forEach((d) => ((d as HTMLDetailsElement).open = true)));

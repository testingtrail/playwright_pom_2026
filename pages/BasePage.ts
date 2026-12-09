import type { Locator, Page } from '@playwright/test';

/**
 * Base class for every page object.
 * Holds what all pages share (navigation and common elements).
 * It is abstract: you never create a BasePage directly, only its subclasses.
 */
export abstract class BasePage {
  /** Relative path of the page, resolved against `baseURL` in playwright.config.ts */
  protected abstract readonly path: string;

  /** Page heading shown by SauceDemo (e.g. "Products", "Your Cart") */
  readonly title: Locator;
  /** Error banner shown by forms (login, checkout) */
  readonly errorMessage: Locator;

  // `protected readonly page` is a TS "parameter property": it declares and assigns this.page
  constructor(protected readonly page: Page) {
    // Locators are lazy: nothing is searched until an action or assertion uses them
    this.title = page.getByTestId('title');
    this.errorMessage = page.getByTestId('error');
  }

  async goto(): Promise<void> {
    // SauceDemo is a single-page app on GitHub Pages: deep links such as /inventory.html
    // answer HTTP 404 and then redirect into the app. page.goto() does not fail on a
    // 404 status, so nothing special is needed; the tests assert on the page content.
    await this.page.goto(this.path);
  }
}

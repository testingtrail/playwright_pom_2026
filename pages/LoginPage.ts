import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  protected readonly path = '/';

  readonly loginButton = this.page.getByTestId('login-button');

  async login(username: string, password: string): Promise<void> {
    // fill() clears the field first and accepts '' (needed for the "empty field" cases)
    await this.page.getByTestId('username').fill(username);
    await this.page.getByTestId('password').fill(password);
    await this.loginButton.click();
  }
}

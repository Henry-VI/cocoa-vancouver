/**
 * Site-wide settings shared across every page.
 *
 * Change a value here once and it updates everywhere the value is used, so you
 * don't have to hunt through each page. Event pages built from the template read
 * their sign-up link from here.
 */
export const site = {
  /**
   * The sign-up link every Cocoa event page points at. One place to change it
   * for all pages at once. Whether the buttons are live or greyed out is a
   * separate switch — see `signupsOpen` in ./flags.ts.
   */
  signupUrl: "https://forms.hackclub.com/sign-up-for-cocoa",
};

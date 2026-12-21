/** Switches for parts of the site that aren't ready to launch */
export const flags = {
  /**
   * Are sign-ups open? When `false`, every sign-up button is greyed out and
   * opens a "signups opening soon" popup instead of the form. Flip to `true`
   * once the sign-up link (see `signupUrl` in ./site.ts) goes live.
   */
  signupsOpen: true,
};

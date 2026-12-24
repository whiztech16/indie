export const CONTACT_EMAIL = "hello@indiemusicagent.app";
export const LOGIN_HREF = "/login";
export const GET_STARTED_HREF = "/signup";
export const LOGO_SRC = "/indie%20logo.png";
export const AUTH_BG_SRC = "/assets/images/auth-bg.jpg";

// Where every successful sign-in goes. The route guard then sends users who
// have not finished onboarding to /onboarding. Point this at the real
// dashboard route when it exists.
export const AFTER_AUTH_PATH = "/app";

// New email/password accounts always start onboarding.
export const AFTER_SIGNUP_PATH = "/onboarding";
export const ONBOARDING_PATH = "/onboarding";
export const APP_HOME_PATH = "/app";
// Shared class strings, so layout width and button styles stay consistent.

export const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";

const buttonBase =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-medium transition-colors duration-150";

export const buttonPrimary = `${buttonBase} bg-accent text-on-accent hover:bg-fg hover:text-bg`;

export const buttonSecondary = `${buttonBase} border border-line-strong text-fg hover:border-fg`;

export const textLink =
  "font-medium text-accent underline decoration-1 underline-offset-4 hover:decoration-2";

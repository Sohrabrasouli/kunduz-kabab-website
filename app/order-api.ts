const GITHUB_PAGES_HOST = "sohrabrasouli.github.io";
const ORDER_BACKEND = "https://kunduz-kabab-concord.sohrb.chatgpt.site";

export function orderApiUrl(path: string) {
  if (
    typeof window !== "undefined" &&
    window.location.hostname.toLocaleLowerCase() === GITHUB_PAGES_HOST
  ) {
    return `${ORDER_BACKEND}${path}`;
  }

  return path;
}

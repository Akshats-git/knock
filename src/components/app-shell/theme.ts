export function setTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  localStorage.setItem("knock:theme", dark ? "dark" : "light");
  window.dispatchEvent(new Event("knock:theme"));
}
export const isDark = () => document.documentElement.classList.contains("dark");

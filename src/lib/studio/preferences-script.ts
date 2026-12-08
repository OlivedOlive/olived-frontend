export const SETTINGS_KEY = "olived-studio-settings";
export const THEME_KEY = "theme";

/**
 * Runs in <head> before the first paint, so a dark page never flashes light. Same logic as
 * applyPreferences, kept small and free of imports.
 */
export const PREFERENCES_SCRIPT = `(function(){var d=document.documentElement,t,s={};try{t=localStorage.getItem("${THEME_KEY}");s=JSON.parse(localStorage.getItem("${SETTINGS_KEY}")||"{}")||{}}catch(e){}if(t!=="dark"&&t!=="light")t=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.setAttribute("data-theme",t);if(s.largeText)d.setAttribute("data-large-text","");if(s.reduceMotion)d.setAttribute("data-reduce-motion","")})()`;

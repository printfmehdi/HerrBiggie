export const API_BASE_URL: string = (() => {
  const url = import.meta.env.VITE_API_BASE_URL;
  if (!url) {
    console.error('VITE_API_BASE_URL is not defined');
    return '';
  }
  return url;
})();

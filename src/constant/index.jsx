export const baseURL =
  import.meta.env.VITE_APP_ENV == "development"
    ? "http://localhost:4000"
    : import.meta.env.VITE_APP_ENV == "stagging"
    ? "https://fbwkw45j-4000.inc1.devtunnels.ms"
    : "https://api.portal.praetorian-pk.com";
export const socketBaseURL =
  import.meta.env.VITE_APP_ENV == "development"
    ? "http://localhost:4000"
    : import.meta.env.VITE_APP_ENV == "stagging"
    ? "https://fbwkw45j-4000.inc1.devtunnels.ms"
    : "https://api.portal.praetorian-pk.com";

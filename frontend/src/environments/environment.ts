// Configuration d'environnement pour le développement.
// Le proxy Angular (proxy.conf.json) redirige /api vers http://localhost:8000
// afin d'éviter les erreurs CORS sans modifier le backend.
export const environment = {
  production: false,
  apiBaseUrl: '',
};

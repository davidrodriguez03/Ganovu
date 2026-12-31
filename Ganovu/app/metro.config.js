const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

if (!config.resolver.assetExts.includes('wasm')) {
  config.resolver.assetExts.push('wasm');
}

const enhanceMiddleware = config.server.enhanceMiddleware;
const loopbackAddresses = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

config.server.enhanceMiddleware = (middleware, server) => {
  const nextMiddleware = enhanceMiddleware?.(middleware, server) ?? middleware;
  return (request, response, next) => {
    const path = request.url?.split('?')[0].replace(/\/+$/, '');
    if (request.method === 'POST' && path === '/asistente' &&
        !loopbackAddresses.has(request.socket.remoteAddress)) {
      response.writeHead(403, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ error: 'El asistente está disponible en la vista local.' }));
      return;
    }
    return nextMiddleware(request, response, next);
  };
};

module.exports = config;

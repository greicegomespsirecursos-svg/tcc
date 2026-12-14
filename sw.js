// 1. Atualizado para v2 para forçar o navegador a limpar o cache quebrado antigo
const CACHE_NAME = 'coleta-emocional-v2';

const ARQUIVOS_PARA_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon-512.png',
  './2024jogo.html',
  './2025jogo.html',
  './2026jogo.html'
];

// Instalação: Salva os arquivos necessários no cache
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(ARQUIVOS_PARA_CACHE);
      })
      .then(() => self.skipWaiting()) // Força o novo service worker a assumir o controle imediatamente
  );
});

// Ativação: Deleta caches antigos automaticamente (Corrige o bug pós-formatação/atualização)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('Removendo cache antigo:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim()) // Registra o controle nas páginas abertas instantaneamente
  );
});

// Busca (Fetch): Tenta carregar do cache; se não achar ou falhar, busca na rede externa
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Retorna o cache se encontrar, senão faz a requisição na rede
        return response || fetch(event.request).catch(() => {
          // Fallback caso a rede falhe e o arquivo não esteja no cache
          console.error('Falha ao buscar recurso:', event.request.url);
        });
      })
  );
});

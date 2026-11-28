/* 여행 플래너 서비스 워커 — 앱 껍데기는 오프라인에서도 열린다 */
var CACHE = 'travel-planner-v1';
var SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
];

self.addEventListener('install', function(event){
  event.waitUntil(
    caches.open(CACHE).then(function(cache){
      return Promise.all(SHELL.map(function(url){
        return cache.add(new Request(url, {cache: 'reload'})).catch(function(){});
      }));
    }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE; })
        .map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(event){
  var req = event.request;
  if(req.method !== 'GET') return;

  var url;
  try{ url = new URL(req.url); }catch(e){ return; }

  // 지도 타일처럼 용량이 큰 외부 요청은 캐시 우선 + 백그라운드 갱신
  if(url.origin !== self.location.origin){
    event.respondWith(
      caches.match(req).then(function(hit){
        var network = fetch(req).then(function(res){
          if(res && (res.ok || res.type === 'opaque')){
            var copy = res.clone();
            caches.open(CACHE).then(function(c){ c.put(req, copy); }).catch(function(){});
          }
          return res;
        }).catch(function(){ return hit; });
        return hit || network;
      })
    );
    return;
  }

  // 화면(문서) 요청은 네트워크 우선 → 고친 파일이 바로 반영된다
  if(req.mode === 'navigate'){
    event.respondWith(
      fetch(req).then(function(res){
        if(res && res.ok){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put('./index.html', copy); }).catch(function(){});
        }
        return res;
      }).catch(function(){ return caches.match('./index.html'); })
    );
    return;
  }

  // 나머지 앱 파일은 캐시 우선, 없으면 네트워크
  event.respondWith(
    caches.match(req, {ignoreSearch: true}).then(function(hit){
      if(hit) return hit;
      return fetch(req).then(function(res){
        if(res && res.ok){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(req, copy); }).catch(function(){});
        }
        return res;
      }).catch(function(){
        if(req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', {status: 504, statusText: 'offline'});
      });
    })
  );
});

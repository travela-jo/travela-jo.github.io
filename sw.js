/* 꿀주먹트립 서비스 워커 — 앱 껍데기는 오프라인에서도 열린다 */
var CACHE = 'travel-planner-v10';
var TILES = 'travel-planner-tiles-v2';
var SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  'https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.css',
  'https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.js'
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
      return Promise.all(keys.filter(function(k){ return k !== CACHE && k !== TILES; })
        .map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

// 지도 타일 캐시가 무한정 커지지 않게 오래된 항목부터 조금씩 비운다
function trimCache(name, max){
  return caches.open(name).then(function(c){
    return c.keys().then(function(reqs){
      if(reqs.length <= max) return;
      return Promise.all(reqs.slice(0, reqs.length - max).map(function(r){ return c.delete(r); }));
    });
  }).catch(function(){});
}

self.addEventListener('fetch', function(event){
  var req = event.request;
  if(req.method !== 'GET') return;

  var url;
  try{ url = new URL(req.url); }catch(e){ return; }

  // 만두 비서실(/office/)은 이 서비스 워커가 절대 가로채지 않는다 → 항상 네트워크의 최신 HTML
  if(url.origin === self.location.origin && url.pathname.indexOf('/office') === 0){
    return;
  }

  // 장소 검색용 지오코딩 API는 캐시하지 않고 항상 네트워크로 바로 보낸다(막힌 결과가 남지 않게)
  if(url.hostname === 'nominatim.openstreetmap.org' || url.hostname === 'photon.komoot.io'){
    return;
  }

  // 지도 벡터 타일·스타일·폰트: 별도 타일 캐시에 캐시 우선 + 백그라운드 갱신
  if(/(^|\.)openfreemap\.org$/.test(url.hostname)){
    event.respondWith(
      caches.open(TILES).then(function(cache){
        return cache.match(req).then(function(hit){
          var network = fetch(req).then(function(res){
            if(res && (res.ok || res.type === 'opaque')){
              var copy = res.clone();
              cache.put(req, copy).then(function(){ return trimCache(TILES, 700); }).catch(function(){});
            }
            return res;
          }).catch(function(){ return hit; });
          return hit || network;
        });
      })
    );
    return;
  }

  // 그 밖의 외부 요청(Leaflet 아닌 라이브러리 CDN 등)은 앱 캐시 우선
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

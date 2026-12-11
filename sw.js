var EXEC="https://script.google.com/macros/s/AKfycbzUfTGLGVPCQ7FGiH5phibmKJKZ0IPbYGzfcBdw1KdoxtiBjRgh-MQN_mSy5p2XCaUO/exec";
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){});
// Sunucudan "yeni bildirim var" sinyali gelince içeriği alıp gösterir (uygulama kapalıyken de)
self.addEventListener('push',function(e){
  e.waitUntil(self.registration.pushManager.getSubscription().then(function(sub){
    if(!sub)return [];
    return fetch(EXEC,{method:"POST",credentials:"omit",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({islem:"mApi",fn:"pushSon",args:[sub.endpoint]})})
      .then(function(r){return r.json()}).then(function(j){return (j&&j.sonuc)||[]}).catch(function(){return []});
  }).then(function(l){
    if(!l.length)l=[{baslik:"QUBBY SPORTS",metin:"Siparişinizde yeni bir gelişme var.",no:""}];
    return self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(cs){
      cs.forEach(function(c){c.postMessage({qubby:"zil"})});
      return Promise.all(l.map(function(m){return self.registration.showNotification(m.baslik||"QUBBY SPORTS",{body:m.metin||"",icon:"icon-192.png",badge:"icon-192.png",tag:"qubby-"+(m.no||"genel"),renotify:true,requireInteraction:true,vibrate:[300,120,300],data:{no:m.no||""}})}));
    });
  }));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var no=(e.notification.data||{}).no,url=self.registration.scope+(no?"?siparis="+encodeURIComponent(no):"");
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(cs){
    for(var i=0;i<cs.length;i++){if(cs[i].url.indexOf(self.registration.scope)===0&&cs[i].url.indexOf("/hesap/")<0){cs[i].postMessage({qubby:"zil-ac",no:no});return cs[i].focus()}}
    return self.clients.openWindow(url);
  }));
});

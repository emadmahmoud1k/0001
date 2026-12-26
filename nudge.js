(function(){
  /* الستة الأساسيين: بيفضلوا هنا كنسخة احتياطية لو السيرفر مش راضي يرد */
  var FALLBACK = [
    'المحاضرة مش هتذاكر نفسها. للأسف.',
    '٥ دقايق راحة؟ آخر مرة قلت كدا وقعدت ساعة.',
    'فاتح الموقع يعني ناوي تذاكر... ولا بس بتتمنى؟',
    'لو دماغك قفلت، خد بريك ١٠ دقايق وارجع. مش ساعة.',
    'الامتحان مش هيأجل عشانك.',
    'اللي ذاكر النهاردة هيرتاح بكرة. اللي لأ... ربنا يعينه.'
  ];
  var DOC = 'https://firestore.googleapis.com/v1/projects/emadmahmoud-s/databases/(default)/documents/catalog/nudge';
  var CAP = 30, HOUR = 60 * 60 * 1000, VISIBLE_MS = 12000;
  var LINES = FALLBACK.slice();
  var queue = [], last = -1, box = null, hideT = null, loopT = null;

  function loadLines(){
    try {
      fetch(DOC + '?cb=' + Date.now(), {cache:'no-store'}).then(function(r){ return r.json(); }).then(function(d){
        var vals = (d && d.fields && d.fields.lines && d.fields.lines.arrayValue && d.fields.lines.arrayValue.values) || [];
        var arr = vals.map(function(v){
          var f = (v && v.mapValue && v.mapValue.fields) || {};
          return {
            text: (f.text && f.text.stringValue) || '',
            at: parseInt((f.at && f.at.integerValue) || '0', 10) || 0
          };
        }).filter(function(x){ return x.text; });
        if(!arr.length) return;
        arr.sort(function(a, b){ return a.at - b.at; });
        if(arr.length > CAP) arr = arr.slice(arr.length - CAP);
        LINES = arr.map(function(x){ return x.text; });
        queue = [];
      }).catch(function(){});
    } catch (e) {}
  }

  function nextLine(){
    if(!queue.length){
      queue = LINES.map(function(_, i){ return i; });
      for(var i = queue.length - 1; i > 0; i--){
        var j = Math.floor(Math.random() * (i + 1)), t = queue[i];
        queue[i] = queue[j]; queue[j] = t;
      }
      if(queue.length > 1 && queue[0] === last){ queue[0] = queue[1]; queue[1] = last; }
    }
    last = queue.shift();
    return LINES[last];
  }

  function boxEl(){
    if(box && box.parentNode) return box;
    box = document.createElement('div');
    box.id = 'shNudge';
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    box.dir = 'rtl';
    box.style.cssText = [
      'position:fixed', 'left:50%', 'bottom:84px', 'transform:translate(-50%,14px)',
      'max-width:min(92vw,420px)', 'box-sizing:border-box',
      'background:#1F1B16', 'color:#FDF6E3',
      'border:1px solid rgba(212,167,44,.7)', 'border-radius:18px',
      'padding:12px 18px', 'font-weight:700', 'font-size:15px', 'line-height:1.65',
      'text-align:right', 'font-family:inherit',
      'box-shadow:0 10px 30px rgba(0,0,0,.35)',
      'z-index:195', 'opacity:0', 'pointer-events:none',
      'transition:opacity .35s ease,transform .35s ease'
    ].join(';');
    document.body.appendChild(box);
    return box;
  }

  function showNudge(){
    if(document.hidden) return false;
    var el = boxEl();
    el.textContent = nextLine();
    void el.offsetWidth;
    el.style.opacity = '1';
    el.style.transform = 'translate(-50%,0)';
    clearTimeout(hideT);
    hideT = setTimeout(function(){
      el.style.opacity = '0';
      el.style.transform = 'translate(-50%,14px)';
    }, VISIBLE_MS);
    return true;
  }
  window.showNudge = showNudge;

  function loop(){
    clearTimeout(loopT);
    loopT = setTimeout(function(){ showNudge(); loop(); }, HOUR);
  }
  function start(){ loadLines(); if(!loopT) loop(); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/* محاضرة 1 - Communication: تفتح صفحة المساعد الذكي بدل العارض القديم */
(function(){
  var HOOKED = false;
  function hook(){
    try{
      var orig = window.openLectureFile;
      if (typeof orig === 'function' && !HOOKED){
        window.openLectureFile = function(lectureId, fid){
          if (lectureId === 'lmxaoz0jn1'){ location.href = 'ai-tutor/comm-01.html'; return; }
          return orig.apply(this, arguments);
        };
        HOOKED = true;
        return true;
      }
    }catch(e){}
    return false;
  }
  if (!hook()){
    var n = 0;
    var t = setInterval(function(){ if (hook() || ++n > 40) clearInterval(t); }, 250);
  }
})();

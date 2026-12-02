/* CRIPTA — chat con el asistente (bot local de Juan). Solo aparece si ajustes.botUrl está cargado y el bot responde. */
(function(){
  var CSS = '\
.cb-btn{position:fixed;right:20px;bottom:92px;z-index:50;height:52px;padding:0 18px 0 14px;border-radius:26px;border:0;background:var(--y);color:var(--ink);font-family:var(--body);font-weight:800;font-size:14px;display:flex;align-items:center;gap:8px;cursor:pointer;box-shadow:0 12px 30px -8px rgba(255,196,0,.55);transition:transform .3s var(--ease)}\
.cb-btn:hover{transform:translateY(-2px)}\
.cb-btn svg{width:22px;height:22px}\
.cb-dot{width:8px;height:8px;border-radius:50%;background:#1a8f4a;box-shadow:0 0 0 3px rgba(26,143,74,.25)}\
.cb-box{position:fixed;right:20px;bottom:92px;z-index:62;width:min(380px,calc(100vw - 32px));height:min(560px,calc(100vh - 120px));background:var(--card);border:1px solid var(--line);border-radius:20px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 60px -20px rgba(0,0,0,.8);transform:translateY(16px) scale(.98);opacity:0;pointer-events:none;transition:all .3s var(--ease)}\
.cb-box.open{transform:none;opacity:1;pointer-events:auto}\
.cb-head{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line);background:var(--card2)}\
.cb-head b{font-family:var(--display);font-size:14px;letter-spacing:-.01em}\
.cb-head small{display:block;color:var(--muted);font-size:12px}\
.cb-x{margin-left:auto;background:none;border:0;color:var(--muted);font-size:22px;cursor:pointer;line-height:1;padding:4px 8px}\
.cb-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}\
.cb-m{max-width:85%;padding:10px 13px;border-radius:16px;font-size:14.5px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word}\
.cb-m.bot{background:var(--card2);border:1px solid var(--line);border-bottom-left-radius:4px;align-self:flex-start}\
.cb-m.yo{background:var(--y);color:var(--ink);border-bottom-right-radius:4px;align-self:flex-end;font-weight:600}\
.cb-wa{align-self:flex-start;display:inline-flex;align-items:center;gap:8px;background:#25d366;color:#fff;text-decoration:none;font-weight:800;font-size:14px;padding:10px 14px;border-radius:12px}\
.cb-typing{align-self:flex-start;color:var(--muted);font-size:13px;font-family:var(--mono)}\
.cb-sug{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 10px}\
.cb-sug button{background:var(--y-soft);border:1px solid rgba(255,196,0,.3);color:var(--y2);border-radius:20px;padding:6px 11px;font-size:13px;cursor:pointer}\
.cb-form{display:flex;gap:8px;padding:12px;border-top:1px solid var(--line)}\
.cb-form input{flex:1;min-width:0;background:var(--bg2);border:1px solid var(--line);border-radius:12px;padding:11px 13px;color:var(--text);font:inherit;font-size:15px}\
.cb-form input:focus{outline:none;border-color:var(--y)}\
.cb-form button{background:var(--y);color:var(--ink);border:0;border-radius:12px;padding:0 15px;font-weight:800;cursor:pointer}\
.cb-form button:disabled{opacity:.5}\
@media (max-width:700px){.cb-btn{right:14px;bottom:80px;height:48px}.cb-box{right:16px;bottom:16px;height:calc(100vh - 32px);height:calc(100dvh - 32px)}}';

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
  var WA = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.1.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>';

  function el(tag, cls, html){ var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function iniciar(url){
    url = url.replace(/\/+$/, '');
    var ctrl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function(){ if (ctrl) ctrl.abort(); }, 4000);
    fetch(url + '/health', ctrl ? { signal: ctrl.signal } : {}).then(function(r){ return r.json(); }).then(function(h){
      clearTimeout(t);
      if (h && h.ok) montar(url);
    }).catch(function(){});
  }

  function montar(url){
    var st = el('style'); st.textContent = CSS; document.head.appendChild(st);
    var btn = el('button', 'cb-btn', ICON + '<span>Preguntale a CRIPTA</span><span class="cb-dot"></span>');
    btn.setAttribute('aria-label', 'Abrir chat con el asistente de CRIPTA');
    var box = el('div', 'cb-box');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Asistente de CRIPTA');
    box.innerHTML = '<div class="cb-head"><img src="img/logo.svg" alt="" width="30" height="30"><div><b>Asistente CRIPTA</b><small>Te responde al toque · Juan sigue por WhatsApp</small></div><button class="cb-x" aria-label="Cerrar">×</button></div><div class="cb-log" aria-live="polite"></div><div class="cb-sug"></div><form class="cb-form"><input placeholder="Escribí tu consulta…" maxlength="800" aria-label="Tu mensaje"><button type="submit">Enviar</button></form>';
    document.body.appendChild(btn); document.body.appendChild(box);

    var log = box.querySelector('.cb-log'), form = box.querySelector('form'), input = form.querySelector('input'), send = form.querySelector('button'), sug = box.querySelector('.cb-sug');
    var mensajes = [], sesion;
    try { sesion = sessionStorage.getItem('cb-s'); } catch(e){}
    if (!sesion) { sesion = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); try { sessionStorage.setItem('cb-s', sesion); } catch(e){} }

    function burbuja(txt, quien){ var b = el('div', 'cb-m ' + quien); b.textContent = txt; log.appendChild(b); log.scrollTop = log.scrollHeight; return b; }

    burbuja('¡Hola! Soy el asistente de CRIPTA 👋 Te ayudo a elegir placa, ver precios del stock o cotizar tu placa en parte de pago. ¿Qué andás buscando?', 'bot');
    ['¿Qué placas tienen?', 'Tengo $500.000, ¿qué me recomendás?', 'Quiero vender mi placa'].forEach(function(s){
      var b = el('button', null); b.type = 'button'; b.textContent = s;
      b.onclick = function(){ input.value = s; form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', {cancelable:true})); };
      sug.appendChild(b);
    });

    function abrir(){ box.classList.add('open'); btn.hidden = true; setTimeout(function(){ input.focus(); }, 200); }
    function cerrar(){ box.classList.remove('open'); btn.hidden = false; }
    btn.onclick = abrir;
    box.querySelector('.cb-x').onclick = cerrar;
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && box.classList.contains('open')) cerrar(); });

    form.addEventListener('submit', function(e){
      e.preventDefault();
      var txt = input.value.trim();
      if (!txt || send.disabled) return;
      sug.hidden = true;
      input.value = '';
      burbuja(txt, 'yo');
      mensajes.push({ role: 'user', content: txt });
      send.disabled = true;
      var esc = el('div', 'cb-typing', 'escribiendo…'); log.appendChild(esc); log.scrollTop = log.scrollHeight;
      var cuerpo = JSON.stringify({ session: sesion, messages: mensajes });
      function pedir(intento){
        return fetch(url + '/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: cuerpo })
          .then(function(r){ if (!r.ok && r.status !== 429) throw new Error(r.status); return r.json(); })
          .catch(function(err){
            if (intento >= 3) throw err;
            return new Promise(function(ok){ setTimeout(ok, 2500 * intento); }).then(function(){ return pedir(intento + 1); });
          });
      }
      pedir(1)
        .then(function(d){
          esc.remove();
          var rep = d.reply || 'No te entendí, ¿me lo repetís?';
          burbuja(rep, 'bot');
          mensajes.push({ role: 'assistant', content: rep });
          if (d.whatsapp) {
            var a = el('a', 'cb-wa', WA + 'Seguir con Juan por WhatsApp');
            a.href = d.whatsapp; a.target = '_blank'; a.rel = 'noopener';
            log.appendChild(a); log.scrollTop = log.scrollHeight;
          }
        })
        .catch(function(){
          esc.remove();
          mensajes.pop();
          burbuja('Ahora no puedo responder. Escribile directo a Juan por WhatsApp desde el botón verde 🙏', 'bot');
        })
        .then(function(){ send.disabled = false; input.focus(); });
    });
  }

  fetch('content.json?t=' + Date.now()).then(function(r){ return r.json(); }).then(function(d){
    var u = d && d.ajustes && d.ajustes.botUrl;
    if (u) iniciar(u);
  }).catch(function(){});
})();

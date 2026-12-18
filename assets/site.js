(function(){
  // CONFIG: contact form backend. Submissions are delivered by FormSubmit to FORM_TARGET.
  // To switch delivery to info@techlorz.com later, change FORM_TARGET (after activating that address with FormSubmit).
  var FORM_TARGET = 'https://formsubmit.co/ajax/thezeelounge@gmail.com';

  var menuBtn = document.querySelector('.menu-btn');
  var links = document.querySelector('.nav-links');
  if (menuBtn && links) {
    menuBtn.addEventListener('click', function(){
      var open = links.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  var modal = document.getElementById('contact-modal');
  var lastFocus = null;
  function openModal(e){
    if (e) e.preventDefault();
    if (!modal) return;
    lastFocus = document.activeElement;
    if (links) links.classList.remove('open');
    var svc = e && e.currentTarget && e.currentTarget.getAttribute('data-service');
    if (svc) { var sel = modal.querySelector('[name=service]'); if (sel) sel.value = svc; }
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open','');
    var first = modal.querySelector('input[name=name]'); if (first) setTimeout(function(){ first.focus(); }, 30);
  }
  function closeModal(){
    if (!modal) return;
    if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll('[data-open-contact]').forEach(function(el){ el.addEventListener('click', openModal); });
  if (modal) {
    modal.querySelectorAll('[data-close-modal]').forEach(function(el){ el.addEventListener('click', closeModal); });
    modal.addEventListener('click', function(e){ if (e.target === modal) closeModal(); });
    if (location.hash === '#contact-form') openModal();
  }

  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var status = form.querySelector('.form-status');
      var btn = form.querySelector('button[type=submit]');
      if (!form.reportValidity()) return;
      var data = {};
      new FormData(form).forEach(function(v,k){ data[k] = v; });
      if (data._honey) return; // bot trap
      data._subject = 'New website enquiry from ' + (data.name || 'techlorz.com');
      data._template = 'table';
      data._captcha = 'false';
      status.className = 'form-status';
      btn.disabled = true; var label = btn.textContent; btn.textContent = 'Sending…';
      fetch(FORM_TARGET, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return { ok: r.ok, j: j }; }); })
      .then(function(res){
        var success = res.ok && (res.j.success === true || res.j.success === 'true');
        if (success) {
          form.querySelector('.form-body').hidden = true;
          form.querySelector('.modal-success').hidden = false;
        } else {
          status.className = 'form-status err';
          status.textContent = (res.j && res.j.message && /activ/i.test(res.j.message))
            ? 'The form is being activated. Please email info@techlorz.com or call +92 333 4647950 for now.'
            : 'Sorry, the message could not be sent. Please email info@techlorz.com or call +92 333 4647950.';
        }
      }).catch(function(){
        status.className = 'form-status err';
        status.textContent = 'Sorry, the message could not be sent. Please email info@techlorz.com or call +92 333 4647950.';
      }).finally(function(){ btn.disabled = false; btn.textContent = label; });
    });
  }
})();

/* v3.2 Services mega menu */
(function(){
  var item = document.querySelector('.has-mega');
  if (!item) return;
  var toggle = item.querySelector('.mega-toggle');
  var link = item.querySelector('.services-link');
  var desktop = function(){ return window.innerWidth > 860; };
  var hoverOK = { get matches(){ return window.innerWidth > 860; } };
  var hoverTimer = null; var hoverOpenedAt = 0;
  function setOpen(open){
    item.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  toggle.addEventListener('click', function(e){ e.stopPropagation(); var wasOpen = item.classList.contains('open'); var hoverOpened = hoverOpenedAt && Date.now() - hoverOpenedAt < 600; setOpen(!(wasOpen && !hoverOpened)); hoverOpenedAt = 0; });
  item.addEventListener('mouseenter', function(){ if (hoverOK.matches) { clearTimeout(hoverTimer); if (!item.classList.contains('open')) hoverOpenedAt = Date.now(); setOpen(true); } });
  item.addEventListener('mouseleave', function(){ if (hoverOK.matches) { hoverTimer = setTimeout(function(){ if (!item.contains(document.activeElement)) setOpen(false); }, 180); } });
  document.addEventListener('click', function(e){ if (!item.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && item.classList.contains('open')) { setOpen(false); (toggle.offsetParent ? toggle : link).focus(); }
  });
  item.addEventListener('focusin', function(e){ if (desktop() && !item.contains(e.relatedTarget) && e.target.matches && e.target.matches(':focus-visible')) setOpen(true); });
  item.addEventListener('focusout', function(e){ if (!item.contains(e.relatedTarget)) setOpen(false); /* focusout */ });
  item.querySelectorAll('.mega a').forEach(function(a){ a.addEventListener('click', function(){ setOpen(false); var nl = document.querySelector('.nav-links'); var mb = document.querySelector('.menu-btn'); if (nl) nl.classList.remove('open'); if (mb) mb.setAttribute('aria-expanded','false'); }); });
})();

/* Collapsible sections, the appendix toggle, and a fallback if the PDF is missing. */
(() => {
  const $ = id => document.getElementById(id);
  const services = $('all-services'), profile = $('profile'), all = $('print-all'), note = $('pdf-missing');

  /* Open a collapsed section before anything scrolls to it (capture runs first) */
  document.addEventListener('click', e => {
    if (e.target.closest('[data-req], .stabs [role=tab]')) services.open = true;
    if (e.target.closest('a[href="#about"]')) profile.open = true;
  }, true);
  const route = () => { if (location.hash === '#about' || location.hash === '#clients') profile.open = true; };
  addEventListener('hashchange', route); route();

  let closed = [];
  addEventListener('beforeprint', () => { closed = [services, profile].filter(d => !d.open); closed.forEach(d => { d.open = true; }); });
  addEventListener('afterprint', () => closed.forEach(d => { d.open = false; }));

  /* Keeps Ctrl+P in step with the toggle, not only the button */
  const sync = () => document.documentElement.classList.toggle('print-all', all.checked);
  all.addEventListener('change', sync); addEventListener('pageshow', sync); sync();

  /* Only a definite "not found" switches the links to the fallback */
  const links = [...document.querySelectorAll('[data-pdf]')];
  if (!/^https?:$/.test(location.protocol)) return;
  fetch(links[0].href, { method: 'HEAD', cache: 'no-store' }).then(r => {
    if (r.status !== 404 && r.status !== 410) return;
    links.forEach(a => {
      a.removeAttribute('download'); a.removeAttribute('target');
      a.addEventListener('click', e => {
        e.preventDefault(); note.hidden = false;
        note.scrollIntoView({ block: 'center' }); note.focus({ preventScroll: true });
      });
    });
  }).catch(() => {});
})();

// Applies the saved theme before first paint (external file so a strict CSP can block inline scripts).
// Theme = mode (light | dark) × accent (12 gradients). Default: light + orange.
try {
  var d = document.documentElement;
  var m = localStorage.getItem('udu-mode');
  var a = localStorage.getItem('udu-accent');
  if (m === 'light' || m === 'dark') { d.dataset.mode = m; if (m === 'dark') d.classList.add('dark'); }
  if (a && /^(orange|violet|aurora|ocean|emerald|rose|crimson|indigo|sky|lime|gold|teal)$/.test(a)) d.dataset.accent = a;
} catch (e) {}

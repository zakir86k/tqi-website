/* TQI shared site translator
   Reads the shared dictionary window.TQI_HOME_I18N ({ kz:{...}, ru:{...} }) and swaps
   text nodes by their exact English content. Coexists with each page's own hero/setLang
   (attaches via addEventListener, snapshots pristine English at load). EN restores. */
(function () {
  if (window.__tqiSiteI18n) return;
  window.__tqiSiteI18n = true;

  const decodeEnt = s => s
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');
  const normKey = s => decodeEnt(s).replace(/\s+/g, ' ').trim();

  let snapshot = [];
  function takeSnapshot() {
    snapshot = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(p.tagName)) return NodeFilter.FILTER_REJECT;
        if (!n.textContent.trim()) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let node;
    while ((node = w.nextNode())) snapshot.push([node, node.textContent]);
  }

  function apply(code) {
    const D = window.TQI_HOME_I18N || { kz: {}, ru: {} };
    const dict = code === 'kz' ? D.kz : code === 'ru' ? D.ru : null;
    for (const pair of snapshot) {
      const node = pair[0], orig = pair[1];
      if (!node.isConnected) continue;
      let val = orig;
      if (dict) {
        const tr = dict[normKey(orig)];
        if (tr) {
          const lead = (orig.match(/^\s*/) || [''])[0];
          const trail = (orig.match(/\s*$/) || [''])[0];
          val = lead + tr + trail;
        }
      }
      if (node.textContent !== val) node.textContent = val;
    }
    document.documentElement.lang = (code === 'kz' ? 'kk' : code);
  }

  function init() {
    takeSnapshot();
    document.querySelectorAll('#lang button').forEach(b =>
      b.addEventListener('click', () => apply(b.dataset.lang)));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

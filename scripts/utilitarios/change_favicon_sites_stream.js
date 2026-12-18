// "use strict"

// const linkFavicon = document.querySelector('link[rel="shortcut icon"]');
// const api = typeof browser !== 'undefined' ? browser : chrome;
// const logoUrl = api.runtime.getURL('logo/logo.png');
// // const logoUrl = api.runtime.getURL('logo/sei_favicon.ico');

// if (linkFavicon) {
//   linkFavicon.href = logoUrl;
// }

// setTimeout(() => {
//   document.title = "SEI! Processos";
// }, 5000);



(() => {
  'use strict';

  const ICON_PATHS = ['logo/logo.png', 'logo/sei_favicon.ico'];
  const TARGET_TITLES = ['SEI! Processos', 'SESAU Wordpress', 'SEI! Sala', 'SESAU Transparencia'];
  const title_oringinal = document.title;

  const selectedIconPath = ICON_PATHS.length
    ? ICON_PATHS[Math.floor(Math.random() * ICON_PATHS.length)]
    : 'logo/logo.png';

  const selectedTitle = TARGET_TITLES.length
    ? TARGET_TITLES[Math.floor(Math.random() * TARGET_TITLES.length)] + ' - ' + title_oringinal
    : 'SEI! Processos';

  const api = typeof browser !== 'undefined' ? browser : chrome;
  const rawIconUrl = api?.runtime?.getURL ? api.runtime.getURL(selectedIconPath) : '';

  let activeIconHref = rawIconUrl;
  let applying = false;
  let objectUrl = '';

  async function prepareIconHref() {
    if (!rawIconUrl) return '';

    try {
      const response = await fetch(rawIconUrl);
      if (!response.ok) {
        console.warn('Falha ao carregar ícone da extensão:', response.status, selectedIconPath);
        return rawIconUrl;
      }

      const blob = await response.blob();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = URL.createObjectURL(blob);
      return objectUrl;
    } catch (err) {
      console.warn('Erro no fetch do ícone, usando URL direta:', err);
      return rawIconUrl;
    }
  }

  function guessMimeType(pathOrUrl) {
    const clean = String(pathOrUrl).split('?')[0].toLowerCase();
    if (clean.endsWith('.ico')) return 'image/x-icon';
    if (clean.endsWith('.svg')) return 'image/svg+xml';
    return 'image/png';
  }

  function applyFavicon() {
    const head = document.head || document.getElementsByTagName('head')[0];
    if (!head || !activeIconHref || applying) return;

    applying = true;
    try {
      const links = Array.from(document.querySelectorAll('link[rel*="icon"]'));
      const mime = guessMimeType(selectedIconPath);

      if (links.length === 0) {
        const link = document.createElement('link');
        link.rel = 'icon';
        link.type = mime;
        link.href = activeIconHref;
        head.appendChild(link);
      } else {
        for (const el of links) {
          el.type = mime;
          if (el.href !== activeIconHref) {
            el.href = activeIconHref;
          }
        }
      }
    } finally {
      setTimeout(() => {
        applying = false;
      }, 350);
    }
  }

  function applyTitle() {
    if (document.title !== selectedTitle) {
      document.title = selectedTitle;
    }
  }

  (async () => {
    activeIconHref = await prepareIconHref();
    applyFavicon();
    applyTitle();

    const observer = new MutationObserver(() => {
      if (applying) return;

      const icons = Array.from(document.querySelectorAll('link[rel*="icon"]'));
      const needsIcon =
        icons.length === 0 || icons.some((el) => el.href !== activeIconHref);

      if (needsIcon) applyFavicon();
      if (document.title !== selectedTitle) applyTitle();
    });

    if (document.documentElement) {
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['href', 'rel'],
      });
    }

    const retryTimer = setInterval(() => {
      applyFavicon();
      applyTitle();
    }, 2000);
    setTimeout(() => clearInterval(retryTimer), 15000);
  })();
})();
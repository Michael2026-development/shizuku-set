export function fitFullWidthWordmarks() {
  const root = document.documentElement;
  const heroWord = document.getElementById('hero-stage-word');
  const heroInner = document.getElementById('hero-stage-word-inner');
  const footerBrand = document.querySelector('.footer__brand');
  const margin = parseFloat(getComputedStyle(root).getPropertyValue('--grid-margin')) || 52;
  const targetWidth = Math.max(260, window.innerWidth - margin * 2);

  const fitElement = (el, cssVar, maxRatio = 0.996) => {
    if (!el) return null;
    const probe = document.createElement('span');
    probe.textContent = el.textContent.trim();
    const cs = getComputedStyle(el);
    probe.style.cssText = `position:fixed;visibility:hidden;pointer-events:none;white-space:nowrap;font-family:${cs.fontFamily};font-weight:${cs.fontWeight};letter-spacing:-0.03em;text-transform:uppercase;font-size:100px;line-height:0.86;`;
    document.body.appendChild(probe);
    const w100 = probe.getBoundingClientRect().width;
    probe.remove();
    if (w100 > 0) {
      let exactPx = (targetWidth / w100) * 100 * maxRatio;
      root.style.setProperty(cssVar, `${exactPx.toFixed(2)}px`);
      if (el === heroWord && heroInner) {
        const renderedW = heroInner.getBoundingClientRect().width;
        if (renderedW > 0) {
          exactPx = exactPx * (targetWidth / renderedW) * maxRatio;
          root.style.setProperty(cssVar, `${exactPx.toFixed(2)}px`);
        }
      }
      return exactPx;
    }
    return null;
  };

  const heroPx = fitElement(heroWord, '--hero-word-size', 0.996);
  if (heroWord && heroPx) {
    const topPx = parseFloat(getComputedStyle(heroWord).top) || 84;
    const under = topPx + heroPx * 0.86 + (window.innerWidth < 768 ? 18 : 28);
    root.style.setProperty('--hero-under-word', `${Math.round(under)}px`);
  }
  fitElement(footerBrand, '--footer-word-size', 0.992);
}

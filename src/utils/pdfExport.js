import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Converts every SVG element in `root` into an <img> with a data URL.
 * html2canvas renders <img> tags with correct baseline alignment,
 * but fails to properly position SVGs inside flex containers.
 * We do this conversion BEFORE html2canvas runs and await all image loads,
 * guaranteeing every icon is a fully-loaded raster image at capture time.
 */
async function replaceSVGsWithImages(root) {
  const svgs = Array.from(root.querySelectorAll('svg'));
  const promises = svgs.map(svg => new Promise(resolve => {
    try {
      // Preserve computed size
      const w = parseFloat(svg.getAttribute('width') || svg.getAttribute('height') || '12');
      const h = parseFloat(svg.getAttribute('height') || svg.getAttribute('width') || '12');

      // Serialize to string and build a data URL
      const serialized = new XMLSerializer().serializeToString(svg);
      const encoded = encodeURIComponent(serialized);
      const dataUrl = `data:image/svg+xml;charset=utf-8,${encoded}`;

      // Build replacement <img>
      const img = root.ownerDocument.createElement('img');
      img.src = dataUrl;
      img.width  = Math.ceil(w);
      img.height = Math.ceil(h);
      // Use vertical-align: middle so it sits on the text baseline
      Object.assign(img.style, {
        display:       'inline-block',
        verticalAlign: 'middle',
        flexShrink:    '0',
        lineHeight:    '1',
      });

      img.onload  = () => { svg.parentNode?.replaceChild(img, svg); resolve(); };
      img.onerror = () => { resolve(); }; // silently skip broken icons
    } catch (_) {
      resolve();
    }
  }));

  await Promise.all(promises);
}

/**
 * Exports the resume as a pixel-perfect PDF.
 *
 * @param {React.RefObject} ref - ref to the resume preview element (may be scaled)
 * @param {string} name - person's full name for the filename
 */
export async function exportToPDF(ref, name = 'Resume') {
  const element = ref.current;
  if (!element) throw new Error('Preview element not found');

  const A4_PX = 794; // 210mm × (96px/25.4mm)

  // ── 1. Off-screen container ───────────────────────────────────────
  const container = document.createElement('div');
  Object.assign(container.style, {
    position:      'fixed',
    top:           '0',
    left:          '-9999px',
    width:         `${A4_PX}px`,
    zIndex:        '-1',
    background:    'white',
    pointerEvents: 'none',
    overflow:      'visible',
  });
  document.body.appendChild(container);

  // ── 2. Deep-clone & strip CSS transform ──────────────────────────
  const clone = element.cloneNode(true);
  Object.assign(clone.style, {
    transform:           'none',
    transformOrigin:     'top left',
    width:               `${A4_PX}px`,
    minWidth:            `${A4_PX}px`,
    maxWidth:            `${A4_PX}px`,
    margin:              '0',
    overflow:            'visible',
    maxHeight:           'none',
    position:            'relative',
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale',
    boxSizing:           'border-box',
  });
  container.appendChild(clone);

  // ── 3. Wait for layout to settle ─────────────────────────────────
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

  // ── 4. Convert all SVG icons → <img> data URLs ───────────────────
  // This MUST happen before html2canvas so images are fully loaded
  // at capture time, giving html2canvas correct layout information.
  await replaceSVGsWithImages(clone);

  // Another rAF to allow the replaced images to reflow
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

  const captureWidth  = clone.scrollWidth  || A4_PX;
  const captureHeight = clone.scrollHeight;

  // ── 5. Extract link coordinates before capture ───────────────────
  const cloneRect = clone.getBoundingClientRect();
  const links = Array.from(clone.querySelectorAll('a'));
  const linkData = links.map(a => {
    const rect = a.getBoundingClientRect();
    return {
      url: a.href,
      x: rect.left - cloneRect.left,
      y: rect.top  - cloneRect.top,
      w: rect.width,
      h: rect.height,
    };
  });

  // ── 6. Capture ───────────────────────────────────────────────────
  const canvas = await html2canvas(clone, {
    scale:           2,
    useCORS:         true,
    allowTaint:      true,
    backgroundColor: '#ffffff',
    logging:         false,
    imageTimeout:    15000,
    x:               0,
    y:               0,
    width:           captureWidth,
    height:          captureHeight,
    windowWidth:     captureWidth,
    windowHeight:    captureHeight,
    onclone: (_clonedDoc, clonedEl) => {
      clonedEl.style.transform = 'none';
      clonedEl.style.width     = `${captureWidth}px`;
      clonedEl.style.maxWidth  = `${captureWidth}px`;
    },
  });

  // ── 7. Clean up ───────────────────────────────────────────────────
  document.body.removeChild(container);

  // ── 8. Build PDF ──────────────────────────────────────────────────
  const A4_WIDTH_MM  = 210;
  const A4_HEIGHT_MM = 297;

  const imgData   = canvas.toDataURL('image/png', 1.0);
  const imgWidth  = A4_WIDTH_MM;
  const imgHeight = (canvas.height * A4_WIDTH_MM) / canvas.width;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit:        'mm',
    format:      'a4',
    compress:    true,
  });

  let heightLeft = imgHeight;
  let position   = 0;

  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, '', 'FAST');
  heightLeft -= A4_HEIGHT_MM;

  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, '', 'FAST');
    heightLeft -= A4_HEIGHT_MM;
  }

  // ── 9. Add clickable link annotations ────────────────────────────
  linkData.forEach(ld => {
    if (!ld.url) return;
    const mmX = (ld.x / captureWidth) * A4_WIDTH_MM;
    const mmY = (ld.y / captureWidth) * A4_WIDTH_MM;
    const mmW = (ld.w / captureWidth) * A4_WIDTH_MM;
    const mmH = (ld.h / captureWidth) * A4_WIDTH_MM;

    const pageNumber = Math.floor(mmY / A4_HEIGHT_MM) + 1;
    const pageY = mmY % A4_HEIGHT_MM;

    if (pageNumber <= pdf.internal.getNumberOfPages()) {
      pdf.setPage(pageNumber);
      pdf.link(mmX, pageY, mmW, mmH, { url: ld.url });
    }
  });

  const safeName = name.replace(/[^a-zA-Z0-9\s]/g, '').trim().replace(/\s+/g, '_') || 'Resume';
  pdf.save(`${safeName}_Resume.pdf`);
}

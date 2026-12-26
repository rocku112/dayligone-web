const fs=require('fs'),path=require('path');
const dir=__dirname;
const BASE='https://dayligone.com/tools/luoxia/';
const tpl=fs.readFileSync(dir+'/index.html','utf8').replace(/\r\n/g,'\n');
// English pages reuse the translated landing from en/index.html, so run gen-en-index.js FIRST.
const lpOf=h=>h.slice(h.indexOf('<div id="lp-wrap'),h.indexOf('<div id="app-wrap'));
const enLanding=lpOf(fs.readFileSync(dir+'/en/index.html','utf8').replace(/\r\n/g,'\n'));
// index.html carries its own canonical/hreflang; each generated page must have only its own set.
const dropLinks=h=>h.replace(/<link rel="(?:canonical|alternate)"[^>]*>\n/g,'');

const TOOLS=[
 {t:'pdf',slug:'pdf-to-jpg',
  zh:{title:'PDF 轉 JPG · 免費線上轉檔工具｜落霞千頁',desc:'免費把 PDF 每頁轉成 JPG 圖片，可自訂 DPI 與畫質，支援批量轉換與多頁合併。檔案全在瀏覽器本機處理、不上傳伺服器。',h1:'PDF 轉 JPG — 免費線上轉檔',intro:'把 PDF 每一頁轉存成 JPG 圖片，可調整解析度（DPI）與畫質，支援批量、多頁合併與 ZIP 打包。完全在你的瀏覽器本機處理，不上傳任何伺服器。'},
  en:{title:'PDF to JPG · Free Online Converter | Dayligone Studio',desc:'Convert each PDF page to a JPG image for free. Adjustable DPI and quality, batch conversion, all processed locally in your browser — no upload.',h1:'PDF to JPG — Free Online Converter',intro:'Turn every page of a PDF into a JPG image. Adjustable DPI and quality, batch conversion and ZIP packaging. Everything runs locally in your browser — files never leave your device.'}},
 {t:'heic',slug:'heic-to-jpg',
  zh:{title:'HEIC 轉 JPG · 免費線上照片轉換｜落霞千頁',desc:'免費把 iPhone 的 HEIC/HEIF 照片轉成通用 JPG，支援批量、ZIP 打包。本機處理不上傳。',h1:'HEIC 轉 JPG — iPhone 照片轉換',intro:'把 iPhone 拍的 HEIC / HEIF 照片轉成 Windows 也能開的 JPG，支援批量轉換與 ZIP 打包。全部在瀏覽器本機處理，不上傳。'},
  en:{title:'HEIC to JPG · Free Online Photo Converter | Dayligone Studio',desc:'Convert iPhone HEIC/HEIF photos to universal JPG for free. Batch conversion, ZIP download, processed locally — no upload.',h1:'HEIC to JPG — Photo Converter',intro:'Convert HEIC / HEIF photos from your iPhone into universal JPG that opens anywhere. Batch conversion and ZIP download, all in your browser — no upload.'}},
 {t:'compress',slug:'compress-image',
  zh:{title:'圖片壓縮 · 免費線上壓縮 JPG/PNG/WebP｜落霞千頁',desc:'免費壓縮 JPG、PNG、WebP 圖片，可依品質或目標大小(KB)壓縮，支援批量。本機處理不上傳。',h1:'圖片壓縮 — 線上免費縮小圖檔',intro:'壓縮 JPG、PNG、WebP 圖片，可用品質模式或指定目標大小(KB)，支援批量與 ZIP 打包。完全在瀏覽器本機處理，不上傳。'},
  en:{title:'Compress Image · Free Online JPG/PNG/WebP Compressor | Dayligone Studio',desc:'Compress JPG, PNG and WebP images for free by quality or target size (KB). Batch, ZIP, processed locally in your browser — no upload.',h1:'Compress Image — Free Online',intro:'Shrink JPG, PNG and WebP images by quality or a target size in KB. Batch processing and ZIP download, all local in your browser — no upload.'}},
 {t:'resize',slug:'resize-image',
  zh:{title:'圖片尺寸調整 · 免費線上批量縮放｜落霞千頁',desc:'免費批量調整圖片尺寸，可固定寬高、百分比或自訂尺寸，鎖定比例。本機處理不上傳。',h1:'圖片尺寸調整 — 批量縮放',intro:'批量調整圖片尺寸，支援固定寬、固定高、百分比或自訂寬高並可鎖定比例。全部在瀏覽器本機處理，不上傳。'},
  en:{title:'Resize Image · Free Online Batch Image Resizer | Dayligone Studio',desc:'Batch resize images for free by fixed width/height, percentage or custom size with aspect lock. Processed locally — no upload.',h1:'Resize Image — Batch Resizer',intro:'Resize images in batches by fixed width, fixed height, percentage or a custom size with optional aspect-ratio lock. All local in your browser — no upload.'}},
 {t:'pdfops',slug:'merge-split-pdf',
  zh:{title:'PDF 合併/拆分 · 免費線上工具｜落霞千頁',desc:'免費合併多個 PDF 成一份，或依頁數/範圍拆分，可自由排序。本機處理不上傳。',h1:'PDF 合併與拆分 — 免費線上',intro:'把多個 PDF 合併成一份、可自由排序；或依每頁、每 N 頁、自訂範圍拆分。全部在瀏覽器本機處理，不上傳。'},
  en:{title:'Merge & Split PDF · Free Online Tool | Dayligone Studio',desc:'Merge multiple PDFs into one or split by pages/range for free, with free reordering. Processed locally — no upload.',h1:'Merge & Split PDF — Free Online',intro:'Combine multiple PDFs into one with free reordering, or split by page, every N pages, or custom ranges. All local in your browser — no upload.'}},
 {t:'pdfcmp',slug:'compress-pdf',
  zh:{title:'PDF 壓縮 · 免費線上縮小 PDF 檔案｜落霞千頁',desc:'免費壓縮 PDF 檔案大小，自動偵測灰階、限制解析度，掃描 PDF 大幅縮小。本機處理不上傳。',h1:'PDF 壓縮 — 縮小檔案大小',intro:'縮小 PDF 檔案大小，可自動偵測灰階、限制影像解析度，對掃描 PDF 特別有效。全部在瀏覽器本機處理，不上傳。'},
  en:{title:'Compress PDF · Free Online PDF Compressor | Dayligone Studio',desc:'Reduce PDF file size for free — auto grayscale detection and resolution capping, great for scanned PDFs. Processed locally — no upload.',h1:'Compress PDF — Reduce File Size',intro:'Shrink PDF file size with automatic grayscale detection and resolution limits, especially effective for scanned PDFs. All local — no upload.'}},
 {t:'pdfmix',slug:'combine-pdf-images',
  zh:{title:'PDF 混合合併 · PDF 與圖片合成一份｜落霞千頁',desc:'免費把 PDF 與圖片(JPG/PNG)混合排序後合成一份 PDF，可拖曳排序。本機處理不上傳。',h1:'PDF 與圖片合併成一份 PDF',intro:'把 PDF 檔與圖片(JPG/PNG/WebP)混在一起、自由拖曳排序後合成一份 PDF。全部在瀏覽器本機處理，不上傳。'},
  en:{title:'Combine PDF & Images into One PDF · Free | Dayligone Studio',desc:'Merge PDFs and images (JPG/PNG) into a single PDF for free with drag-to-reorder. Processed locally — no upload.',h1:'Combine PDF & Images into One PDF',intro:'Mix PDF files and images (JPG/PNG/WebP), reorder them by dragging, and merge into a single PDF. All local in your browser — no upload.'}},
 {t:'pageman',slug:'organize-pdf-pages',
  zh:{title:'PDF 頁面管理 · 旋轉/刪除/重排頁面｜落霞千頁',desc:'免費線上管理 PDF 頁面：旋轉、刪除、重新排序、插入空白頁，縮圖預覽拖曳。本機處理不上傳。',h1:'PDF 頁面管理 — 旋轉/刪除/重排',intro:'管理 PDF 頁面：旋轉、刪除、拖曳重新排序、插入空白頁，支援縮圖預覽。全部在瀏覽器本機處理，不上傳。'},
  en:{title:'Organize PDF Pages · Rotate, Delete, Reorder · Free | Dayligone Studio',desc:'Organize PDF pages for free — rotate, delete, reorder and insert blank pages with thumbnail drag. Processed locally — no upload.',h1:'Organize PDF Pages — Rotate, Delete, Reorder',intro:'Manage PDF pages: rotate, delete, drag to reorder and insert blank pages with thumbnail previews. All local in your browser — no upload.'}},
 {t:'pdfwm',slug:'watermark-pdf',
  zh:{title:'PDF 浮水印 · 加文字/圖片浮水印(支援中文)｜落霞千頁',desc:'免費為 PDF 加文字或圖片浮水印，支援中文、平鋪、透明度與旋轉。本機處理不上傳。',h1:'PDF 浮水印 — 文字/圖片(支援中文)',intro:'為 PDF 每頁加上文字或圖片浮水印，支援中文、平鋪或單一位置、透明度與旋轉。全部在瀏覽器本機處理，不上傳。'},
  en:{title:'Watermark PDF · Add Text or Image Watermark · Free | Dayligone Studio',desc:'Add text or image watermarks to PDF for free — tiling, opacity and rotation, CJK supported. Processed locally — no upload.',h1:'Watermark PDF — Text or Image',intro:'Stamp a text or image watermark on every PDF page with tiling or single placement, opacity and rotation (CJK supported). All local — no upload.'}},
 {t:'pdfann',slug:'annotate-pdf',
  zh:{title:'PDF 標註簽名 · 打字/手寫簽名/圖章/改字｜落霞千頁',desc:'免費在 PDF 上打字填寫、手寫簽名、蓋圖章、畫框標註，還能偵測原字體改字。本機處理不上傳。',h1:'PDF 標註與簽名 — 填寫/簽名/改字',intro:'在 PDF 上打字填寫、手寫簽名、蓋圖章、畫框標註，甚至偵測原字體「改字」。全部在瀏覽器本機處理，不上傳。'},
  en:{title:'Annotate & Sign PDF · Fill, Sign, Stamp, Edit Text · Free | Dayligone Studio',desc:'Fill, hand-sign, stamp and box-annotate PDFs for free — even edit existing text with font detection. Processed locally — no upload.',h1:'Annotate & Sign PDF — Fill, Sign, Edit',intro:'Type to fill, hand-sign, add stamps and box annotations on PDFs — even replace existing text with font detection. All local — no upload.'}},
 {t:'redact',slug:'redact-pdf',
  zh:{title:'PDF 個資遮蔽 · 塗黑身分證/電話/車牌｜落霞千頁',desc:'免費找出 PDF 裡的身分證字號、電話、車牌，勾選才遮，遮掉的內容會從檔案刪除。本機處理不上傳。',h1:'PDF 個資遮蔽 — 勾了才遮',intro:'找出 PDF 裡的身分證字號、電話、車牌，你勾選的才塗黑，也可以自己框。遮掉的內容會從檔案刪除，全程不上傳。'},
  en:{title:'Redact PDF · Taiwan ID, Phone & Plate Numbers · Free | Dayligone Studio',desc:'Find Taiwan ID, phone and licence plate numbers in a PDF and black out only what you tick. Covered content is removed from the file. Processed locally — no upload.',h1:'Redact PDF — Only What You Tick',intro:'Finds Taiwan ID, phone and licence plate numbers in a PDF. Only what you tick, or draw yourself, is blacked out and removed from the file. All local — no upload.'}},
];
const LANGS={zh:{code:'zh-TW',sub:''},en:{code:'en',sub:'en/'}};

function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function urlFor(tool,lang){return BASE+(lang==='en'?'en/':'')+tool.slug+'.html';}

function gen(tool,lang){
  let h=dropLinks(tpl);const L=LANGS[lang],c=tool[lang];
  if(lang==='en')h=h.replace(lpOf(h),()=>enLanding);
  const zhUrl=urlFor(tool,'zh'),enUrl=urlFor(tool,'en'),canon=urlFor(tool,lang);
  // 1. lang + title + metas
  h=h.replace('<html lang="zh-TW"',`<html lang="${L.code}"`);
  h=h.replace('<title>落霞千頁 · Dayligone Studio</title>',`<title>${esc(c.title)}</title>`);
  h=h.replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${esc(c.desc)}">`);
  h=h.replace(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${esc(c.title)}">`);
  h=h.replace(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${esc(c.desc)}">`);
  h=h.replace('<meta property="og:url" content="https://dayligone.com/tools/luoxia/">',
    `<meta property="og:url" content="${canon}">\n<link rel="canonical" href="${canon}">\n<link rel="alternate" hreflang="zh-Hant" href="${zhUrl}">\n<link rel="alternate" hreflang="en" href="${enUrl}">\n<link rel="alternate" hreflang="x-default" href="${zhUrl}">`);
  // 2. inline SD_TOOL (+ SD_VENDOR for en) — anchor on charset meta
  const vend = lang==='en' ? "window.SD_VENDOR='../vendor/';" : "";
  h=h.replace('<meta charset="UTF-8">',`<meta charset="UTF-8">\n<script>window.SD_TOOL='${tool.t}';${vend}</script>`);
  // 3. show app, hide landing
  h=h.replace('<div id="app-wrap" class="hidden">','<div id="app-wrap">');
  h=h.replace('<div id="lp-wrap">','<div id="lp-wrap" class="hidden">');
  // 4. active panel/tab swap (default is pdf)
  if(tool.t!=='pdf'){
    h=h.replace('<div class="tab-panel active" id="panel-pdf">','<div class="tab-panel" id="panel-pdf">');
    h=h.replace(`<div class="tab-panel" id="panel-${tool.t}">`,`<div class="tab-panel active" id="panel-${tool.t}">`);
    h=h.replace('class="tab-btn active" data-tab="pdf"','class="tab-btn" data-tab="pdf"');
    h=h.replace(`class="tab-btn" data-tab="${tool.t}"`,`class="tab-btn active" data-tab="${tool.t}"`);
  }
  // 5. the panel title becomes the page's h1 (short form); full heading + intro go below the tool; language switch goes in the header
  const langLink = lang==='en'
    ? `<a class="sd-lang" href="../${tool.slug}.html" hreflang="zh-Hant">中文</a>`
    : `<a class="sd-lang" href="en/${tool.slug}.html" hreflang="en">EN</a>`;
  const at=h.indexOf(`id="panel-${tool.t}"`);
  h=h.slice(0,at)+h.slice(at).replace(/<h2 class="tool-h">[^<]*<\/h2>/,()=>`<h1 class="tool-h">${esc(c.h1.split(' — ')[0])}</h1>`);
  h=h.replace('<!--lang-->',langLink);
  h=h.replace('<!--seo-->',()=>`<section class="sd-seo"><h2>${esc(c.h1)}</h2><p>${esc(c.intro)}</p></section>`);
  // 6. en path rewrites (one level deeper)
  if(lang==='en'){
    h=h.replace(/<!--sdf-app-->.*?<!--\/sdf-app-->/s,()=>`<!--sdf-app--><footer class="sdf"><div class="sdf-in"><div class="sdf-id"><a class="sdf-brand" href="../../../" title="Dayligone Studio home"><svg aria-hidden="true" viewBox="0 0 64 64"><clipPath id="sdf-logo2"><circle cx="32" cy="32" r="32"/></clipPath><g clip-path="url(#sdf-logo2)"><rect width="64" height="64" fill="#1e3554"/><path d="M8 32v-2a24 22 0 0 1 48 0v2z" fill="#e8b84b"/><path d="M8 36h48v4H8zM12 44h40v4H12zM20 52h24v4H20z" fill="#ffffff"/><circle cx="32" cy="32" r="30.500" fill="none" stroke="#fff1d6" stroke-width="3"/></g></svg><span><b>Dayligone Studio</b><small>日落工作室</small></span></a><span class="sdf-sns"><a class="sdf-x" href="https://x.com/dayligonestudio" target="_blank" rel="noopener" aria-label="X" title="X"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"/></svg></a><a class="sdf-ig" href="https://www.instagram.com/dayligonestudio/" target="_blank" rel="noopener" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2.1"><rect x="1.5" y="1.5" width="21" height="21" rx="6"/><circle cx="12" cy="12" r="4.9"/></g><circle cx="18" cy="6" r="1.4"/></svg></a><a class="sdf-th" href="https://www.threads.com/@dayligonestudio" target="_blank" rel="noopener" aria-label="Threads" title="Threads"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z"/></svg></a><a class="sdf-fb" href="https://www.facebook.com/dayligonestudio/" target="_blank" rel="noopener" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.101 24v-8.289H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246V24z"/></svg></a></span></div><div class="sdf-more"><p>© 2025–2026 Dayligone Studio</p></div></div></footer><!--/sdf-app-->`);
    h=h.replace(/^.*<!--clip-->\n/gm,'');   // 介紹短片只有中文，英文版不放
    h=h.replace(/href="favicon\.svg"/g,'href="../favicon.svg"');
    h=h.replace(/href="apple-touch-icon\.png"/g,'href="../apple-touch-icon.png"');
    h=h.replace(/href="css\//g,'href="../css/');
    h=h.replace(/"\.\.\/\.\.\/street\//g,'"../../../street/');
    h=h.replace(/src="js\//g,'src="../js/');
    h=h.replace(/src="vendor\//g,'src="../vendor/');
    h=h.replace(/"\.\.\/\.\.\/brand\.js/g,'"../../../brand.js');
    h=h.replace(/'\.\.\/\.\.\/index\.html'/g,"'../../../index.html'");
  }
  return h;
}

let n=0;
for(const tool of TOOLS){
  for(const lang of ['zh','en']){
    const sub=lang==='en'?'en/':'';
    const outDir=dir+'/'+sub; fs.mkdirSync(outDir,{recursive:true});
    fs.writeFileSync(outDir+tool.slug+'.html', gen(tool,lang),'utf8'); n++;
  }
}
console.log('generated',n,'pages');

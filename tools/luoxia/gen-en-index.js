const fs=require('fs');
const dir=__dirname;
const BASE='https://dayligone.com/tools/luoxia/';
let h=fs.readFileSync(dir+'/index.html','utf8').replace(/\r\n/g,'\n').replace(/<link rel="(?:canonical|alternate)"[^>]*>\n/g,'');   // own canonical/hreflang added below

// ── translate landing only (between lp-wrap and app-wrap) with anchored replacements ──
h=h.replace(/^.*<!--clip-->\n/gm,'');   // 介紹短片是中文旁白，英文版不放
const a=h.indexOf('<div id="lp-wrap">'), b=h.indexOf('<div id="app-wrap"');
let L=h.slice(a,b);
const D=[
 ['lp-brand-name">落霞千頁<','lp-brand-name">Dayligone Studio<'],
 ['<a class="lp-lang" href="en/" hreflang="en">EN</a>','<a class="lp-lang" href="../" hreflang="zh-Hant">中文</a>'],
 ['文件處理，<br>一頁搞定','Your files, done<br>in the browser'],
 ['免費、免帳號，檔案不會離開你的裝置。','Free, no account. Files never leave your device.'],
 ['<h2>圖片</h2>','<h2>Images</h2>'],
 ['tc-name">PDF → JPG</span><span class="tc-desc">每頁存成一張圖<','tc-name">PDF to JPG</span><span class="tc-desc">One image per page<'],
 ['tc-name">PDF 合併／拆分</span><span class="tc-desc">多份併成一份，或拆開<','tc-name">Merge & split PDF</span><span class="tc-desc">Join files, or take one apart<'],
 ['tc-name">混合合併</span><span class="tc-desc">PDF 和圖片排成一份 PDF<','tc-name">Combine PDF & images</span><span class="tc-desc">Arrange both into one PDF<'],
 ['tc-name">頁面管理</span><span class="tc-desc">旋轉、刪除、換順序<','tc-name">Organize pages</span><span class="tc-desc">Rotate, delete, reorder<'],
 ['tc-name">PDF 壓縮</span><span class="tc-desc">掃描檔縮得最多<','tc-name">Compress PDF</span><span class="tc-desc">Works best on scans<'],
 ['tc-name">PDF 浮水印</span><span class="tc-desc">加上文字或圖片<','tc-name">Watermark PDF</span><span class="tc-desc">Add text or an image<'],
 ['tc-name">標註／簽名</span><span class="tc-desc">打字、簽名、蓋章、改字<','tc-name">Annotate & sign</span><span class="tc-desc">Type, sign, stamp, edit text<'],
 ['tc-name">個資遮蔽</span><span class="tc-desc">身分證、電話、車牌，勾了才遮<','tc-name">Redact PDF</span><span class="tc-desc">Black out only what you tick<'],
 ['tc-name">HEIC → JPG</span><span class="tc-desc">iPhone 照片轉成 JPG<','tc-name">HEIC to JPG</span><span class="tc-desc">Open iPhone photos anywhere<'],
 ['tc-name">圖片壓縮</span><span class="tc-desc">指定畫質或檔案大小<','tc-name">Compress image</span><span class="tc-desc">By quality or file size<'],
 ['tc-name">尺寸調整</span><span class="tc-desc">改寬高或百分比<','tc-name">Resize image</span><span class="tc-desc">By pixels or percentage<'],
 ['tc-name">Office 取圖</span><span class="tc-desc">取出 Word、PPT、Excel 的圖<','tc-name">Office images</span><span class="tc-desc">Pull images out of Word, PowerPoint and Excel<'],
 [/<!--sdf-->.*?<!--\/sdf-->/s.exec(L)[0],'<!--sdf--><footer class="sdf"><div class="sdf-in"><div class="sdf-id"><a class="sdf-brand" href="../../../" title="Dayligone Studio home"><svg aria-hidden="true" viewBox="0 0 64 64"><clipPath id="sdf-logo"><circle cx="32" cy="32" r="32"/></clipPath><g clip-path="url(#sdf-logo)"><rect width="64" height="64" fill="#1e3554"/><path d="M8 32v-2a24 22 0 0 1 48 0v2z" fill="#e8b84b"/><path d="M8 36h48v4H8zM12 44h40v4H12zM20 52h24v4H20z" fill="#ffffff"/><circle cx="32" cy="32" r="30.500" fill="none" stroke="#fff1d6" stroke-width="3"/></g></svg><span><b>Dayligone Studio</b><small>日落工作室</small></span></a><span class="sdf-sns"><a class="sdf-x" href="https://x.com/dayligonestudio" target="_blank" rel="noopener" aria-label="X" title="X"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"/></svg></a><a class="sdf-ig" href="https://www.instagram.com/dayligonestudio/" target="_blank" rel="noopener" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2.1"><rect x="1.5" y="1.5" width="21" height="21" rx="6"/><circle cx="12" cy="12" r="4.9"/></g><circle cx="18" cy="6" r="1.4"/></svg></a><a class="sdf-th" href="https://www.threads.com/@dayligonestudio" target="_blank" rel="noopener" aria-label="Threads" title="Threads"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z"/></svg></a><a class="sdf-fb" href="https://www.facebook.com/dayligonestudio/" target="_blank" rel="noopener" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.101 24v-8.289H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246V24z"/></svg></a></span></div><div class="sdf-more"><p>© 2025–2026 Dayligone Studio</p></div></div></footer><!--/sdf-->'],
];
for(const [zh,en] of D){ if(!L.includes(zh)) console.warn('not found in index.html:',zh); L=L.split(zh).join(en); }
h=h.slice(0,a)+L+h.slice(b);
h=h.replace(/<!--sdf-app-->.*?<!--\/sdf-app-->/s,()=>'<!--sdf-app--><footer class="sdf"><div class="sdf-in"><div class="sdf-id"><a class="sdf-brand" href="../../../" title="Dayligone Studio home"><svg aria-hidden="true" viewBox="0 0 64 64"><clipPath id="sdf-logo2"><circle cx="32" cy="32" r="32"/></clipPath><g clip-path="url(#sdf-logo2)"><rect width="64" height="64" fill="#1e3554"/><path d="M8 32v-2a24 22 0 0 1 48 0v2z" fill="#e8b84b"/><path d="M8 36h48v4H8zM12 44h40v4H12zM20 52h24v4H20z" fill="#ffffff"/><circle cx="32" cy="32" r="30.500" fill="none" stroke="#fff1d6" stroke-width="3"/></g></svg><span><b>Dayligone Studio</b><small>日落工作室</small></span></a><span class="sdf-sns"><a class="sdf-x" href="https://x.com/dayligonestudio" target="_blank" rel="noopener" aria-label="X" title="X"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"/></svg></a><a class="sdf-ig" href="https://www.instagram.com/dayligonestudio/" target="_blank" rel="noopener" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2.1"><rect x="1.5" y="1.5" width="21" height="21" rx="6"/><circle cx="12" cy="12" r="4.9"/></g><circle cx="18" cy="6" r="1.4"/></svg></a><a class="sdf-th" href="https://www.threads.com/@dayligonestudio" target="_blank" rel="noopener" aria-label="Threads" title="Threads"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z"/></svg></a><a class="sdf-fb" href="https://www.facebook.com/dayligonestudio/" target="_blank" rel="noopener" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.101 24v-8.289H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246V24z"/></svg></a></span></div><div class="sdf-more"><p>© 2025–2026 Dayligone Studio</p></div></div></footer><!--/sdf-app-->');

// ── head ──
const enUrl=BASE+'en/', zhUrl=BASE;
h=h.replace('<html lang="zh-TW"','<html lang="en"');
h=h.replace('<title>落霞千頁 · Dayligone Studio</title>','<title>Free Local File Tools — PDF, Image & HEIC | Dayligone Studio</title>');
h=h.replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="Free online file tools that run entirely in your browser — PDF to JPG, HEIC to JPG, image compression, resize, merge/split/compress PDF, watermark and annotate. No upload, no account.">');
h=h.replace(/<meta property="og:title" content="[^"]*">/,'<meta property="og:title" content="Dayligone Studio — Free Local File Tools">');
h=h.replace(/<meta property="og:description" content="[^"]*">/,'<meta property="og:description" content="Twelve free file tools, all processed locally in your browser — no upload, no account. PDF to JPG, HEIC, image compression, merge/split/compress PDF, and more.">');
h=h.replace(/<meta name="twitter:title" content="[^"]*">/,'<meta name="twitter:title" content="Dayligone Studio · Free Local File Tools">');
h=h.replace(/<meta name="twitter:description" content="[^"]*">/,'<meta name="twitter:description" content="PDF to JPG, HEIC, image compression, merge/split/compress PDF. Processed locally in your browser — no upload.">');
h=h.replace('<meta property="og:url" content="https://dayligone.com/tools/luoxia/">',
  `<meta property="og:url" content="${enUrl}">\n<link rel="canonical" href="${enUrl}">\n<link rel="alternate" hreflang="zh-Hant" href="${zhUrl}">\n<link rel="alternate" hreflang="en" href="${enUrl}">\n<link rel="alternate" hreflang="x-default" href="${zhUrl}">`);
// SD_VENDOR so core.js finds ../vendor/
h=h.replace('<meta charset="UTF-8">','<meta charset="UTF-8">\n<script>window.SD_VENDOR=\'../vendor/\';</script>');

// ── path rewrites for /en/ ──
h=h.replace(/href="favicon\.svg"/g,'href="../favicon.svg"');
h=h.replace(/href="apple-touch-icon\.png"/g,'href="../apple-touch-icon.png"');
h=h.replace(/href="css\//g,'href="../css/');
h=h.replace(/"\.\.\/\.\.\/street\//g,'"../../../street/');
h=h.replace(/src="js\//g,'src="../js/');
h=h.replace(/src="vendor\//g,'src="../vendor/');
h=h.replace(/"\.\.\/\.\.\/brand\.js/g,'"../../../brand.js');
h=h.replace(/'\.\.\/\.\.\/index\.html'/g,"'../../../index.html'");

fs.mkdirSync(dir+'/en',{recursive:true});
fs.writeFileSync(dir+'/en/index.html',h,'utf8');
// report any leftover CJK inside the landing region of the output
const oa=h.indexOf('<div id="lp-wrap">'), ob=h.indexOf('<div id="app-wrap"');
const leftover=(h.slice(oa,ob).match(/[一-鿿]+/g)||[]);
console.log('wrote en/index.html; leftover CJK in landing:', leftover.length? [...new Set(leftover)].join(' ') : 'none');

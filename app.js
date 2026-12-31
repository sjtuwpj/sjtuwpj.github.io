'use strict';
const el = id => document.getElementById(id);
const width = el('width'), height = el('height'), lock = el('lock');
const art = el('art'), frame = el('frame'), statusLine = el('status');
const presets = document.querySelectorAll('[data-ratio]');
const copyLabel = el('copy').querySelector('span');
const gcd = (a,b) => b ? gcd(b, a % b) : a;
const valid = n => Number.isInteger(n) && n > 0 && n <= 999999;
let x = 16, y = 9, imageURL, copyTimer;
function draw(){
  const box = el('photo');
  const a = art.naturalWidth / art.naturalHeight || 1.5;
  const w = Math.min(box.clientWidth, box.clientHeight * a);
  const h = w / a;
  frame.style.width = Math.min(w, h * x / y) + 'px';
  frame.style.height = Math.min(h, w * y / x) + 'px';
}
function update(source){
  let w = Number(width.value), h = Number(height.value);
  if(lock.checked){
    if(source === width && valid(w)) height.value = h = Math.round(w * y / x);
    if(source === height && valid(h)) width.value = w = Math.round(h * x / y);
  }
  const ok = valid(w) && valid(h);
  el('copy').disabled = !ok;
  copyLabel.textContent = 'Copy size';
  if(ok && !lock.checked){
    const d = gcd(w,h);
    x = w/d; y = h/d;
  }
  const ratio = x + ':' + y;
  el('ratio').textContent = ok ? ratio : '—';
  for (const btn of presets) btn.setAttribute('aria-pressed', String(ok && btn.dataset.ratio === ratio));
  statusLine.textContent = ok ? w + ' × ' + h + ' px · ' + (w === h ? 'Square' : w > h ? 'Landscape' : 'Portrait') + (w*y !== h*x ? ' · Rounded' : '') : 'Use whole pixels from 1 to 999,999 for both dimensions.';
  draw();
}
for(const field of [width,height]) field.addEventListener('input',()=>update(field));
lock.onchange = () => update();
for(const button of presets) button.onclick = () => {
  [x,y] = button.dataset.ratio.split(':').map(Number);
  lock.checked = true;
  if(!valid(+width.value) || !valid(Math.round(+width.value*y/x))) width.value = 1920;
  update(width);
};
el('swap').onclick = () => {
  [width.value,height.value] = [height.value,width.value];
  [x,y] = [y,x];
  update();
};
el('showGrid').onchange = () => el('grid').hidden = !el('showGrid').checked;
el('copy').onclick = async () => {
  const size = width.value + ' × ' + height.value + ' px';
  try {
    await navigator.clipboard.writeText(size);
    copyLabel.textContent = 'Copied!';
    clearTimeout(copyTimer);
    copyTimer = setTimeout(()=> copyLabel.textContent = 'Copy size',1600);
  } catch { window.prompt('Copy dimensions',size); }
};
const upload = el('upload');
const original = art.alt;
el('choose').onclick = () => upload.click();
upload.onchange = () => {
  const file = upload.files[0];
  if (!file) return;
  upload.value = '';
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)){
    el('note').textContent = 'Choose a PNG, JPEG or WebP photo.';
    return;
  }
  const url = URL.createObjectURL(file);
  const test = new Image();
  test.onload = () => {
    if(imageURL) URL.revokeObjectURL(imageURL);
    art.src = imageURL = url;
    art.alt = 'Local photo preview';
    el('remove').hidden = false;
    el('note').textContent = 'Local photo · ' + test.naturalWidth + ' × ' + test.naturalHeight + ' px · Preview only';
  };
  test.onerror = () => {
    URL.revokeObjectURL(url);
    el('note').textContent = 'Could not read this photo. Try another image.';
  };
  test.src = url;
};
function removePhoto(){
  if(imageURL) URL.revokeObjectURL(imageURL);
  imageURL = undefined;
  art.src = 'coast.svg';
  art.alt = original;
  el('remove').hidden = true;
  el('note').textContent = 'Photos stay in your browser. Preview only.';
}
el('remove').onclick = removePhoto;
el('reset').onclick = () => {
  width.value = 1920;
  el('showGrid').checked = true;
  el('grid').hidden = false;
  removePhoto();
  presets[0].click();
};
art.addEventListener('load',draw);
window.addEventListener('resize',draw);
update();

// Оформленные списки поверх обычных select: значения и событие change сохраняются
document.querySelectorAll('.live-options select').forEach(select => {
  const box = document.createElement('div'), toggle = document.createElement('button'), list = document.createElement('ul');
  const name = select.parentElement.firstChild.textContent.trim();
  box.className = 'dd'; toggle.type = 'button'; toggle.setAttribute('aria-expanded', 'false'); list.setAttribute('role', 'listbox');
  const close = () => { box.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); };
  const sync = () => {
    toggle.textContent = select.selectedOptions[0].textContent;
    toggle.setAttribute('aria-label', name + ': ' + toggle.textContent);
    list.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-selected', i === select.selectedIndex));
  };
  [...select.options].forEach((option, i) => {
    const item = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.setAttribute('role', 'option'); b.textContent = option.textContent;
    b.onclick = e => { e.preventDefault(); select.selectedIndex = i; select.dispatchEvent(new Event('change')); sync(); close(); toggle.focus(); };
    item.append(b); list.append(item);
  });
  toggle.onclick = e => { e.preventDefault(); toggle.setAttribute('aria-expanded', box.classList.toggle('open')); };
  box.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); toggle.focus(); } });
  document.addEventListener('click', e => { if (!box.contains(e.target)) close(); });
  box.append(toggle, list); select.hidden = true; select.after(box); sync();
});

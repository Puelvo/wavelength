'use strict';
// "Sadece çark" modu: kart, soru, puan yok. Telefon yalnızca çark.
window.CarkModu = function (goster, geri) {
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  var dugme = el('button', 'dugme', 'Perdeyi aç');
  dugme.type = 'button';
  dugme.setAttribute('aria-live', 'polite');

  var cark = window.Dial({
    target: 5 + Math.floor(Math.random() * 91),
    cover: true,
    open: false,
    guess: 50,
    spin: true,
    aim: true,
    onToggle: function (acik) {
      dugme.textContent = acik ? 'Perdeyi kapat' : 'Perdeyi aç';
    }
  });

  dugme.addEventListener('click', function () {
    if (window.Ses && window.Ses.uyandir) window.Ses.uyandir();
    cark.setOpen(!cark.isOpen());
    dugme.textContent = cark.isOpen() ? 'Perdeyi kapat' : 'Perdeyi aç';
  });

  var geriBtn = el('button', 'metinli', 'Geri');
  geriBtn.type = 'button';
  geriBtn.addEventListener('click', function () { geri(); });

  var ust = el('div', 'ust');
  ust.appendChild(geriBtn);
  ust.appendChild(el('span', null, 'Sadece çark'));

  var orta = el('div', 'it');
  orta.appendChild(cark);
  orta.appendChild(el('p', 'kucuk',
    'Noktalı kenardan tutup çarkı çevir, ortadan tutup ibreyi oynat. ' +
    'Soruyu ve iki ucu kendiniz belirleyin.'));

  goster('', ust, orta, dugme);
};

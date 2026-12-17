const menu = document.querySelector('#menu');
const navigation = document.querySelector('#navigation');
const dialog = document.querySelector('dialog');
const title = document.querySelector('#panel-title');
const label = document.querySelector('#panel-label');
const content = document.querySelector('#panel-content');
const closeButton = dialog.querySelector('.close');
const cards = [...document.querySelectorAll('.films button')];

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Stäng meny' : 'Öppna meny');
}

menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') === 'false'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) toggleMenu(false);
});
window.matchMedia('(max-width: 959px)').addEventListener('change', () => toggleMenu(false));

// Always show the upcoming weekend in Kiruna, even for visitors in other time zones.
function updateDates() {
  const localDate = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Stockholm'
  }).format(new Date());
  const today = new Date(localDate + 'T12:00:00Z');
  const shortDate = new Intl.DateTimeFormat('sv-SE', {
    weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC'
  });
  const untilSaturday = (6 - today.getUTCDay() + 7) % 7;
  for (const day of document.querySelectorAll('[data-weekday]')) {
    const date = new Date(today);
    const offset = untilSaturday + (day.dataset.weekday === '0' ? 1 : 0);
    date.setUTCDate(today.getUTCDate() + offset);
    day.textContent = shortDate.format(date).replaceAll('.', '');
  }
}

updateDates();
window.addEventListener('pageshow', updateDates);

const films = {
  norrsken: {
    info: 'Drama · 105 min · Från 11 år',
    story: 'En fotograf återvänder till Kiruna för att leta efter en bortglömd filmrulle. Spåren leder henne ut i vinternatten, där ett gammalt fotografi får en ny betydelse.'
  },
  'sista-taget': {
    info: 'Thriller · 98 min · Från 15 år',
    story: 'Nattåget stannar mitt i snöstormen. När en passagerare försvinner hittar konduktören en biljett till en station som inte längre finns.'
  },
  snoraven: {
    info: 'Barnbio · Familj · 75 min · Barntillåten',
    story: 'En liten fjällräv följer ett spår av ljus genom skogen för att hitta hem till jul. Vi bjuder på pepparkakor i foajén före filmen.'
  },
  midnattssol: {
    info: 'Romantik · 101 min · Från 7 år',
    story: 'Två gamla vänner möts igen i Kiruna efter tio år. Under en enda ljus sommarnatt får de en ny chans att berätta vad de aldrig vågade säga.'
  }
};

const visitorInfo = {
  filmklubben: ['Våra event', 'Filmklubben', 'Varje torsdag kl. 19.00 visar vi en klassiker på stor duk. Kom gärna en stund innan och prata film med oss i foajén.'],
  'om-oss': ['Om oss', 'Kiruna Bio', 'En mötesplats för filmälskare i alla åldrar. Här hittar du nya filmer, barnbio och Filmklubbens klassiker på torsdagar.'],
  'hitta-hit': ['Besök oss', 'Hitta hit', 'Biogatan 1, Kiruna. Kassan öppnar 30 minuter före första visningen.'],
  tillganglighet: ['Inför besöket', 'Tillgänglighet', 'Behöver du hjälp inför besöket? Kontakta oss gärna så att vi kan planera tillsammans.'],
  kontakt: ['Besök oss', 'Kontakt', 'Biogatan 1, Kiruna', 'hej@kirunabio.example', 'Kassan öppnar 30 minuter före första visningen.']
};

function addText(text, className = '') {
  const line = document.createElement(className ? 'div' : 'p');
  line.className = className;
  line.textContent = text;
  content.append(line);
}

function showProgram() {
  label.textContent = 'Kalendarium';
  title.textContent = 'Veckans visningar';
  for (const card of cards) {
    const row = card.cloneNode(true);
    row.className = 'schedule-row';
    const poster = row.querySelector('img');
    poster.after(poster.alt);
    poster.alt = '';
    content.append(row);
  }
}

function showPanel(id) {
  content.replaceChildren();
  if (id === 'program') {
    showProgram();
  } else {
    if (films[id]) {
      const card = cards.find(item => item.dataset.panel === id);
      label.textContent = films[id].info;
      title.textContent = card.querySelector('img').alt;
      addText(films[id].story);
      addText(card.querySelector('span').textContent, 'info-line');
    } else {
      const [category, heading, ...lines] = visitorInfo[id];
      label.textContent = category;
      title.textContent = heading;
      lines.forEach(line => addText(line));
      if (['kontakt', 'hitta-hit', 'om-oss'].includes(id)) {
        addText('Kiruna Bio är en fiktiv biograf i ett skolprojekt.', 'info-line');
      }
    }
    const next = document.createElement('button');
    next.className = 'outline';
    next.dataset.panel = id === 'tillganglighet' ? 'kontakt' : 'program';
    next.textContent = id === 'tillganglighet' ? 'Kontakt' : 'Se filmprogrammet';
    content.append(next);
  }
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  closeButton.focus({ preventScroll: true });
}

document.addEventListener('click', event => {
  if (menu.contains(event.target)) return;
  const trigger = event.target.closest('[data-panel]');
  const mobileChoice = navigation.contains(event.target) && menu.getAttribute('aria-expanded') === 'true';
  toggleMenu(false);
  if (mobileChoice && trigger) menu.focus();
  if (trigger) showPanel(trigger.dataset.panel);
});
closeButton.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

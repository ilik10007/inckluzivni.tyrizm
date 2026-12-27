/* ====== ДАННЫЕ НАПРАВЛЕНИЙ ====== */
const TRIPS = [
  {
    id:'karelia', loc:'Карелия', title:'Ладожские шхеры без спешки', price:'27 400 ₽',
    transport:'Минивэн с подъёмником 320 кг; катер с трапом 80 см и поручнями.',
    stay:'Отель в Сортавале: номер на 1 этаже, проём 86 см, поручни в санузле.',
    tours:'Ровные настилы, сопровождение при посадке; аудиоописание по запросу.'
  },
  {
    id:'sochi', loc:'Сочи', title:'Тихая Ривьера и доступные пляжи', price:'31 800 ₽',
    transport:'Низкопольный трансфер, подъёмник к набережной.',
    stay:'Отель у моря: доступный номер, лифт, поручни в санузле.',
    tours:'Пляжные кресла-амфибии, аудиогид по парку, сопровождение.'
  },
  {
    id:'spb', loc:'Санкт-Петербург', title:'Петербург без лестниц и очередей', price:'29 500 ₽',
    transport:'Низкопольный транспорт, без длинных переходов.',
    stay:'Отель в центре: доступный номер, лифт, широкие проёмы.',
    tours:'Вход в Эрмитаж со двора, тактильные макеты, РЖЯ по записи.'
  },
  {
    id:'chuy', loc:'Алтай', title:'Чуйский тракт в спокойном ритме', price:'44 000 ₽',
    transport:'Комфортный минивэн, стоянки с твёрдым покрытием.',
    stay:'Гостевые дома с доступными номерами на первом этаже.',
    tours:'Аудиоописания панорам, спокойный темп, малые группы.'
  },
  {
    id:'suzdal', loc:'Суздаль', title:'Тихие улицы и музеи с петлёй', price:'18 900 ₽',
    transport:'Короткие переезды, низкопольный трансфер.',
    stay:'Отель в тихом центре, доступный номер.',
    tours:'Индукционные петли в музеях, РЖЯ по записи.'
  },
  {
    id:'museums', loc:'Россия', title:'Музеи, парки и жестовый перевод', price:'14 500 ₽',
    transport:'Низкопольный транспорт, без длинных пересадок.',
    stay:'Отель в центре, доступный номер.',
    tours:'Тактильные экспозиции, РЖЯ по записи, сопровождение.'
  }
];

/* ====== ХРАНИЛИЩЕ ЗАЯВОК ====== */
const STORAGE_KEY = 'bb_requests_v1';

function loadRequests(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  }catch{
    return [];
  }
}
function saveRequests(list){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

/* ====== SPA-РОУТИНГ ====== */
const PAGES = ['home','catalog','how','hotels','faq'];

function showPage(name){
  if(!PAGES.includes(name)) name = 'home';

  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  const el = document.getElementById('page-'+name);
  if(el) el.classList.add('active');

  document.querySelectorAll('nav.main-nav a').forEach(a=>{
    a.classList.toggle('active', a.dataset.route === name);
  });

  window.scrollTo({top:0,behavior:'smooth'});
}

document.addEventListener('click', e=>{
  const link = e.target.closest('[data-route]');
  if(!link) return;
  e.preventDefault();
  showPage(link.dataset.route);
});

function initRoute(){
  const hash = (location.hash || '').replace('#','');
  if(PAGES.includes(hash)) showPage(hash);
  else showPage('home');
}
window.addEventListener('hashchange', initRoute);

/* ====== ФИЛЬТРЫ КАТАЛОГА ====== */
document.getElementById('catalogFilters').addEventListener('click', e=>{
  const chip = e.target.closest('.chip');
  if(!chip) return;
  document.querySelectorAll('#catalogFilters .chip').forEach(c=>c.classList.remove('active'));
  chip.classList.add('active');

  const f = chip.dataset.filter;
  const cards = document.querySelectorAll('#catalogCards .card');
  const map = {
    karelia:['wheelchair','hearing','quiet'],
    sochi:['wheelchair','vision','hearing'],
    spb:['wheelchair','vision'],
    chuy:['vision','quiet'],
    suzdal:['hearing','quiet'],
    museums:['vision','hearing']
  };
  cards.forEach(card=>{
    const btn = card.querySelector('[data-trip]');
    const id = btn ? btn.dataset.trip : '';
    const show = f === 'all' || (map[id] || []).includes(f);
    card.style.display = show ? '' : 'none';
  });
});

/* ====== МОДАЛКА ====== */
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');
const modalTitle = document.getElementById('modalTitle');

function openModal(title, html){
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  modal.classList.add('open');
  document.body.style.overflow='hidden';
}
function closeModal(){
  modal.classList.remove('open');
  document.body.style.overflow='';
}
window.closeModal = closeModal;

/* ====== СЧЁТЧИК ЗАЯВОК ====== */
function updateBadge(){
  const list = loadRequests();
  const badge = document.getElementById('requestsBadge');
  badge.textContent = String(list.length);
}

/* ====== РЕНДЕР «МОИ ЗАЯВКИ» ====== */
function renderRequestsModal(){
  const list = loadRequests();

  if(!list.length){
    return `
      <p class="requests-empty">
        Заявок пока нет. Выберите маршрут и заполните форму — заявка появится здесь.
      </p>`;
  }

  return list.map(r=>`
    <div class="request-item">
      <div class="request-item__head">
        <span>Заявка ${r.code} · ${r.loc}</span>
        <span>${r.createdAt}</span>
      </div>
      <p class="request-item__title">${r.title}</p>
      <p class="request-item__meta">
        ${r.loc} · ${r.price} · ${r.people} чел. · старт ${r.date}
      </p>
      <p class="request-item__meta">
        ${r.name} · контакт: ${r.contact}
      </p>
      ${r.notes ? `<div class="request-item__notes">${r.notes}</div>` : ''}
    </div>
  `).join('');
}

/* ====== ФОРМА ЗАЯВКИ ====== */
function renderBooking(trip){
  const t = trip || TRIPS[0];
  return `
    <div class="trip-badge">Оформление заявки</div>
    <h2>${t.title}</h2>
    <div class="trip-meta">${t.loc} · от ${t.price}</div>

    <h3 style="margin:20px 0 4px;font-size:16px">Проверка доступности по пунктам</h3>
    <ul class="checklist">
      <li><b>Транспорт</b><span>${t.transport}</span></li>
      <li><b>Проживание</b><span>${t.stay}</span></li>
      <li><b>Экскурсии</b><span>${t.tours}</span></li>
    </ul>

    <div class="form-grid">
      <div>
        <label>Как к вам обращаться</label>
        <input type="text" id="rfName" placeholder="Ваше имя" autocomplete="name">
      </div>
      <div>
        <label>Телефон или почта</label>
        <input type="text" id="rfContact" placeholder="Ваш телефон или e-mail" autocomplete="tel">
      </div>
      <div>
        <label>Дата старта</label>
        <input type="date" id="rfDate">
      </div>
      <div>
        <label>Человек</label>
        <input type="number" id="rfPeople" value="1" min="1" max="8">
      </div>
      <div class="full">
        <label>Что важно предусмотреть</label>
        <textarea id="rfNotes" placeholder="Например: ширина кресла 62 см, нужен сопровождающий на посадке, тихий номер вдали от лифта"></textarea>
      </div>
    </div>

    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="closeModal()">Закрыть</button>
      <button class="btn btn-primary" id="submitRequest" data-trip-id="${t.id}">Отправить заявку</button>
    </div>`;
}

/* ====== СОЗДАНИЕ ЗАЯВКИ ====== */
function generateCode(){
  return 'BB-' + Math.floor(1000 + Math.random()*9000);
}
function todayISO(){
  return new Date().toISOString().slice(0,10);
}

function createRequest(tripId, data){
  const trip = TRIPS.find(t=>t.id===tripId) || TRIPS[0];
  const list = loadRequests();
  const item = {
    code: generateCode(),
    tripId: trip.id,
    loc: trip.loc,
    title: trip.title,
    price: trip.price,
    name: data.name,
    contact: data.contact,
    date: data.date,
    people: data.people,
    notes: data.notes,
    createdAt: todayISO()
  };
  list.unshift(item);
  saveRequests(list);
  updateBadge();
  return item;
}

/* ====== ОБРАБОТЧИКИ ====== */
document.getElementById('openRequests').addEventListener('click', ()=>{
  openModal('Мои заявки', renderRequestsModal());
});

document.getElementById('openTour').addEventListener('click', ()=>{
  openModal('Оформление заявки', renderBooking(TRIPS[0]));
});

['openTourHow','openTourHotels','openTourFaq'].forEach(id=>{
  const btn = document.getElementById(id);
  if(btn) btn.addEventListener('click', ()=>{
    openModal('Оформление заявки', renderBooking(TRIPS[0]));
  });
});

document.getElementById('closeModal').addEventListener('click', closeModal);
modal.addEventListener('click', e=>{ if(e.target===modal) closeModal(); });
document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeModal(); });

document.addEventListener('click', e=>{
  const btn = e.target.closest('[data-trip]');
  if(!btn) return;
  const trip = TRIPS.find(t=>t.id===btn.dataset.trip);
  if(!trip) return;
  openModal('Оформление заявки', renderBooking(trip));
});

/* отправка формы */
document.addEventListener('click', e=>{
  const btn = e.target.closest('#submitRequest');
  if(!btn) return;

  const name = document.getElementById('rfName').value.trim();
  const contact = document.getElementById('rfContact').value.trim();
  const date = document.getElementById('rfDate').value;
  const people = parseInt(document.getElementById('rfPeople').value, 10) || 1;
  const notes = document.getElementById('rfNotes').value.trim();

  if(!name){
    alert('Пожалуйста, укажите, как к вам обращаться.');
    document.getElementById('rfName').focus();
    return;
  }
  if(!contact){
    alert('Пожалуйста, укажите телефон или e-mail для связи.');
    document.getElementById('rfContact').focus();
    return;
  }
  if(!date){
    alert('Пожалуйста, выберите дату старта.');
    document.getElementById('rfDate').focus();
    return;
  }

  createRequest(btn.dataset.tripId, {name, contact, date, people, notes});

  openModal('Мои заявки', `
    <p class="requests-empty" style="color:#1f5f4a;font-weight:600">
      Спасибо! Заявка отправлена. Мы свяжемся с вами в рабочее время.
    </p>
    ${renderRequestsModal()}
  `);
});

/* ====== СТАРТ ====== */
updateBadge();
initRoute();
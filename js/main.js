

const menuButton = document.querySelector('.menu-toggle');
const siteNav = document.getElementById('site-nav');

if (menuButton && siteNav) {
  const closeButton = siteNav.querySelector('.nav-close');
  const backdrop = document.querySelector('.nav-backdrop');
  const phoneWidth = window.matchMedia('(max-width: 37.5rem)');

  function setMenu(open) {
    menuButton.setAttribute('aria-expanded', open);
    siteNav.classList.toggle('is-open', open);
    // Stop the page behind the menu from scrolling while it's open
    document.documentElement.classList.toggle('menu-open', open);
    if (open) closeButton.focus();
  }

  function closeMenu() {
    if (!siteNav.classList.contains('is-open')) return;
    setMenu(false);
    menuButton.focus();
  }

  menuButton.addEventListener('click', function () {
    setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
  });
  closeButton.addEventListener('click', closeMenu);
  backdrop.addEventListener('click', closeMenu);
  siteNav.addEventListener('click', function (event) {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeMenu();
  });
  // Turning a phone sideways (or widening the window) swaps back to the
  // normal nav bar, so don't leave the page locked
  phoneWidth.addEventListener('change', function () {
    if (!phoneWidth.matches) setMenu(false);
  });
}


// 2. Thursday restock email (footer)
// There is no server, so instead of sending the form we show a thank-you.
const signupForm = document.querySelector('.signup');

if (signupForm) {
  signupForm.addEventListener('submit', function (event) {
    event.preventDefault();
    signupForm.querySelector('.signup-thanks').textContent = 'Thanks! See you on Thursday.';
    signupForm.reset();
  });
}


// novalidate disables the browser's pop-ups; fields are checked here and messages shown under each field.
// No server: a valid form shows a thank-you instead of sending.
const contactForm = document.getElementById('contact-form');

if (contactForm) {
  const contactChecks = {
    name: function (value) {
      if (!value) return 'Please enter your full name.';
      // shortcut: letters, spaces, hyphens, apostrophes and dots only; widen if a real name gets rejected
      if (!/^[\p{L}][\p{L}\s'.-]*$/u.test(value)) return 'Names can only use letters, spaces, hyphens and apostrophes.';
      if (value.split(/\s+/).length < 2) return 'Please enter your first and last name.';
      return '';
    },
    email: function (value) {
      if (!value) return 'Please enter your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'That doesn\'t look like an email address, like you@email.com.';
      return '';
    },
    method: function (value) {
      return value ? '' : 'Please choose how you\'d like us to reply.';
    },
    message: function (value) {
      if (!value) return 'Please write a message.';
      if (value.length < 10) return 'Please write at least 10 characters.';
      return '';
    }
  };

  function checkContactField(field) {
    const error = contactChecks[field.name](field.value.trim());
    document.getElementById(field.id + '-error').textContent = error;
    field.setAttribute('aria-invalid', error ? 'true' : 'false');
    return !error;
  }

  const contactFields = Array.from(contactForm.querySelectorAll('input, select, textarea'));
  const contactThanks = contactForm.querySelector('.contact-thanks');

  contactFields.forEach(function (field) {
    field.addEventListener('blur', function () { checkContactField(field); });
    field.addEventListener('input', function () {
      if (field.getAttribute('aria-invalid') === 'true') checkContactField(field);
    });
  });

  contactForm.addEventListener('submit', function (event) {
    event.preventDefault();
    contactThanks.textContent = '';
    // Check every field (no early exit) so all the messages show at once
    const firstBad = contactFields.filter(function (field) { return !checkContactField(field); })[0];
    if (firstBad) {
      firstBad.focus();
      return;
    }
    contactThanks.textContent = 'Thanks! We\'ve got your message and will reply soon.';
    contactForm.reset();
    contactFields.forEach(function (field) { field.removeAttribute('aria-invalid'); });
  });
}


// Basket items look like: { id: "frieren-01", title: "...", price: 11.99, cover: "images/...", qty: 1 }

function getBasket() {
  try {
    return JSON.parse(localStorage.getItem('basket')) || [];
  } catch (error) {
    return []; // storage is blocked or broken: start with an empty basket
  }
}

function saveBasket(basket) {
  try {
    localStorage.setItem('basket', JSON.stringify(basket));
  } catch (error) {
    // storage is blocked: the basket works on this page but won't be remembered
  }
  showBasketCount(basket);
}

function showBasketCount(basket) {
  let total = 0;
  basket.forEach(function (item) {
    total = total + item.qty;
  });
  document.querySelectorAll('.basket-count').forEach(function (counter) {
    counter.textContent = total;
  });
}

showBasketCount(getBasket());

const toast = document.createElement('p');
toast.className = 'toast';
toast.setAttribute('role', 'status');
document.body.appendChild(toast);
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove('is-visible');
  }, 2500);
}

function addToBasket(button) {
  let amount = 1;
  if (button.dataset.qtyInput) {
    amount = Number(document.getElementById(button.dataset.qtyInput).value) || 1;
  }

  const basket = getBasket();
  const existing = basket.find(function (item) {
    return item.id === button.dataset.id;
  });

  if (existing) {
    existing.qty = existing.qty + amount;
  } else {
    basket.push({
      id: button.dataset.id,
      title: button.dataset.title,
      price: Number(button.dataset.price),
      cover: button.dataset.cover,
      qty: amount
    });
  }

  saveBasket(basket);
  showToast('Added ' + button.dataset.title + ' to your basket');

  flashClass(button, 'is-added');
  document.querySelectorAll('.basket-count').forEach(function (counter) {
    flashClass(counter, 'is-bumped');
  });
}

function flashClass(element, className) {
  element.classList.add(className);
  setTimeout(function () {
    element.classList.remove(className);
  }, 1200);
}

document.addEventListener('click', function (event) {
  const button = event.target.closest('.js-add');
  if (button) {
    addToBasket(button);
  }
});


const slides = document.getElementById('slides');

if (slides) {
  document.querySelectorAll('.carousel-btn').forEach(function (button) {
    button.addEventListener('click', function () {
      const direction = Number(button.dataset.dir);
      const atStart = slides.scrollLeft < 5;
      const atEnd = slides.scrollLeft + slides.clientWidth > slides.scrollWidth - 5;

      if (direction === 1 && atEnd) {
        slides.scrollTo({ left: 0 });
      } else if (direction === -1 && atStart) {
        slides.scrollTo({ left: slides.scrollWidth });
      } else {
        slides.scrollBy({ left: direction * slides.clientWidth });
      }
    });
  });
}


const productGrid = document.getElementById('product-grid');

if (productGrid) {
  const params = new URLSearchParams(window.location.search);
  const cat = params.get('cat');

  if (CATEGORIES[cat]) {
    const label = CATEGORIES[cat];
    productGrid.innerHTML = '';
    BOOKS.forEach(function (item) {
      if (item.category === cat) productGrid.appendChild(productCard(item));
    });

    document.title = label + ' | Anime Haven';
    document.getElementById('page-heading').textContent = label;
    document.getElementById('breadcrumb-current').textContent = label;
    document.getElementById('format-filter').hidden = true;

    const items = BOOKS.filter(function (item) { return item.category === cat; });
    const genreFilter = document.getElementById('genre-filter');
    genreFilter.hidden = true;
    const typeFilter = choiceFieldset('Type', 'type', items.map(typeOf));
    const seriesFilter = choiceFieldset('Series', 'series', items.map(function (item) { return item.series; }));
    genreFilter.after(seriesFilter, typeFilter);

    // Blu-rays are all in stock, so a lone "In stock" box would do nothing
    const statuses = new Set(items.map(function (item) { return item.status; }));
    document.getElementById('availability-filter').hidden = statuses.size < 2;
    markNavLink(cat);
  }

  const products = Array.from(productGrid.querySelectorAll('.product'));
  const originalOrder = products.slice();

  const searchInput = document.getElementById('search');
  const query = (params.get('q') || '').toLowerCase();
  if (searchInput && params.get('q')) searchInput.value = params.get('q');

  const form = document.getElementById('filters');
  const resultCount = document.getElementById('result-count');
  const emptyState = document.getElementById('empty-state');
  const maxPriceInput = document.getElementById('max-price');
  const maxPriceOutput = form.querySelector('output');
  const deluxeOnly = document.getElementById('format-deluxe');
  if (params.get('format') === 'deluxe') deluxeOnly.checked = true;

  const prices = products.map(function (product) { return Number(product.dataset.price); });
  maxPriceInput.max = Math.ceil(Math.max(...prices));
  maxPriceInput.defaultValue = maxPriceInput.max;
  maxPriceInput.value = maxPriceInput.max;

  function matchesSearch(product) {
    if (!query) return true;
    const title = product.dataset.title.toLowerCase();
    const author = product.querySelector('.product-author').textContent.toLowerCase();
    return title.includes(query) || author.includes(query);
  }

  function applyFilters() {
    const checkedGenres = Array.from(form.querySelectorAll('input[name="genre"]:checked')).map(function (i) { return i.value; });
    const checkedStatus = Array.from(form.querySelectorAll('input[name="availability"]:checked')).map(function (i) { return i.value; });
    const checkedSeries = Array.from(form.querySelectorAll('input[name="series"]:checked')).map(function (i) { return i.value; });
    const checkedTypes = Array.from(form.querySelectorAll('input[name="type"]:checked')).map(function (i) { return i.value; });
    const maxPrice = Number(maxPriceInput.value);
    maxPriceOutput.textContent = '€' + maxPrice;

    let visible = 0;
    products.forEach(function (product) {
      const genres = product.dataset.genres.split(' ');
      const genreMatch = checkedGenres.length === 0 || checkedGenres.some(function (g) { return genres.includes(g); });
      const statusMatch = checkedStatus.length === 0 || checkedStatus.includes(product.dataset.status);
      const priceMatch = Number(product.dataset.price) <= maxPrice;
      const formatMatch = !deluxeOnly.checked || product.dataset.format === 'deluxe';
      const seriesMatch = checkedSeries.length === 0 || checkedSeries.includes(product.dataset.series);
      const typeMatch = checkedTypes.length === 0 || checkedTypes.includes(product.dataset.type);
      const show = genreMatch && statusMatch && priceMatch && formatMatch && seriesMatch && typeMatch && matchesSearch(product);
      product.hidden = !show;
      if (show) visible += 1;
    });

    resultCount.textContent = query
      ? 'Showing ' + visible + ' results for "' + params.get('q') + '"'
      : 'Showing ' + visible + ' of ' + products.length + (cat ? ' products' : ' titles');
    emptyState.hidden = visible !== 0;
  }

  form.addEventListener('input', applyFilters);
  form.addEventListener('change', applyFilters);
  // The reset button clears the form itself only after this event fires,
  // so wait a tick before recomputing which products should show.
  form.addEventListener('reset', function () {
    setTimeout(applyFilters, 0);
  });
  document.getElementById('empty-clear').addEventListener('click', function () {
    form.reset();
  });

  document.getElementById('sort').addEventListener('change', function (event) {
    let sorted = originalOrder;
    const by = event.target.value;
    if (by === 'newest') sorted = products.slice().sort(function (a, b) { return b.dataset.date.localeCompare(a.dataset.date); });
    else if (by === 'price-asc') sorted = products.slice().sort(function (a, b) { return a.dataset.price - b.dataset.price; });
    else if (by === 'price-desc') sorted = products.slice().sort(function (a, b) { return b.dataset.price - a.dataset.price; });
    else if (by === 'az') sorted = products.slice().sort(function (a, b) { return a.dataset.title.localeCompare(b.dataset.title); });
    sorted.forEach(function (product) { productGrid.appendChild(product); });
  });

  applyFilters();
}


const basketList = document.getElementById('basket-list');
const basketTemplate = document.getElementById('basket-row');

if (basketList && basketTemplate) {
  function renderBasket() {
    const basket = getBasket();
    const basketLayout = document.getElementById('basket-layout');
    const basketEmpty = document.getElementById('basket-empty');
    basketList.innerHTML = '';

    if (basket.length === 0) {
      basketLayout.hidden = true;
      basketEmpty.hidden = false;
      return;
    }
    basketLayout.hidden = false;
    basketEmpty.hidden = true;

    let subtotal = 0;
    let itemCount = 0;

    basket.forEach(function (item) {
      const row = basketTemplate.content.cloneNode(true);
      const li = row.querySelector('.basket-row');
      li.dataset.id = item.id;
      row.querySelector('.book img').src = item.cover;
      row.querySelector('.book').classList.toggle('is-goods', item.cover.includes('/products/'));
      row.querySelector('.basket-row-title').textContent = item.title;
      row.querySelector('.basket-row-price').textContent = '€' + item.price.toFixed(2) + ' each';
      row.querySelector('.qty-value').textContent = item.qty;
      row.querySelector('.basket-row-total').textContent = '€' + (item.price * item.qty).toFixed(2);
      row.querySelector('[data-action="decrease"] .visually-hidden').textContent = 'Remove one ' + item.title;
      row.querySelector('[data-action="increase"] .visually-hidden').textContent = 'Add one more ' + item.title;
      row.querySelector('.basket-remove .visually-hidden').textContent = ': ' + item.title;
      basketList.appendChild(row);

      subtotal += item.price * item.qty;
      itemCount += item.qty;
    });

    document.getElementById('summary-count').textContent = itemCount;
    document.getElementById('summary-subtotal').textContent = '€' + subtotal.toFixed(2);
    document.getElementById('summary-total').textContent = '€' + subtotal.toFixed(2);
  }

  basketList.addEventListener('click', function (event) {
    const button = event.target.closest('button');
    if (!button) return;
    const row = button.closest('.basket-row');
    let basket = getBasket();
    const item = basket.find(function (i) { return i.id === row.dataset.id; });
    if (!item) return;

    if (button.classList.contains('basket-remove')) {
      basket = basket.filter(function (i) { return i.id !== item.id; });
    } else if (button.dataset.action === 'increase') {
      item.qty += 1;
    } else if (button.dataset.action === 'decrease') {
      item.qty -= 1;
      if (item.qty <= 0) basket = basket.filter(function (i) { return i.id !== item.id; });
    }

    saveBasket(basket);
    renderBasket();
  });

  const checkoutButton = document.getElementById('checkout-btn');
  if (checkoutButton) {
    checkoutButton.addEventListener('click', function () {
      showToast('Checkout is switched off: this is a student project');
    });
  }

  // Refresh the list when a "Popular right now" book is added. Registered after the basket click
  // listener, so it runs once the book is saved.
  document.addEventListener('click', function (event) {
    if (event.target.closest('.js-add')) {
      renderBasket();
    }
  });

  renderBasket();
}


document.querySelectorAll('.reserve-btn').forEach(function (button) {
  button.addEventListener('click', function () {
    button.textContent = 'Spot saved, see you there';
    showToast('Spot saved for ' + button.dataset.event);
  });
});


// Lifting is CSS-only (:hover, :focus-visible), so a book can never get stuck in the air.
const shelf = document.querySelector('.shelf');

if (shelf) {
  function showInPreview(id) {
    const book = BOOKS.find(function (b) { return b.id === id; });
    const cover = 'images/covers/' + id + '.jpg';

    document.getElementById('preview-cover').src = cover;
    document.getElementById('preview-badge').textContent = book.isNew ? 'New this week' : 'On the shelf';
    document.getElementById('preview-title').textContent = book.title;
    document.getElementById('preview-author').textContent = book.authors;
    document.getElementById('preview-price').textContent = '€' + book.price.toFixed(2);
    document.getElementById('preview-link').href = 'product.html?id=' + id;

    const addButton = document.getElementById('preview-add');
    addButton.dataset.id = id;
    addButton.dataset.title = book.title;
    addButton.dataset.price = book.price;
    addButton.dataset.cover = cover;
  }

  shelf.querySelectorAll('[data-id]').forEach(function (item) {
    item.addEventListener('mouseenter', function () { showInPreview(item.dataset.id); });
    item.addEventListener('focus', function () { showInPreview(item.dataset.id); });
  });
}


const productPage = document.getElementById('product-page');

if (productPage) {
  const id = new URLSearchParams(window.location.search).get('id');
  const book = BOOKS.find(function (b) { return b.id === id; }) || BOOKS[0];
  const cover = imageFor(book);
  const isPreOrder = book.status === 'pre-order';

  function setText(elementId, text) {
    document.getElementById(elementId).textContent = text;
  }

  document.title = book.title + ' | Anime Haven';
  setText('breadcrumb-current', book.title);
  setText('product-title', book.title);
  setText('product-authors', 'By ' + book.authors);
  setText('product-price', '€' + book.price.toFixed(2));
  setText('product-description', book.description);

  if (book.category) {
    const categoryLink = document.getElementById('breadcrumb-category');
    categoryLink.textContent = CATEGORIES[book.category];
    categoryLink.href = 'manga.html?cat=' + book.category;
    markNavLink(book.category);
  }

  const specs = book.category
    ? [['Maker', book.authors], ['Type', book.type], ['Size', book.size], ['Product code', book.code || 'Not listed'], ['Series', book.series]]
    : [['Publisher', book.publisher], ['Format', book.format || 'Paperback'], ['Pages', book.pages || 'Not listed'], ['ISBN', book.isbn], ['Series', book.series + ', volume ' + book.volume]];
  const specList = document.getElementById('spec-list');
  specList.innerHTML = '';
  specs.forEach(function (spec) {
    const term = document.createElement('dt');
    term.textContent = spec[0];
    const detail = document.createElement('dd');
    detail.textContent = spec[1];
    specList.append(term, detail);
  });

  document.getElementById('product-cover').src = cover;
  document.getElementById('product-cover').alt = (book.category ? 'Photo of ' : 'Cover of ') + book.title;
  document.getElementById('product-cover').parentElement.classList.toggle('is-goods', Boolean(book.category));

  const badge = document.getElementById('product-badge');
  badge.textContent = isPreOrder ? 'Pre-order' : (book.isNew ? 'New this week' : 'In stock');
  badge.className = isPreOrder ? 'badge badge-sakura' : 'badge badge-sun';
  setText('product-stock', isPreOrder ? 'Due ' + book.due + '. Pre-order and we\'ll hold one for you.' : 'In stock in our Dublin 1 shop');

  const addButton = document.getElementById('product-add');
  addButton.textContent = isPreOrder ? 'Pre-order' : 'Add to basket';
  addButton.dataset.id = book.id;
  addButton.dataset.title = book.title;
  addButton.dataset.price = book.price;
  addButton.dataset.cover = cover;

  setText('product-note-text', book.note);
  document.getElementById('product-note').hidden = !book.note;

  fillRow('series-list', BOOKS.filter(function (b) {
    return b.series === book.series && b.id !== book.id;
  }));

  const alsoLike = [];
  BOOKS.forEach(function (b) {
    const sharesGenre = b.genres.some(function (g) { return book.genres.includes(g); });
    const seriesAlreadyIn = alsoLike.some(function (a) { return a.series === b.series; });
    if (b.series !== book.series && sharesGenre && !seriesAlreadyIn && alsoLike.length < 5) {
      alsoLike.push(b);
    }
  });
  fillRow('also-list', alsoLike);
}


const deluxeList = document.getElementById('deluxe-list');

if (deluxeList) {
  fillRow('deluxe-list', BOOKS.filter(function (b) { return b.format; }));
}


// 11. Product cards (used by blocks 5, 9 and 10)
// These are function declarations, so the blocks above can already call them:
// JavaScript reads every function declaration before it runs the file.

function markNavLink(cat) {
  document.querySelectorAll('.nav-list a[aria-current]').forEach(function (a) {
    a.removeAttribute('aria-current');
  });
  const navLink = document.querySelector('.nav-list a[href="manga.html?cat=' + cat + '"]');
  if (navLink) navLink.setAttribute('aria-current', 'page');
}

function imageFor(item) {
  if (item.category) {
    return 'images/products/' + item.id + '.jpg';
  }
  return 'images/covers/' + item.id + '.jpg';
}

// Type filter value: the type without the details after the comma ("Blu-ray + DVD, 2 discs" -> "Blu-ray + DVD")
function typeOf(item) {
  return item.type.split(',')[0];
}

// Returns an empty, hidden fieldset when there's only one value, since one checkbox wouldn't filter anything.
function choiceFieldset(legendText, name, values) {
  const fieldset = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.textContent = legendText;
  fieldset.appendChild(legend);

  const unique = Array.from(new Set(values)).sort(function (a, b) {
    return a.localeCompare(b, 'en', { ignorePunctuation: true }); // so [Oshi no Ko] files under O
  });
  unique.forEach(function (value, i) {
    const choice = document.createElement('div');
    choice.className = 'filter-choice';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = name + '-' + i;
    input.name = name;
    input.value = value;
    const label = document.createElement('label');
    label.htmlFor = input.id;
    label.textContent = value;
    choice.append(input, label);
    fieldset.appendChild(choice);
  });

  fieldset.hidden = unique.length < 2;
  return fieldset;
}

function productCard(b) {
  const card = document.getElementById('product-card').content.cloneNode(true);
  const li = card.querySelector('.product');
  const bCover = imageFor(b);
  const bPreOrder = b.status === 'pre-order';

  li.dataset.genres = b.genres.join(' ');
  li.dataset.status = b.status;
  li.dataset.price = b.price;
  li.dataset.title = b.title;
  li.dataset.date = b.date || '';
  li.dataset.series = b.series || '';
  li.dataset.type = b.category ? typeOf(b) : '';

  card.querySelector('.product-link').href = 'product.html?id=' + b.id;
  card.querySelector('.book').classList.toggle('is-goods', Boolean(b.category));
  card.querySelector('img').src = bCover;
  card.querySelector('.product-title').textContent = b.title;
  card.querySelector('.product-author').textContent = b.authors;
  card.querySelector('.product-price').textContent = '€' + b.price.toFixed(2) + (bPreOrder ? ', due ' + b.due : '');

  const cardBadge = card.querySelector('.badge');
  if (bPreOrder) {
    cardBadge.textContent = 'Pre-order';
    cardBadge.classList.add('badge-sakura');
  } else if (b.isNew) {
    cardBadge.textContent = 'New';
    cardBadge.classList.add('badge-sun');
  } else {
    cardBadge.remove();
  }

  const cardButton = card.querySelector('.js-add');
  cardButton.querySelector('.add-label').textContent = bPreOrder ? 'Pre-order' : 'Add to basket';
  cardButton.querySelector('.visually-hidden').textContent = ': ' + b.title;
  cardButton.dataset.id = b.id;
  cardButton.dataset.title = b.title;
  cardButton.dataset.price = b.price;
  cardButton.dataset.cover = bCover;
  return card;
}

function fillRow(listId, books) {
  const list = document.getElementById(listId);
  list.innerHTML = '';
  books.forEach(function (b) { list.appendChild(productCard(b)); });
  list.closest('section').hidden = books.length === 0;
}

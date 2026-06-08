import { CATEGORIES, CATEGORY_META, COURSES } from './data.js';

const DEBOUNCE_DELAY = 300;
const ANIMATION_DURATION = 250;
const INITIAL_VISIBLE = 9;

const state = {
  query: '',
  category: 'all',
  showAll: false,
};

const elements = {
  searchInput: document.getElementById('catalog-search'),
  filtersContainer: document.querySelector('.catalog__filters'),
  grid: document.querySelector('[data-catalog-grid]'),
  emptyState: document.querySelector('[data-catalog-empty]'),
  moreBlock: document.querySelector('[data-catalog-more]'),
  loadMoreBtn: document.querySelector('.load-more'),
};

const formatPrice = (value) => `$${value}`;

const debounce = (callback, delay) => {
  let timeoutId;

  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => callback(...args), delay);
  };
};

const isFiltering = () =>
  state.category !== 'all' || state.query.trim().length > 0;

const filterCourses = () =>
  COURSES.filter((course) => {
    const matchesCategory =
      state.category === 'all' || course.category === state.category;

    const normalizedQuery = state.query.trim().toLowerCase();
    const matchesQuery =
      !normalizedQuery || course.title.toLowerCase().includes(normalizedQuery);

    return matchesCategory && matchesQuery;
  });

const getVisibleCourses = (courses) => {
  if (isFiltering() || state.showAll) {
    return courses;
  }

  return courses.slice(0, INITIAL_VISIBLE);
};

const createCardElement = (course) => {
  const { label, modifier } = CATEGORY_META[course.category];
  const item = document.createElement('li');
  item.className = 'catalog__item card card--enter';
  item.dataset.id = String(course.id);

  item.innerHTML = `
    <div class="card__media">
      <img
        class="card__image"
        src="${course.image}"
        alt="${course.title}"
        loading="lazy"
        width="390"
        height="240"
      />
    </div>
    <div class="card__body">
      <span class="card__badge card__badge--${modifier}">${label}</span>
      <h2 class="card__title">${course.title}</h2>
      <div class="card__footer">
        <span class="card__price">${formatPrice(course.price)}</span>
        <span class="card__divider" aria-hidden="true"></span>
        <span class="card__author">by ${course.author}</span>
      </div>
    </div>
  `;

  return item;
};

const updateEmptyState = (count) => {
  elements.emptyState.classList.toggle('catalog__empty--hidden', count > 0);
  elements.grid.classList.toggle('catalog__grid--hidden', count === 0);
};

const updateLoadMore = (filteredCount, visibleCount) => {
  const shouldShow =
    !isFiltering() &&
    !state.showAll &&
    filteredCount > visibleCount &&
    visibleCount >= INITIAL_VISIBLE;

  elements.moreBlock.classList.toggle('catalog__more--hidden', !shouldShow);
};

const renderCards = (courses) => {
  const visibleCourses = getVisibleCourses(courses);
  elements.grid.replaceChildren(...visibleCourses.map(createCardElement));
  updateEmptyState(visibleCourses.length);
  updateLoadMore(courses.length, visibleCourses.length);
};

const appendNewCards = (courses) => {
  const visibleCourses = getVisibleCourses(courses);
  const existingIds = new Set(
    [...elements.grid.children].map((card) => card.dataset.id)
  );

  visibleCourses.forEach((course) => {
    if (!existingIds.has(String(course.id))) {
      elements.grid.append(createCardElement(course));
    }
  });

  updateLoadMore(courses.length, visibleCourses.length);
};

const animateCardsUpdate = (courses) => {
  const existingCards = [...elements.grid.children];
  const visibleCourses = getVisibleCourses(courses);
  const nextIds = new Set(visibleCourses.map(({ id }) => String(id)));

  existingCards.forEach((card) => {
    if (!nextIds.has(card.dataset.id)) {
      card.classList.remove('card--enter');
      card.classList.add('card--leave');
    }
  });

  window.setTimeout(() => {
    renderCards(courses);
  }, existingCards.length ? ANIMATION_DURATION : 0);
};

const applyFilters = () => {
  animateCardsUpdate(filterCourses());
};

const renderFilters = () => {
  elements.filtersContainer.replaceChildren(
    ...CATEGORIES.map(({ id, label, count }) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `filters__btn${
        state.category === id ? ' filters__btn--active' : ''
      }`;
      button.dataset.category = id;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', String(state.category === id));

      const labelEl = document.createElement('span');
      labelEl.className = 'filters__label';
      labelEl.textContent = label;

      const countEl = document.createElement('sup');
      countEl.className = 'filters__count';
      countEl.textContent = String(count);

      button.append(labelEl, countEl);

      button.addEventListener('click', () => {
        if (state.category === id) return;

        state.category = id;
        renderFilters();
        applyFilters();
      });

      return button;
    })
  );
};

const initSearch = () => {
  const handleSearch = debounce((event) => {
    state.query = event.target.value;
    applyFilters();
  }, DEBOUNCE_DELAY);

  elements.searchInput.addEventListener('input', handleSearch);
};

const initLoadMore = () => {
  elements.loadMoreBtn.addEventListener('click', () => {
    state.showAll = true;
    appendNewCards(filterCourses());
  });
};

const init = () => {
  renderFilters();
  renderCards(COURSES);
  initSearch();
  initLoadMore();
};

init();

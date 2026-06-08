**Стек:** HTML5 · Vanilla JavaScript · SCSS (BEM)

## Запуск

```bash
npm install
npm run build:css
npx serve .
```

## Реализовано

- Заголовок, фильтры с счётчиками, поиск, сетка карточек, Load more
- Живой поиск с debounce 300 ms
- Фильтрация по категориям с анимацией
- Резиновая адаптивность 320 px → 1920 px на `clamp()` и CSS Grid
- 17 mock-курсов (9 видимых + Load more)

## Структура

```
├── index.html
├── assets/
│   ├── fonts/          # Lato (self-hosted)
│   ├── icons/          # SVG-иконки
│   └── images/         # course-1…9.jpg
├── src/scss/           # BEM-стили
└── src/js/             # data.js + main.js
```

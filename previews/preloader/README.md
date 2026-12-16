# Медуша · Экран загрузки 0.2
Откройте index.html в браузере. Демонстрация повторяется.

## Подключение
Перенесите блок .medusha, loader.css, motion.js, loader.js и SVG в проект. Укажите пути к файлам. Исключите demo.js. После появления разметки вызовите в модуле

```js
const loader = createLoader(document.querySelector('.medusha'));
const results = await loader.waitFor([
  document.fonts.ready,
  ...Array.from(document.querySelectorAll('img[data-critical]'), img => img.decode())
]);
```

Отметьте data-critical только у изображений первого экрана без lazy loading. Добавьте промисы необходимых запросов. Полоса показывает долю завершённых задач по количеству, включая ошибки. Обработайте ошибки из results на странице. Не передавайте зависающие запросы без таймаута. Для ручных обновлений используйте loader.progress(доля) от 0 до 1 и loader.waitFor([]) для закрытия. При системном ограничении движения иллюстрации статичны.

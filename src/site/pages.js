const products = require('./products')

// Keep prepositions and short conjunctions with the next word. Apply only to
// visible copy so attributes, inline SVG and basket data keep their syntax.
const preposition = /(?<![\p{L}\p{N}-])(без|близ|в|вблизи|ввиду|вдоль|взамен|вместо|вне|внутри|во|возле|вокруг|вопреки|вслед|для|до|за|из|из-за|из-под|к|ко|кроме|меж|между|мимо|на|над|надо|накануне|наперекор|наподобие|напротив|насчёт|невзирая на|несмотря на|о|об|обо|около|от|ото|перед|передо|по|под|подо|позади|помимо|поперёк|после|посреди|при|про|против|ради|с|сверх|сквозь|со|среди|у|через|чрез|и|а|но|да|не|ни)[ \t\r\n]+(?=[\p{L}\p{N}«„“])/giu
const keepWithNextWord = (text) => text.replace(preposition, '$1\u00a0')

function polishTypography(html) {
  const markup = /<!--[\s\S]*?-->|<(script|style|svg|title)\b[^>]*>[\s\S]*?<\/\1\s*>|<(?:[^<>"']|"[^"]*"|'[^']*')+>/gi
  let end = 0
  let result = ''
  for (const tag of html.matchAll(markup)) {
    result += keepWithNextWord(html.slice(end, tag.index)) + tag[0]
    end = tag.index + tag[0].length
  }
  return result + keepWithNextWord(html.slice(end))
}

const link = (id, text) => `<a href="${id}.html">${text}</a>`
const pic = (name, alt = '') =>
  `<img src="${name.includes('/') ? name : 'media/' + name + '.webp'}" alt="${alt}">`
const icon = (name) => pic('media/' + name + '.svg')
const stories = { history: 'История', craft: 'Ремесло', tours: 'Экскурсии' }
const links = Object.entries(stories)
  .map(([id, title]) => link(id, title))
  .join('')
const catalog = link('catalog', 'Каталог')
const contacts = '<a href="#contacts">Контакты</a>'
const nav = `<nav aria-label="Основное меню">${link('index', pic('assets/mark.svg', 'Медуша'))}
${catalog}<details class="more"><summary>Больше, чем мёд<img class="wing" src="assets/bee.svg" alt=""></summary><div>${Object.entries(
  stories,
)
  .map(([id, name], i) => link(id, name + icon(['book', 'cutlery', 'hive'][i])))
  .join('')}</div></details>${contacts}
<button id="cart" aria-label="Корзина">${icon('basket')}</button><button class="burger" aria-label="Меню" aria-expanded="false">☰</button>
<aside hidden><button aria-label="Закрыть меню">×</button><strong>Меню ${icon('bee')}</strong>${catalog}${links}${contacts}</aside></nav>`
const card = (p) =>
  link(
    p.id,
    `${pic(p.id, p.title)}<h3>${p.title}</h3>От ${p.price === 299 ? 250 : p.price} ₽`,
  )
const cards = (items) => items.map(card).join('')
const accordion = (q, a) =>
  `<details name="answer"><summary>${q}</summary><p>${a}</p></details>`
function product(p) {
  const galleries = {
    gold: ['gold-light', 'gold-table'],
    floral: ['beekeeper', 'assets/meadow.webp'],
    wild: ['catalog', 'assets/wild.webp'],
    perga: ['perga-origin', 'perga-pick'],
    propolis: ['bees', 'propolis-pick'],
    comb: ['comb-pick', 'bees'],
  }
  const photos = [p.id, ...galleries[p.id]]
  const origin = { propolis: 'bees', floral: 'flower' }[p.id] || p.id + '-origin'
  const harvestPhoto = p.id === 'floral' ? 'berry' : p.id + '-pick'
  return `<section class="product"><div class="gallery">
 <button class="next" aria-label="Следующее фото">${pic(p.id, p.title)}</button>
 <div>${photos.map((src, i) => `<button aria-label="Фото ${i + 1}" aria-pressed="${!i}">${pic(src)}</button>`).join('')}</div></div>
 <div class="info" data-product="${p.id}"><h1 data-up>${p.title}</h1><b>${p.price} ₽</b><p>${p.description}</p>
 <div>Вес <span>${p.weight}</span></div>
 <div>Количество <span><button aria-label="Уменьшить">−</button><output>1</output><button aria-label="Увеличить">+</button></span></div>
 <button class="pill add" data-id="${p.id}">Добавить в корзину</button><small>! Доставка в течение 1–3 дней</small>
 ${accordion('Пищевая ценность продукта', 'Данные для конкретной партии уточняйте по маркировке на упаковке.')}
 <section data-up><h2>${p.origin}</h2>${pic(origin, p.origin)}<p>${p.place}</p></section>
 <section data-up><h2>Ручная сборка</h2><p>${p.harvest}</p>${pic(harvestPhoto, 'Ручная сборка')}</section>
 <h2>Часто задаваемые<br> вопросы ${pic('assets/loop.svg')}</h2>${p.questions.map(([q, a]) => accordion(q, a)).join('')}</div></section>
 <section class="related"><h2>Угоститесь другими товарами</h2><div>${cards(products.filter((x) => x !== p).slice(0, 4))}</div></section>`
}
const store = `<section class="store"><h1>${pic('catalog')}<span>Каталог</span></h1><h2 data-up>То, что вы любите ${pic('assets/heart.svg')}</h2><div class="shelf">${cards(products)}${icon('teapot')}${icon('mug')}${icon('hive')}</div></section>
<section class="gift"><div><h2>Подарочный набор</h2>От 599 ₽<p>Соберите подарочный набор из 2 видов продуктов для своих близких</p><a class="pill" href="#contacts">Обсудить набор</a></div>${pic('gift', 'Подарочный набор')}</section>`
const intro = (id, sub, photo, mark) =>
  `<section class="intro"><h1 data-up>${stories[id]} ${icon(mark)}</h1><p data-up>${sub}</p>${pic(photo, stories[id])}</section>`
const onward = (id, img) =>
  `<section class="onward"><h2>История <span>продолжается</span></h2>${link('catalog', pic('floral') + '<span>Каталог</span>')}${link(id, pic(img) + '<span>' + stories[id] + '</span>')}</section>`
const meadow = 'assets/meadow.webp',
  worker = 'assets/natalia.webp',
  harvest = 'assets/harvest.webp'
const memory = (kind, text, caption, photo, inset, decoration) => `
<section class="memory ${kind}">
  <div data-up>
    ${kind === 'heritage' ? '<h2>Семья<br>' + pic('assets/petals.svg') + ' и преемственность</h2>' : ''}
    <p>${text}</p>
    <small>${pic('assets/quote-bee.svg')}${caption}</small>
  </div>
  ${pic(photo)}${pic(inset)}
  <span>${decoration}</span>
</section>`
const milestone = (year, photo, inset, text, extra = '') => `
<section class="milestone" data-year="${year}">
  <small>${year}</small>
  <h2 data-up>${year}</h2>
  ${pic(photo)}${pic(inset)}
  <p>${text}</p>${extra}
</section>`
const history =
  intro(
    'history',
    'Семейное дело, которое выросло из любви к пасеке, месту и желанию передавать это дальше.',
    'family',
    'book',
  ) +
  memory(
    'heritage',
    'Для нас пасека — больше, чем семейное дело. Это история, которая началась с любви к своему труду и продолжается благодаря заботе друг о друге. Мы бережно сохраняем опыт старших, передаём знания следующим поколениям и верим, что самое ценное рождается там, где в каждое дело вкладывают душу.',
    'Наши ценности',
    'comb-pick',
    meadow,
    '',
  ) +
  milestone(
    '1970',
    'home',
    'archive',
    'Каждое лето — к деду. Там были пчёлы, был старый погреб где хранили мёд. В семье его так и называли — медуша. Запах воска и дерева, тишина и гул улья — это осталось на всю жизнь.',
    icon('hive') + pic('laundry'),
  ) +
  milestone(
    '1980',
    'old',
    'country-road',
    'Многое забылось со временем. Как именно открывали улей, что говорил дед, какие слова использовал. Но ощущения остались — тепло летнего дня, запах воска, гул который успокаивает, а не пугает. Это не забывается.',
  ) +
  memory(
    'founder',
    '«Когда я начинал заниматься пчёлами, то и не думал, что однажды это станет делом всей нашей семьи. Просто любил природу, любил работать своими руками и видеть результат своего труда».',
    'Юрий, основатель семейного дела',
    'opening',
    'comb-pick',
    pic('assets/mark.svg'),
  ) +
  `<section class="first-hives">
    <h2 data-up>2014</h2>
    ${pic('assets/clover.webp', 'Деревянный улей на семейной пасеке')}
    <small aria-hidden="true">2014</small>
    <p>Спустя годы появились собственные ульи. Первые пчелосемьи, первый урожай, первые покупатели — всё как у деда, только теперь своё.</p>
    ${icon('bee')}
  </section>` +
  milestone(
    '2020',
    meadow,
    'tubs',
    'Пасека разрослась. Мёд из разнотравья, золотарника, соты, перга, прополис.',
    '<p>Появляются постоянные покупатели, которые знают, откуда продукт.</p>',
  ) +
  milestone(
    'Сегодня',
    'smoke',
    'hives',
    '10 ульев, Борский лес, Нижегородская область. Название нашлось само — оно уже было. То самое слово из детства, из дедовского погреба. «Медуша» — так называли место где хранился мёд. Мы продолжаем держать слово и сохранять традицию',
    pic('honey-sun'),
  ) +
  memory(
    'family',
    '«Мне всегда хотелось, чтобы всё было сделано с душой и на совесть. Чтобы за каждой баночкой мёда стоял не просто наш труд, а частичка тепла, которое мы храним в семье и хотим передать другим»',
    'Елена, мама «Медуши»',
    worker,
    meadow,
    icon('mug') + icon('teapot'),
  ) +
  onward('craft', 'craft')
const craftPanel = (text, photos, drawing, light = false) => `
  <section class="craft-panel${light ? ' light' : ''}">
    ${photos.map(([photo, caption]) => `
      <figure data-up>${pic(photo, caption)}<figcaption>${caption}</figcaption></figure>
    `).join('')}
    <p data-up>${text}</p>
    ${pic(drawing)}
  </section>`

const craft = `<div class="craft-page">
  <section class="intro">
    <h1 data-up>Ремесло ${pic('assets/quote-hive.svg')}</h1>
    <p data-up>О том, как мы заботимся о пчёлах, собираем мёд и сохраняем качество натурального продукта.</p>
    ${pic('craft', 'Пчеловод с дымарём')}
  </section>
  <section class="memory landscape">
    <div data-up>
      <h2>Место, которое <span>${icon('bee')} становится вкусом</span></h2>
      <p>Вкус нашего мёда начинается не в банке, а вокруг пасеки. Кипрей, малинник, донник и луговое разнотравье цветут здесь в своё время и каждый сезон создают немного другой медовый рисунок. Мы не стремимся сделать вкус одинаковым из года в год — наоборот, сохраняем то, что дала природа именно этому месту и этому лету.</p>
      <small>${pic('assets/quote-bee.svg')}Особенности нашего продукта</small>
    </div>
    ${pic('gold-pick', 'Работа на пасеке')}${pic(meadow)}
  </section>
  ${craftPanel('Мы не задаём мёду вкус заранее. Его определяют растения, погода и время цветения. Поэтому каждый сбор становится отражением конкретного сезона — живым и немного непредсказуемым.', [
    ['flower', 'Кипрей — один из летних медоносов нашей пасеки'],
    ['berry', 'Малинник рядом с пасекой'],
    ['wild-pick', 'Донник и луговое разнотравье'],
  ], 'assets/flower.svg')}
  <section class="manual">
    <h2 data-up>Минимум между <span>сотой и банкой ${pic('assets/heart.svg')}</span></h2>
    <div><p>Большая часть работы на пасеке делается руками: осмотр ульев, уход за пчёлами, снятие рамок, подготовка к откачке и фасовка. Созревший мёд извлекаем из сот в медогонке — без сложной переработки и лишних вмешательств. После откачки остаётся только бережно собрать его и подготовить к упаковке.</p>${pic('perga-origin','Пчёлы на рамке')}</div>
    ${pic('smoke','Дымарь рядом с ульем')}
  </section>
  ${memory('founder', 'Для нас ручная работа — не декоративный образ ремесла, а способ оставаться рядом с продуктом на каждом этапе. Мы видим, как созревает мёд, сами собираем его и сами отвечаем за то, каким он попадёт к вам.', 'Юрий, основатель семейного дела', 'opening', 'comb-pick', pic('assets/mark.svg'))}
  <section class="collect">
    ${pic('bees','Пчёлы на сотах')}
    <div><h2>Сбор мёда<br>из сот</h2>${icon('bee')}<p>Медогонка помогает бережно извлечь мёд из сот, не разрушая их. Благодаря вращению рамок мёд отделяется под действием центробежной силы, стекает по стенкам бака и собирается на дне.</p></div>
  </section>
  ${craftPanel('Чистота для нас — такая же часть производства, как уход за пчёлами или сбор мёда. Перед фасовкой мы тщательно подготавливаем и обрабатываем тару и следим за чистотой оборудования и рабочего пространства. Мёд попадает в банку только после того, как всё готово к упаковке.', [
    ['tubs', 'Каждую банку подготавливаем к фасовке заранее'],
    ['extractor', 'После работы оборудование очищается и подготавливается к следующему этапу'],
    ['honey-detail', 'Надёжно закрываем'],
  ], 'assets/mark.svg', true)}
  <section class="gift yellow">
    <div><h2>При получении<span>вы держите ${pic('assets/petals.svg')} не товар,</span><span>а целую историю ${icon('book')}</span></h2>
    <p>В каждой банке сходятся место, сезон и ручная работа семьи: растения вокруг пасеки, дни ухода за пчёлами, рамки с созревшим мёдом, откачка и аккуратная фасовка. Нам важно, чтобы за готовым продуктом всегда можно было увидеть его происхождение — понять, где и как он появился и кто отвечал за него на каждом этапе.</p>
    <a class="pill" href="catalog.html">Перейти в каталог</a></div>
    ${pic('assets/wild.webp','Мёд разнотравье')}
  </section>
  ${onward('tours', harvest)}
</div>`
const tourRequest = id => `
  <form class="tour-request">
    <label for="${id}">Оставьте свой номер телефона для записи на экскурсию*</label>
    <input id="${id}" type="tel" inputmode="tel" autocomplete="tel" required
      placeholder="+7 (___) ___-__-__" pattern="[+]7 [(][0-9]{3}[)] [0-9]{3}-[0-9]{2}-[0-9]{2}"
      title="Введите номер в формате +7 (999) 999-99-99">
    <button class="pill">Отправить</button>
  </form>`

const tours = `<div class="tours-page">
  ${intro('tours', 'Возможность приехать на пасеку, увидеть ремесло изнутри и попробовать мёд там, где он рождается.', harvest, 'hive')}
  <section class="memory landscape">
    <div data-up>
      <h2>Знакомство <span>${pic('assets/flower.svg')} своими глазами</span></h2>
      <p>Пасека для нас — не место, которое хочется прятать за красивой этикеткой. Мы хотим показывать, откуда появляется мёд, как устроена жизнь пчелиной семьи и сколько внимания стоит за каждой банкой. Поэтому приглашаем познакомиться с «Медушей» там, где всё начинается: среди ульев, трав и лесов Борского района.</p>
      <small>${pic('assets/quote-bee.svg')}Наши ценности</small>
    </div>
    ${pic(meadow, 'Ульи на лугу')}${pic('smoke','Дымарь')}
  </section>
  ${craftPanel('Покажем, как устроена пасека изнутри: познакомим с ульями, расскажем о жизни пчелиной семьи, сезонных работах и пути мёда — от цветущего поля до банки.', [
    ['frames', 'Изучение устройства производства'],
    ['pour', 'Дегустация мёда'],
    [meadow, 'Прогулка на свежем воздухе'],
  ], 'media/bee.svg')}
  ${memory('tasting', 'Попробуем мёд вместе и расскажем, как место, сезон и растения влияют на его вкус, аромат и цвет. Это возможность познакомиться с продуктом не только как со сладостью, но и как с отражением конкретной местности.', 'Дегустация — обязательная часть программы', 'perga-origin', 'jar', pic('assets/mark.svg'))}
  <section class="visitors">
    <h2 data-up>Фотографии наших <span>посетителей ${pic('assets/heart.svg')}</span></h2>
    <div>${['tour0', 'tour1', 'tour2', 'tour3'].map((x) => pic(x)).join('')}</div>
  </section>
  <section class="safety">
    ${pic('safety', 'Гости пасеки в защитных костюмах')}
    <div><h2 data-up>Ваша безопасность<br>— самое главное</h2>
      <p>Перед посещением пасеки мы выдаём защитные костюмы и рассказываем, как вести себя рядом с пчёлами, чтобы снизить риск укусов.</p>
      <p>На случай острой аллергической реакции у нас есть необходимое средство для экстренной помощи, однако посетителям с известной аллергией на укусы пчёл важно заранее сообщить об этом.</p>
    </div>
    ${icon('bee')}
  </section>
  <section class="booking">
    <h2 data-up>Экскурсия на пасеку</h2>
    <mark>! Обратите внимание. Посещение пасеки происходит в период с мая по октябрь.</mark>
    ${tourRequest('tour-phone')}
    ${icon('hive')}
  </section>
  ${onward('history', 'couple')}
</div>`
module.exports = (source) => {
  const footer = source
    .match(/<footer[\s\S]*?<\/dialog>/)[0]
    .replace('href="#top"', 'href="index.html"')
    .replace(
      /<div><a href="#about".*?<\/div>/,
      tourRequest('footer-phone') + '<div>' + catalog + links + '</div>',
    )
    .replace('href="#catalog"', 'href="catalog.html"')
    .replace(
      '<img src="assets/vk.webp" alt="ВКонтакте">',
      '<a href="https://vk.ru/club240701596" target="_blank" rel="noopener noreferrer" aria-label="Медуша во ВКонтакте"><img src="assets/vk.webp" alt=""></a>',
    )
    .replace('<dialog>', '<dialog id="basket" aria-label="Корзина">')
    .replace('</h2><a href="catalog.html"', `</h2>
      <form id="checkout" hidden>
        <label><input type="checkbox" required autocomplete="off">
          <span>Я даю согласие на обработку персональных данных для оформления заказа</span>
        </label>
        <button class="pill" disabled>Оформить заказ</button>
      </form>
      <a href="catalog.html"`)
  const confirmation = (id, message, note) => `<dialog class="confirmation" id="${id}-confirmation" aria-labelledby="${id}-thanks" aria-describedby="${id}-mode">
    ${icon('bee')}
    <p class="thanks" id="${id}-thanks">${message}</p>
    <p class="mode" id="${id}-mode">Тестовый режим. ${note}</p>
    <form method="dialog"><button class="pill" autofocus>Закрыть</button></form>
  </dialog>`
  const messages = confirmation('tour', 'Спасибо за заявку. Совсем скоро мы свяжемся с вами', 'Номер не отправлен.') +
    confirmation('order', 'Благодарим за оформление заказа. В ближайшее время мы свяжемся с вами, чтобы его подтвердить', 'Заказ не отправлен.')
  const scripts = `${messages}<script type="application/json" id="items">${JSON.stringify(products.map(({ id, title, price, weight }) => ({ id, title: keepWithNextWord(title), price, weight })))}</script><script src="shop.js"></script>`
  const faq = source.match(/<section id="faq"[\s\S]*?<\/section>/)[0]
  function page(title, body) {
    return `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} — Медуша</title><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="site.css"><body class="inside">${nav}<main>${body}</main>${footer}${scripts}</body></html>`
  }
  let index = source
    .replace('<body', '<link rel="stylesheet" href="site.css"><body')
    .replace(/<nav>[\s\S]*?<\/nav>/, nav)
    .replace(/<footer[\s\S]*?<\/dialog>/, footer)
    .replace('src="assets/floral.webp"', 'src="media/floral.webp"')
    .replace('#catalog', 'catalog.html')
    .replace('#craft', 'craft.html')
    .replace('#vision', 'history.html')
    .replace('</body>', scripts + '</body>')
  for (const id of ['wild', 'floral'])
    index = index.replace(
      new RegExp('(<figcaption data-up>)([^<]+)(</figcaption>)'),
      (m, a, b, c) => a + link(id, b) + c,
    )
  const pages = { index, catalog: page('Каталог', store + faq) }
  for (const [id, body] of Object.entries({ history, craft, tours }))
    pages[id] = page(stories[id], body)
  for (const p of products) pages[p.id] = page(p.title, product(p))
  return Object.fromEntries(
    Object.entries(pages).map(([name, html]) => [name, optimizeMedia(polishTypography(html), name)]),
  )
}

// Retain the original for large displays. The dimensions also reserve space
// for photos before decoding without overriding the layout's CSS crops.
function optimizeMedia(html, name) {
  const dimensions = require('./dimensions.json')
  let preload = ''
  const product = products.some(p => p.id === name)
  const result = html
    .replace(/<script src=/g, '<script defer src=')
    .replace(/<img\b[^>]*src="([^"]+\.svg)"[^>]*>/g, (tag, src) => {
      if (tag.includes('data-critical') || tag.includes('data-src')) return tag
      return tag.replace('<img ', '<img loading="lazy" decoding="async" ')
    })
    .replace('<link rel="stylesheet"', '<link rel="preload" href="assets/FiraMono-Regular.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet"')
    .replace('srcset="assets/floral.webp"', 'srcset="assets/compact/assets-floral.webp"')
    .replace(/<img\b[^>]*src="((?:assets|media)\/[^"]+\.webp)"[^>]*>/g, (tag, src) => {
      const hero = !preload
      const size = dimensions[src]
      const small = 'compact/' + src.replace('/', '-')
      const width = dimensions[small]?.[0]
      const attrs = []
      if (hero) {
        if (!tag.includes('fetchpriority')) attrs.push('fetchpriority="high"')
      } else {
        attrs.push('loading="lazy"')
        if (!tag.includes('fetchpriority')) attrs.push('fetchpriority="low"')
        if (!tag.includes('decoding')) attrs.push('decoding="async"')
      }
      if (size && !tag.includes('width=')) attrs.push('width="' + size[0] + '" height="' + size[1] + '"')
      if (width && size && width < size[0]) {
        const slot = hero && !product ? '100vw' : product && hero
          ? '(max-width: 760px) 90vw, 48vw' : '(max-width: 760px) 76vw, 34vw'
        attrs.push('srcset="assets/' + small + ' ' + width + 'w, ' + src + ' ' + size[0] + 'w"')
        attrs.push('sizes="' + slot + '"')
      }
      if (hero) {
        const responsive = attrs.filter(a => /^(srcset|sizes)=/.test(a)).map(a => 'image' + a)
        preload = '<link rel="preload" as="image" fetchpriority="high" href="' + src + '" ' + responsive.join(' ') + '>'
      }
      return tag.replace('<img ', '<img ' + attrs.join(' ') + ' ')
    })
  return result.replace('</title>', '</title>' + preload)
}

;(() => {
  const $ = (s) => document.querySelector(s)
  const menu = $('aside'),
    more = $('.more'),
    toggle = $('.burger')
  function openMenu(open) {
    menu.hidden = !open
    toggle.setAttribute('aria-expanded', open)
    if (open) menu.querySelector('button').focus()
  }
  toggle.onclick = () => openMenu(menu.hidden)
  menu.onclick = () => openMenu(false)
  document.addEventListener('click', (e) => {
    if (!more.contains(e.target)) more.open = false
    if (!menu.contains(e.target) && !toggle.contains(e.target)) openMenu(false)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      more.open = false
      if (!menu.hidden) {
        openMenu(false)
        toggle.focus()
      }
    }
  })
  if ($('.inside')) {
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('show')
          observer.unobserve(entry.target)
        }
      }),
    )
    document.querySelectorAll('[data-up]').forEach((x) => observer.observe(x))
    document.querySelectorAll('#faq button').forEach(
      (button) =>
        (button.onclick = () => {
          const open = button.getAttribute('aria-expanded') === 'true'
          document
            .querySelectorAll('#faq button')
            .forEach((b) =>
              b.setAttribute('aria-expanded', b === button && !open),
            )
        }),
    )
  }
  const products = JSON.parse($('#items').textContent)
  let basket = {}
  try {
    basket = JSON.parse(localStorage.getItem('medusha-cart')) || {}
  } catch {}
  const dialog = $('dialog')
  function render() {
    let sum = 0
    dialog.querySelectorAll('p').forEach((p) => p.remove())
    for (const p of products) {
      const n = basket[p.id]
      if (!Number.isSafeInteger(n) || n < 1) continue
      sum += n * p.price
      const line = document.createElement('p')
      line.textContent =
        p.title + ' · ' + p.weight + ' × ' + n + ' — ' + p.price * n + ' ₽ '
      const remove = document.createElement('button')
      remove.textContent = 'Удалить'
      remove.onclick = () => {
        delete basket[p.id]
        save()
      }
      line.append(remove)
      dialog.querySelector('a').before(line)
    }
    dialog.querySelector('h2').textContent = sum
      ? 'Корзина · ' + sum + ' ₽'
      : 'Корзина пуста'
    $('#cart').classList.toggle('filled', sum > 0)
  }
  function save() {
    try {
      localStorage.setItem('medusha-cart', JSON.stringify(basket))
    } catch {}
    render()
  }
  render()
  $('#cart').onclick = () => dialog.showModal()
  if ($('.gallery')) {
    let current = 0
    const buttons = [...document.querySelectorAll('.gallery div button')]
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          current = i
          $('.next img').src = b.firstElementChild.src
          buttons.forEach((item) =>
            item.setAttribute('aria-pressed', item === b),
          )
        }),
    )
    $('.next').onclick = () => buttons[(current + 1) % buttons.length].click()
    const count = $('output')
    document
      .querySelectorAll('.info span button')
      .forEach(
        (b, i) =>
          (b.onclick = () =>
            (count.value = Math.max(1, Number(count.value) + (i ? 1 : -1)))),
      )
    $('.add').onclick = (e) => {
      const id = e.currentTarget.dataset.id
      basket[id] = (basket[id] || 0) + Number(count.value)
      save()
      dialog.showModal()
    }
  }
  if ($('.booking form'))
    $('.booking form').onsubmit = (e) => {
      e.preventDefault()
      const form = e.target
      if (!form.querySelector('p'))
        form.insertAdjacentHTML(
          'beforeend',
          '<p role="status">Заявка не отправлена. Онлайн-запись пока не подключена.</p>',
        )
    }
})()
if (document.querySelector('.rail')) {
  const track = document.querySelector('.rail')
  document.querySelectorAll('.carousel button').forEach((button, i) => {
    const slide = button.onclick
    button.onclick = () => {
      if (!matchMedia('(max-width:1100px)').matches) return slide()
      if (i) track.append(track.firstElementChild)
      else track.prepend(track.lastElementChild)
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        track.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 420 })
    }
  })
}

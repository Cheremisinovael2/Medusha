;(() => {
  const $ = (s) => document.querySelector(s)
  const menu = $('aside'),
    more = $('.more'),
    toggle = $('.burger')
  const nav = $('nav')
  const desktop = matchMedia('(min-width: 1101px) and (hover: hover) and (pointer: fine)')
  const mobile = matchMedia('(max-width: 760px)')
  let pointerY = Infinity
  let navHeight = nav.offsetHeight
  let scheduled = false
  function scheduleNav() {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(() => {
      scheduled = false
      updateNav()
    })
  }

  function updateNav() {
    const scrolled = window.scrollY > 1
    nav.classList.toggle('scrolled', scrolled)
    const reveal = desktop.matches && pointerY <= navHeight
    nav.classList.toggle('revealed', reveal)
  }

  function trackPointer(event) {
    if (!desktop.matches || event.pointerType === 'touch') return
    const crossed = (pointerY <= navHeight) !== (event.clientY <= navHeight)
    pointerY = event.clientY
    if (crossed) scheduleNav()
  }

  window.addEventListener('scroll', scheduleNav, { passive: true })
  window.addEventListener('pageshow', updateNav)
  document.addEventListener('pointermove', trackPointer, { passive: true })
  document.documentElement.addEventListener('pointerleave', () => {
    pointerY = Infinity
    updateNav()
  })
  function measureNav() {
    navHeight = nav.offsetHeight
    const height = desktop.matches ? 0 : navHeight
    document.documentElement.style.setProperty('--pinned-nav', height + 'px')
    updateNav()
  }
  new ResizeObserver(measureNav).observe(nav)
  desktop.addEventListener('change', measureNav)
  mobile.addEventListener('change', () => {
    openMenu(false)
    more.open = false
  })
  updateNav()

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
  const dialog = $('#basket')
  const checkout = $('#checkout')
  const consent = checkout.querySelector('input')
  const orderButton = checkout.querySelector('button')

  function resetConsent() {
    consent.checked = false
    orderButton.disabled = true
  }
  consent.onchange = () => {
    orderButton.disabled = !consent.checked
  }
  dialog.addEventListener('close', resetConsent)
  checkout.onsubmit = (event) => {
    event.preventDefault()
    if (checkout.hidden || !consent.checked) return
    dialog.close()
    $('#order-confirmation').showModal()
  }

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
      checkout.before(line)
    }
    dialog.querySelector('h2').textContent = sum
      ? 'Корзина · ' + sum + ' ₽'
      : 'Корзина пуста'
    checkout.hidden = sum === 0
    resetConsent()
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
          const photo = $('.next img')
          photo.srcset = b.firstElementChild.srcset
          photo.src = b.firstElementChild.src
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
  function setupPhone(form) {
    const input = form.querySelector('input')
    const digits = (text) => text.replace(/\D/g, '')
    const format = (number) => {
      if (!number) return ''
      let result = '+7 (' + number.slice(0, 3)
      if (number.length > 3) result += ') ' + number.slice(3, 6)
      if (number.length > 6) result += '-' + number.slice(6, 8)
      if (number.length > 8) result += '-' + number.slice(8)
      return result
    }

    function update() {
      const raw = input.value
      let number = digits(raw)
      let cursor = digits(raw.slice(0, input.selectionStart)).length
      if (raw.startsWith('+7')) {
        number = number.slice(1)
        cursor--
      }
      if (number.length === 11 && /^[78]/.test(number)) {
        number = number.slice(1)
        cursor--
      }
      number = number.slice(0, 10)
      input.value = format(number)
      const position =
        cursor <= 0
          ? Math.min(4, input.value.length)
          : format(number.slice(0, cursor)).length
      input.setSelectionRange(position, position)
      input.setCustomValidity(
        number.length && number.length < 10 ? 'Введите номер полностью' : '',
      )
    }

    input.addEventListener('beforeinput', (event) => {
      if (!event.cancelable || input.selectionStart !== input.selectionEnd)
        return
      const start = input.selectionStart
      if (event.inputType === 'deleteContentBackward') {
        event.preventDefault()
        if (start <= 4) return
        const index = input.value.slice(0, start).search(/\d\D*$/)
        input.setRangeText('', index, start, 'start')
        update()
      } else if (event.inputType === 'deleteContentForward') {
        event.preventDefault()
        const from = Math.max(4, start)
        const offset = input.value.slice(from).search(/\d/)
        if (offset < 0) return
        input.setRangeText('', from, from + offset + 1, 'start')
        update()
      }
    })
    input.addEventListener('input', update)
    input.addEventListener('focus', () => {
      if (!input.value) input.value = '+7 ('
      input.setSelectionRange(input.value.length, input.value.length)
    })
    input.addEventListener('blur', () => {
      if (input.value === '+7 (') input.value = ''
    })
    input.addEventListener('paste', (event) => {
      const pasted = event.clipboardData.getData('text')
      if (digits(pasted).length < 10) return
      event.preventDefault()
      input.value = pasted.trim()
      update()
    })
    form.addEventListener('submit', (event) => {
      event.preventDefault()
      $('#tour-confirmation').showModal()
      form.reset()
    })
  }
  document.querySelectorAll('.tour-request').forEach(setupPhone)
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
        track.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 200 })
    }
  })
}

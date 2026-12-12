// Share the portfolio preference across pages on angarkar.tech.
const theme = document.querySelector('#theme')
function setDark(dark) {
  document.documentElement.classList.toggle('dark', dark)
  theme.setAttribute('aria-pressed', String(dark))
}
setDark(document.documentElement.classList.contains('dark'))
theme.onclick = () => {
  const dark = !document.documentElement.classList.contains('dark')
  setDark(dark)
  try { localStorage.setItem('theme', dark ? 'dark' : 'light') } catch {}
}
window.addEventListener('storage', event => {
  if (event.key === 'theme') setDark(event.newValue === 'dark')
})

const menu = document.querySelector('nav details')
const mobile = matchMedia('(max-width: 780px)')
function resize() { menu.open = !mobile.matches }
resize()
mobile.addEventListener('change', resize)

const dialog = document.querySelector('dialog')
const input = dialog.querySelector('input')
const links = [...dialog.querySelectorAll('a')]
function openSearch() {
  input.value = ''
  filter()
  dialog.showModal()
  input.focus()
}
function filter() {
  const term = input.value.trim().toLowerCase()
  for (const a of links) a.hidden = !a.textContent.toLowerCase().includes(term)
  dialog.querySelector('p').hidden = links.some(a => !a.hidden)
}
document.querySelector('#search').onclick = openSearch
document.addEventListener('keydown', e => {
  if (e.key === '/' && !dialog.open && !e.metaKey && !e.ctrlKey) {
    e.preventDefault()
    openSearch()
  }
})
input.oninput = filter
input.onkeydown = e => {
  if (e.key === 'Enter') {
    e.preventDefault()
    links.find(a => !a.hidden)?.click()
  }
}
for (const a of links) a.onclick = () => dialog.close()

for (const block of document.querySelectorAll('pre')) {
  const button = document.createElement('button')
  button.textContent = 'Copy'
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(block.querySelector('code').textContent.trimEnd())
      button.textContent = 'Copied'
    } catch {
      button.textContent = 'Select text'
    }
    setTimeout(() => button.textContent = 'Copy', 1800)
  }
  block.prepend(button)
}

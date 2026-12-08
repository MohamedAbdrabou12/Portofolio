// Runs before first paint to avoid a flash of the wrong theme or text direction.
// Kept as an external file so the Content-Security-Policy needs no inline-script exception.
;(function () {
  try {
    var d = document.documentElement
    var t = localStorage.getItem('mai-theme')
    var dark = t ? t === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
    d.dataset.theme = dark ? 'dark' : 'light'
    d.style.colorScheme = dark ? 'dark' : 'light'
    var l = localStorage.getItem('mai-locale')
    if (l === 'ar') {
      d.lang = 'ar'
      d.dir = 'rtl'
    }
  } catch (e) {
    document.documentElement.dataset.theme = 'dark'
  }
})()

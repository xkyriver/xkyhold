// Up to 1.2.9 both languages were on one page, and links to the Portuguese
// half ended in "#pt" or "#linux-pt". XkyHold-lx and XkyHold-wd still use
// them. A plain script: the page's CSP allows no inline code.
;(function () {
  var match = /^#(?:(.+)-)?pt$/.exec(location.hash)
  if (match) location.replace('/pt' + location.pathname + (match[1] ? '#' + match[1] : ''))
})()

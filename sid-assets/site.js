const buttons=document.querySelectorAll('[data-panel]')
buttons.forEach(button=>button.addEventListener('click',()=>{
 buttons.forEach(b=>{
  b.setAttribute('aria-pressed',b===button)
  document.getElementById(b.dataset.panel).hidden=b!==button
 })
}))

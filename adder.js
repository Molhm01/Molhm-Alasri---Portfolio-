// Logic reference for the portfolio. Inputs are independent one-bit values.
const lab = document.querySelector('#adder')
const switches = [...lab.querySelectorAll('button[data-bit]')]
const rows = [...lab.querySelectorAll('tbody tr')]

function update() {
  const [a,b] = switches.map(button => Number(button.getAttribute('aria-pressed') === 'true'))
  const sum = a ^ b
  const carry = a & b
  const values = {a,b,sum,carry}
  for (const [key,value] of Object.entries(values)) {
    lab.querySelectorAll('[data-signal="'+key+'"]').forEach(node => node.classList.toggle('high', Boolean(value)))
    lab.querySelectorAll('[data-value="'+key+'"]').forEach(node => {node.textContent = value})
  }
  rows.forEach((row,i) => row.setAttribute('aria-current',String(i === 2*a + b)))
  lab.querySelector('output').textContent = a+' + '+b+' = '+carry+sum+'₂'
  lab.querySelector('.explain').textContent = [
    'Both inputs are low. Neither gate turns on.',
    'Only B is high. XOR sets the sum bit to 1.',
    'Only A is high. XOR sets the sum bit to 1.',
    'Both inputs are high. XOR clears the sum bit and AND carries 1 into the next column.'
  ][2*a+b]
}
for (const button of switches) {
  button.disabled = false
  button.addEventListener('click', () => {
    button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed') !== 'true'))
    update()
  })
}
update()

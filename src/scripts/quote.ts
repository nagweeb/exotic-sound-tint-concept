const form = document.querySelector<HTMLFormElement>('[data-quote-form]')!;
const ready = document.querySelector<HTMLElement>('[data-ready]')!;
const part = <T extends HTMLElement>(name: string) => ready.querySelector<T>(`[data-ready-${name}]`)!;
const boxes = [...form.querySelectorAll<HTMLInputElement>('[name="services"]')];
const tintField = form.querySelector<HTMLElement>('[data-tint-field]')!;
const tint = form.querySelector<HTMLSelectElement>('[name="tint"]')!;
const required = [...form.querySelectorAll<HTMLInputElement>('[required], [data-either]')];
const either = required.filter((input) => 'either' in input.dataset);
const noContact = () => either.every(({ value }) => !value.trim());
const servicesError = form.querySelector<HTMLElement>('#q-services-error')!;
const wantsTint = () => boxes.some((box) => box.checked && box.dataset.slug === 'window-tinting');
const syncTint = () => (tintField.hidden = !wantsTint());

// A link from a service or the tint preview fills in its own choice.
const link = new URLSearchParams(location.search);
for (const slug of link.getAll('service')) {
  const box = boxes.find((item) => item.dataset.slug === slug);
  if (box) box.checked = true;
}
const shade = link.get('tint');
if (shade && [...tint.options].some(({ value }) => value === shade)) tint.value = shade;
syncTint();

const isValid = (input: HTMLInputElement) => {
  const value = input.value.trim();
  // Phone or email: one is enough. With neither, the message sits on the phone box.
  if (either.includes(input) && !value) return input !== either[0] || !noContact();
  if (input.name === 'phone') return value.replace(/\D/g, '').length >= 10;
  if (input.name === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  return value !== '';
};
function mark(input: HTMLInputElement) {
  const valid = isValid(input);
  const id = `${input.id}-error`;
  let error = document.getElementById(id);
  if (valid) {
    error?.remove();
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
  } else {
    if (!error) {
      error = Object.assign(document.createElement('p'), { id, className: 'error' });
      input.after(error);
    }
    error.textContent = either.includes(input) && noContact() ? 'Enter a phone number or an email.' : input.dataset.missing!;
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', id);
  }
  return valid;
}
for (const input of required) {
  input.addEventListener('blur', () => input.value && mark(input));
  input.addEventListener('input', () => (either.includes(input) ? either : [input]).forEach((item) => item.hasAttribute('aria-invalid') && mark(item)));
}
for (const box of boxes)
  box.addEventListener('change', () => {
    syncTint();
    if (boxes.some(({ checked }) => checked)) servicesError.hidden = true;
  });

function compose() {
  const data = new FormData(form);
  const get = (name: string) => String(data.get(name) ?? '').trim();
  const shadeText = get('tint') === 'factory' ? 'like factory glass' : get('tint') && `${get('tint')}%`;
  const message = [
    `Name: ${get('name')}`,
    get('phone') && `Phone: ${get('phone')}`,
    get('email') && `Email: ${get('email')}`,
    get('vehicle') && `Vehicle: ${get('vehicle')}`,
    `Services: ${data.getAll('services').join(', ')}`,
    wantsTint() && shadeText && `Tint shade: ${shadeText}`,
    get('details') && `\nDetails:\n${get('details')}`,
  ].filter(Boolean).join('\n');
  return { subject: `Quote request: ${get('vehicle') || get('name')}`, message };
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const wrong = required.filter((input) => !mark(input));
  servicesError.hidden = boxes.some(({ checked }) => checked);
  if (wrong.length || !servicesError.hidden) {
    (wrong[0] ?? boxes[0]).focus();
    return;
  }
  const { subject, message } = compose();
  if (form.dataset.endpoint) {
    const button = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
    button.disabled = true;
    try {
      const reply = await fetch(form.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ subject, message }) });
      if (!reply.ok) throw new Error(String(reply.status));
      part('title').textContent = 'Your request was sent.';
      part('text').textContent = 'The shop has your details. Call if you need an answer sooner.';
      part('mail').hidden = true;
    } catch {
      part('title').textContent = 'That did not go through.';
      part('text').textContent = 'Your request was not sent. Email the text below or call the shop.';
      part('mail').hidden = false;
    }
    button.disabled = false;
  }
  part('message').textContent = message;
  part<HTMLAnchorElement>('mail').href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message.replace(/\n/g, '\r\n'))}`;
  form.hidden = true;
  ready.hidden = false;
  ready.focus({ preventScroll: true });
  document.getElementById('quote')!.scrollIntoView();
});

part('copy').addEventListener('click', async () => {
  const button = part('copy');
  let text = 'Copied';
  try {
    await navigator.clipboard.writeText(part('message').textContent!);
  } catch {
    getSelection()!.selectAllChildren(part('message'));
    text = 'Text selected';
  }
  button.textContent = text;
  part('live').textContent = text;
  setTimeout(() => (button.textContent = 'Copy the Text'), 2500);
});
part('edit').addEventListener('click', () => {
  ready.hidden = true;
  form.hidden = false;
  form.querySelector<HTMLInputElement>('#q-name')!.focus();
});

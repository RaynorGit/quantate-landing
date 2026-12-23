(() => {
  const signup = document.querySelector('.signup');
  const reveal = signup.querySelector('.reveal');
  const form = signup.querySelector('form');
  const email = form.elements.email_address;
  const submit = form.querySelector('.submit');
  const label = submit.querySelector('span');
  const error = signup.querySelector('.error');
  const result = signup.querySelector('.result');

  function show(target) {
    for (const element of [reveal, form, result, error]) {
      element.hidden = element !== target;
    }
    reveal.setAttribute('aria-expanded', String(target === form));
    (target === form ? email : target).focus({preventScroll: true});
  }

  async function subscribe() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: {Accept: 'application/json'},
        credentials: 'omit',
        referrerPolicy: 'strict-origin',
        redirect: 'error',
        signal: controller.signal
      });
      if (response.status === 429) return 'Please wait a minute and try again.';
      if (!response.ok) throw new Error('Request failed');
      const data = await response.json();
      if (data.status === 'quarantined' || data.consent?.enabled) {
        return 'Kit needs an extra check. Please try again later.';
      }
      if (data.status === 'success') return null;
      if (data.errors?.fields?.includes('email_address')) {
        return 'Check your email address and try again.';
      }
      return 'Couldn’t join the waitlist. Please try again.';
    } catch {
      return 'Couldn’t confirm signup. Please try again.';
    } finally {
      clearTimeout(timeout);
    }
  }

  reveal.addEventListener('click', () => show(form));
  email.addEventListener('input', () => { error.hidden = true; });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    error.hidden = true;
    submit.disabled = true;
    email.readOnly = true;
    label.textContent = 'Joining…';
    form.setAttribute('aria-busy', 'true');
    const message = await subscribe();
    form.removeAttribute('aria-busy');
    submit.disabled = false;
    email.readOnly = false;
    label.textContent = 'Join waitlist';
    if (message) {
      error.textContent = message;
      error.hidden = false;
      email.focus();
      return;
    }
    form.reset();
    show(result);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !submit.disabled && reveal.hidden) show(reveal);
  });
  document.addEventListener('click', event => {
    if (!submit.disabled && !signup.contains(event.target) && !form.hidden && !email.value) {
      show(reveal);
      reveal.blur();
    }
  });
  reveal.hidden = false;
})();

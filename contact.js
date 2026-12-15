document.addEventListener('DOMContentLoaded', () => {
  const t = (text) => window.ccT ? window.ccT(text) : text;
  const setStatus = (element, key) => {
    element.dataset.ccMessage = key;
    element.textContent = t(key);
  };
  // Update these demo details here when the real café information is confirmed.
  const CONFIG = {
    address: 'Markt 12, 5611 EB Eindhoven',
    email: 'hallo@coffeecorner.nl',
    phoneDisplay: '040 123 45 67',
    phoneLink: '+31401234567',
    // Set this to the deployed reservation API URL to enable live availability and bookings.
    reservationEndpoint: ''
  };

  const encode = (value) => encodeURIComponent(value);
  const map = document.querySelector('[data-map]');
  const directions = document.querySelector('[data-directions]');
  const address = document.querySelector('[data-location-address]');
  if (map) map.src = `https://www.google.com/maps?q=${encode(CONFIG.address)}&output=embed`;
  if (directions) directions.href = `https://www.google.com/maps/dir/?api=1&destination=${encode(CONFIG.address)}`;
  if (address) address.textContent = CONFIG.address;
  document.querySelectorAll('[data-contact-email]').forEach((link) => {
    link.href = `mailto:${CONFIG.email}`;
    link.textContent = CONFIG.email;
  });
  document.querySelectorAll('[data-contact-phone]').forEach((link) => {
    link.href = `tel:${CONFIG.phoneLink}`;
    link.textContent = CONFIG.phoneDisplay;
  });

  const contactForm = document.getElementById('contactForm');
  const reservationForm = document.getElementById('reservationForm');
  [contactForm, reservationForm].forEach((currentForm) => {
    currentForm.addEventListener('invalid', (event) => {
      const field = event.target;
      if (field.validity.valueMissing) field.setCustomValidity(t('Vul dit veld in.'));
      else if (field.validity.typeMismatch && field.type === 'email') field.setCustomValidity(t('Vul een geldig e-mailadres in.'));
      else if (field.validity.rangeUnderflow) field.setCustomValidity(t('Kies een geldige datum.'));
      else field.setCustomValidity('');
    }, true);
    currentForm.addEventListener('input', (event) => event.target.setCustomValidity(''));
    currentForm.addEventListener('change', (event) => event.target.setCustomValidity(''));
  });

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    const formData = new FormData(contactForm);
    const subject = `[Coffee Corner] ${formData.get('subject')}`;
    const body = `${t('Naam')}: ${formData.get('name')}\n${t('E-mailadres')}: ${formData.get('email')}\n\n${formData.get('message')}`;
    setStatus(document.getElementById('contactStatus'), 'Je e-mailprogramma wordt geopend. Verstuur het bericht daar om het bij ons af te leveren.');
    window.location.href = `mailto:${CONFIG.email}?subject=${encode(subject)}&body=${encode(body)}`;
  });

  const form = reservationForm;
  const dateInput = document.getElementById('reservationDate');
  const timeSelect = document.getElementById('reservationTime');
  const timeHelp = document.getElementById('timeHelp');
  const status = document.getElementById('reservationStatus');
  const submitButton = form.querySelector('[type="submit"]');
  const openingHours = window.coffeeCornerOpeningHours;
  const currentAmsterdamTime = () => openingHours.getCurrent();
  const localToday = currentAmsterdamTime().date;
  dateInput.min = localToday;

  const setTimeOptions = (times, unavailable = []) => {
    timeSelect.replaceChildren();
    const firstOption = document.createElement('option');
    firstOption.value = '';
    firstOption.textContent = times.length ? t('Kies een tijd') : t('Geen tijden beschikbaar');
    firstOption.disabled = true;
    firstOption.selected = true;
    timeSelect.append(firstOption);
    times.forEach((time) => {
      const option = document.createElement('option');
      option.value = time;
      option.textContent = unavailable.includes(time) ? `${time} - ${t('niet beschikbaar')}` : time;
      option.disabled = unavailable.includes(time);
      timeSelect.append(option);
    });
    timeSelect.disabled = times.length === 0 || times.every((time) => unavailable.includes(time));
  };

  const makeSlots = (dateValue) => {
    const weekdayIndex = new Date(`${dateValue}T12:00:00Z`).getUTCDay();
    const dayKey = openingHours.dayKeysByIndex[weekdayIndex];
    const schedule = openingHours.days[dayKey];
    if (!schedule) return [];
    const [openingHour, openingMinute] = schedule.open.split(':').map(Number);
    const [closingHour, closingMinute] = schedule.close.split(':').map(Number);
    const opening = openingHour * 60 + openingMinute;
    const closing = closingHour * 60 + closingMinute;
    const slots = [];
    for (let minutes = opening; minutes < closing; minutes += 30) {
      slots.push(`${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`);
    }
    return slots;
  };

  dateInput.addEventListener('change', async () => {
    const previousTime = timeSelect.value;
    status.textContent = '';
    delete status.dataset.ccMessage;
    if (!dateInput.value) {
      setTimeOptions([]);
      timeHelp.textContent = t('Selecteer een datum om de tijden te bekijken.');
      return;
    }

    const slots = makeSlots(dateInput.value);
    const currentTime = currentAmsterdamTime();
    const isToday = dateInput.value === currentTime.date;
    const remainingSlots = isToday
      ? slots.filter((time) => {
          const [hour, minute] = time.split(':').map(Number);
          return hour * 60 + minute > currentTime.minutes;
        })
      : slots;

    if (CONFIG.reservationEndpoint) {
      timeHelp.textContent = t('Beschikbaarheid wordt opgehaald…');
      try {
        const response = await fetch(`${CONFIG.reservationEndpoint}?date=${encode(dateInput.value)}`);
        if (!response.ok) throw new Error('availability');
        const data = await response.json();
        const available = Array.isArray(data.availableTimes) ? data.availableTimes : [];
        const unavailable = remainingSlots.filter((slot) => !available.includes(slot));
        setTimeOptions(remainingSlots, unavailable);
        if (previousTime && available.includes(previousTime)) timeSelect.value = previousTime;
        timeHelp.textContent = t(unavailable.length === remainingSlots.length
          ? 'Er zijn op deze datum geen tijden beschikbaar.'
          : 'Tijden die al gereserveerd zijn, kun je niet kiezen.');
      } catch {
        setTimeOptions([]);
        timeHelp.textContent = t('Beschikbaarheid kon niet worden geladen. Probeer het later opnieuw.');
      }
      return;
    }

    setTimeOptions(remainingSlots);
    if (previousTime && remainingSlots.includes(previousTime)) timeSelect.value = previousTime;
    timeHelp.textContent = t('Dit zijn voorkeurstijden; beschikbaarheid wordt na je aanvraag bevestigd.');
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (!dateInput.value || !timeSelect.value) {
      setStatus(status, 'Kies eerst een datum en een tijd.');
      return;
    }

    const payload = Object.fromEntries(new FormData(form).entries());
    payload.language = window.ccLanguage ? window.ccLanguage() : 'nl';
    if (!CONFIG.reservationEndpoint) {
      const subject = `${t('Reserveringsaanvraag')} - ${payload.date} ${payload.time}`;
      const body = [
        `${t('Naam')}: ${payload.name}`,
        `${t('E-mailadres')}: ${payload.email}`,
        `${t('Telefoon')}: ${payload.phone}`,
        `${t('Aantal gasten')}: ${payload.guests}`,
        `${t('Datum en voorkeurstijd')}: ${payload.date} ${t('om')} ${payload.time}`,
        `${t('Bijzonderheden')}: ${payload.notes || t('Geen')}`,
        '',
        t('Dit is een reserveringsaanvraag; de tafel is pas definitief na bevestiging.')
      ].join('\n');
      setStatus(status, 'Er is nog geen online boekingssysteem gekoppeld. Je aanvraag is als concept geopend in je e-mailprogramma en is pas definitief na bevestiging.');
      window.location.href = `mailto:${CONFIG.email}?subject=${encode(subject)}&body=${encode(body)}`;
      return;
    }

    submitButton.disabled = true;
    setStatus(status, 'Je reservering wordt gecontroleerd…');
    try {
      const response = await fetch(CONFIG.reservationEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 409) {
        dateInput.dispatchEvent(new Event('change'));
        setStatus(status, 'Deze tijd is net geboekt. Kies een andere tijd.');
      } else if (!response.ok) {
        throw new Error('booking');
      } else if (result.confirmed === true) {
        setStatus(status, 'Je reservering is bevestigd. Je ontvangt ook een bevestiging per e-mail als dit is ingesteld.');
        form.reset();
        setTimeOptions([]);
        timeHelp.textContent = t('Selecteer een datum om de tijden te bekijken.');
      } else {
        setStatus(status, 'Je aanvraag is ontvangen, maar nog niet bevestigd. We laten je weten of de tafel beschikbaar is.');
      }
    } catch {
      setStatus(status, 'De aanvraag kon niet worden verzonden. Probeer het later opnieuw of neem contact met ons op.');
    } finally {
      submitButton.disabled = false;
    }
  });

  window.addEventListener('coffeeCornerLanguageChange', () => {
    const activeMessages = Array.from(document.querySelectorAll('.form-status[data-cc-message]'))
      .map((element) => [element, element.dataset.ccMessage]);
    if (dateInput.value) dateInput.dispatchEvent(new Event('change'));
    else timeHelp.textContent = t('Selecteer een datum om de tijden te bekijken.');
    activeMessages.forEach(([element, key]) => {
      element.dataset.ccMessage = key;
      element.textContent = t(key);
    });
    [contactForm, form].forEach((currentForm) => {
      currentForm.querySelectorAll('input, select, textarea').forEach((field) => field.setCustomValidity(''));
    });
  });
});

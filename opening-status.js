(() => {
  // Edit this single schedule to change the café's published opening hours.
  const OPENING_HOURS = {
    timeZone: 'Europe/Amsterdam',
    dayKeysByIndex: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
    days: {
      monday: { open: '07:00', close: '18:00' },
      tuesday: { open: '07:00', close: '18:00' },
      wednesday: { open: '07:00', close: '18:00' },
      thursday: { open: '07:00', close: '18:00' },
      friday: { open: '07:00', close: '18:00' },
      saturday: { open: '08:00', close: '16:00' },
      sunday: null
    }
  };

  const WEEK = [
    { key: 'monday', nl: 'Maandag', en: 'Monday' },
    { key: 'tuesday', nl: 'Dinsdag', en: 'Tuesday' },
    { key: 'wednesday', nl: 'Woensdag', en: 'Wednesday' },
    { key: 'thursday', nl: 'Donderdag', en: 'Thursday' },
    { key: 'friday', nl: 'Vrijdag', en: 'Friday' },
    { key: 'saturday', nl: 'Zaterdag', en: 'Saturday' },
    { key: 'sunday', nl: 'Zondag', en: 'Sunday' }
  ];
  const t = (value) => window.ccT ? window.ccT(value) : value;

  document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.header-inner');
    if (!header || header.querySelector('.opening-status-wrap')) return;

    const wrap = document.createElement('div');
    wrap.className = 'opening-status-wrap';

    const button = document.createElement('button');
    button.className = 'opening-status';
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-expanded', 'false');

    const dot = document.createElement('span');
    dot.className = 'opening-status-dot';
    dot.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'opening-status-label';
    label.setAttribute('aria-live', 'polite');
    button.append(dot, label);

    const popover = document.createElement('div');
    popover.className = 'opening-hours-popover';
    popover.id = 'openingHoursPopover';
    popover.hidden = true;
    popover.setAttribute('role', 'dialog');
    const title = document.createElement('h2');
    title.className = 'opening-hours-title';
    const rows = document.createElement('dl');
    rows.className = 'opening-hours-list';
    const todayNote = document.createElement('p');
    todayNote.className = 'opening-hours-note';
    popover.append(title, rows, todayNote);
    button.setAttribute('aria-controls', popover.id);
    wrap.append(button, popover);
    header.append(wrap);

    const amsterdamNow = () => {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: OPENING_HOURS.timeZone,
        weekday: 'long',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      }).formatToParts(new Date());
      const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
      return {
        weekday: values.weekday.toLowerCase(),
        minutes: Number(values.hour) * 60 + Number(values.minute),
        date: `${values.year}-${values.month}-${values.day}`
      };
    };
    window.coffeeCornerOpeningHours = {
      timeZone: OPENING_HOURS.timeZone,
      days: OPENING_HOURS.days,
      dayKeysByIndex: OPENING_HOURS.dayKeysByIndex,
      getCurrent: amsterdamNow
    };

    const isOpenAt = ({ weekday, minutes }) => {
      const today = OPENING_HOURS.days[weekday];
      if (!today) return false;
      const [openHour, openMinute] = today.open.split(':').map(Number);
      const [closeHour, closeMinute] = today.close.split(':').map(Number);
      const opensAt = openHour * 60 + openMinute;
      const closesAt = closeHour * 60 + closeMinute;
      return minutes >= opensAt && minutes < closesAt;
    };

    const updateStatus = () => {
      const current = amsterdamNow();
      const open = isOpenAt(current);
      const language = window.ccLanguage ? window.ccLanguage() : 'nl';
      const message = open
        ? (language === 'en' ? 'We are Open' : 'Wij zijn open')
        : (language === 'en' ? 'We are Closed' : 'Wij zijn gesloten');
      label.textContent = message;
      button.classList.toggle('is-open', open);
      button.classList.toggle('is-closed', !open);
      button.setAttribute('aria-label', `${message}. ${t('Bekijk openingstijden')}`);
      title.textContent = t('Openingstijden');
      rows.replaceChildren();

      WEEK.forEach((day) => {
        const row = document.createElement('div');
        row.className = 'opening-hours-row';
        const dayName = document.createElement('dt');
        dayName.textContent = t(day.nl);
        const hours = document.createElement('dd');
        const schedule = OPENING_HOURS.days[day.key];
        hours.textContent = schedule ? `${schedule.open}–${schedule.close}` : t('Gesloten');
        if (current.weekday === day.en.toLowerCase()) row.classList.add('is-today');
        row.append(dayName, hours);
        rows.append(row);
      });
      todayNote.textContent = t('Tijden in de tijdzone Europe/Amsterdam.');

      document.querySelectorAll('[data-opening-hours-list]').forEach((list) => {
        list.replaceChildren();
        const groupedHours = [
          { label: t('Ma - vr'), schedule: OPENING_HOURS.days.monday },
          { label: t('Zaterdag'), schedule: OPENING_HOURS.days.saturday },
          { label: t('Zondag'), schedule: OPENING_HOURS.days.sunday }
        ];
        groupedHours.forEach(({ label: dayLabel, schedule }) => {
          const row = document.createElement(list.tagName === 'DL' ? 'div' : 'li');
          row.className = 'hours-row';
          const dayName = document.createElement(list.tagName === 'DL' ? 'dt' : 'span');
          dayName.className = 'hours-days';
          dayName.textContent = dayLabel;
          const hours = document.createElement(list.tagName === 'DL' ? 'dd' : 'span');
          hours.className = 'hours-time';
          hours.textContent = schedule ? `${schedule.open} - ${schedule.close}` : t('Gesloten');
          row.append(dayName, hours);
          list.append(row);
        });
      });
    };

    const closePopover = () => {
      popover.hidden = true;
      button.setAttribute('aria-expanded', 'false');
    };

    button.addEventListener('click', () => {
      const willOpen = popover.hidden;
      updateStatus();
      popover.hidden = !willOpen;
      button.setAttribute('aria-expanded', String(willOpen));
    });

    document.addEventListener('click', (event) => {
      if (!wrap.contains(event.target)) closePopover();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !popover.hidden) {
        closePopover();
        button.focus();
      }
    });
    window.addEventListener('coffeeCornerLanguageChange', updateStatus);

    updateStatus();
    window.setInterval(updateStatus, 30000);
  });
})();

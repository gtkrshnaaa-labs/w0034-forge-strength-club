(function () {
  'use strict';
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  if (header && toggle) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('is-nav-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('is-nav-open')) {
        header.classList.remove('is-nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
    document.querySelectorAll('.site-nav a').forEach(function (link) {
      link.addEventListener('click', function () {
        header.classList.remove('is-nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
  window.Site = {
    storage: {
      get: function (key, fallback) {
        try {
          var raw = window.localStorage.getItem(key);
          return raw === null ? fallback : JSON.parse(raw);
        } catch (error) {
          return fallback;
        }
      },
      set: function (key, value) {
        try {
          window.localStorage.setItem(key, JSON.stringify(value));
          return true;
        } catch (error) {
          return false;
        }
      }
    },
    toast: function (message) {
      var node = document.getElementById('site-toast');
      if (!node) return;
      node.textContent = message;
      node.classList.add('is-visible');
      window.clearTimeout(window.__siteToastTimer);
      window.__siteToastTimer = window.setTimeout(function () {
        node.classList.remove('is-visible');
      }, 2800);
    }
  };
})();

(function () {
  'use strict';

  // Timetable day tabs and bookings
  var tabButtons = Array.from(document.querySelectorAll('[data-day-tab]'));
  var dayPanels = Array.from(document.querySelectorAll('[data-day-panel]'));
  if (tabButtons.length) {
    tabButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var day = button.dataset.dayTab;
        tabButtons.forEach(function (item) { item.setAttribute('aria-pressed', String(item === button)); });
        dayPanels.forEach(function (panel) { panel.hidden = panel.dataset.dayPanel !== day; });
      });
    });
  }

  var bookButtons = Array.from(document.querySelectorAll('[data-book]'));
  var bookedList = document.getElementById('booked-list');
  if (bookButtons.length && bookedList) {
    var STORAGE_KEY = 'forge-bookings';
    var countNode = document.getElementById('booked-count');
    var emptyNode = document.getElementById('booked-empty');
    var clearButton = document.getElementById('clear-bookings');
    var dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var bookings = Site.storage.get(STORAGE_KEY, []);
    if (!Array.isArray(bookings)) bookings = [];

    function findButton(id) {
      return bookButtons.find(function (btn) { return btn.dataset.book === id; });
    }
    function updateSlot(btn) {
      var slot = btn.closest('.slot');
      var capacity = Number(btn.dataset.capacity);
      var baseTaken = Number(btn.dataset.taken);
      var booked = bookings.indexOf(btn.dataset.book) !== -1;
      var extra = bookings.filter(function (id) {
        var other = findButton(id);
        return other && other.dataset.book !== btn.dataset.book && other.closest('.day-panel') === btn.closest('.day-panel') && other.dataset.time === btn.dataset.time;
      }).length;
      var taken = baseTaken + extra + (booked ? 1 : 0);
      var left = Math.max(0, capacity - taken);
      var spots = slot.querySelector('.slot-spots');
      spots.textContent = left + ' of ' + capacity + ' spots left';
      slot.classList.toggle('is-booked', booked);
      btn.textContent = booked ? 'Booked / cancel' : 'Book spot';
      btn.setAttribute('aria-pressed', String(booked));
    }
    function renderBookings() {
      bookButtons.forEach(updateSlot);
      bookedList.innerHTML = '';
      var ordered = bookings.slice().sort(function (a, b) {
        var ba = findButton(a);
        var bb = findButton(b);
        if (!ba || !bb) return 0;
        var dayDiff = dayOrder.indexOf(ba.dataset.day) - dayOrder.indexOf(bb.dataset.day);
        return dayDiff !== 0 ? dayDiff : ba.dataset.time.localeCompare(bb.dataset.time);
      });
      ordered.forEach(function (id) {
        var btn = findButton(id);
        if (!btn) return;
        var li = document.createElement('li');
        var info = document.createElement('div');
        var title = document.createElement('strong');
        title.textContent = btn.dataset.class;
        var meta = document.createElement('em');
        meta.textContent = btn.dataset.day + ' / ' + btn.dataset.time;
        info.appendChild(title);
        info.appendChild(meta);
        var remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'booked-remove';
        remove.dataset.removeBooking = id;
        remove.textContent = 'Cancel';
        remove.setAttribute('aria-label', 'Cancel ' + btn.dataset.class + ' on ' + btn.dataset.day + ' at ' + btn.dataset.time);
        remove.addEventListener('click', function () {
          bookings = bookings.filter(function (item) { return item !== id; });
          persist();
          Site.toast('Cancelled ' + btn.dataset.class);
        });
        li.appendChild(info);
        li.appendChild(remove);
        bookedList.appendChild(li);
      });
      countNode.textContent = bookings.length + (bookings.length === 1 ? ' session booked' : ' sessions booked');
      emptyNode.hidden = bookings.length !== 0;
    }
    function persist() {
      Site.storage.set(STORAGE_KEY, bookings);
      renderBookings();
    }
    bookButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.dataset.book;
        var index = bookings.indexOf(id);
        if (index === -1) {
          bookings.push(id);
          Site.toast('Spot held: ' + btn.dataset.class + ' / ' + btn.dataset.day + ' ' + btn.dataset.time);
        } else {
          bookings.splice(index, 1);
          Site.toast('Cancelled ' + btn.dataset.class);
        }
        persist();
      });
    });
    if (clearButton) clearButton.addEventListener('click', function () {
      bookings = [];
      persist();
      Site.toast('Training week cleared');
    });
    renderBookings();
  }

  // Class library filters
  var classGrid = document.getElementById('class-grid');
  if (classGrid) {
    var classCards = Array.from(classGrid.querySelectorAll('.class-card'));
    var classChips = Array.from(document.querySelectorAll('[data-class-filter]'));
    var classCount = document.getElementById('class-count');
    var classEmpty = document.getElementById('class-empty');
    function applyClassFilter(value) {
      var shown = 0;
      classCards.forEach(function (card) {
        var match = value === 'All' || card.dataset.type === value;
        card.hidden = !match;
        if (match) shown += 1;
      });
      classChips.forEach(function (chip) { chip.setAttribute('aria-pressed', String(chip.dataset.classFilter === value)); });
      classCount.textContent = 'Showing ' + shown + ' of ' + classCards.length + ' classes';
      classEmpty.hidden = shown !== 0;
      classGrid.hidden = shown === 0;
    }
    classChips.forEach(function (chip) {
      chip.addEventListener('click', function () { applyClassFilter(chip.dataset.classFilter); });
    });
    var resetClasses = document.querySelector('[data-reset-classes]');
    if (resetClasses) resetClasses.addEventListener('click', function () { applyClassFilter('All'); });
    applyClassFilter('All');
  }

  // Membership billing toggle and join form
  var billingButtons = Array.from(document.querySelectorAll('[data-billing]'));
  var planSelect = document.getElementById('join-plan');
  var joinForm = document.getElementById('join-form');
  if (billingButtons.length && joinForm) {
    var billing = 'monthly';
    var priceNodes = Array.from(document.querySelectorAll('[data-price-monthly]'));
    var billingStatus = document.getElementById('billing-status');
    var planCards = Array.from(document.querySelectorAll('[data-plan-card]'));
    var joinSummary = document.getElementById('join-summary-text');
    var joinStatus = document.getElementById('join-status');
    var joinResult = document.getElementById('join-result');
    var planNames = { 'off-peak': 'Off-Peak', 'unlimited': 'Unlimited', 'coaching-plus': 'Coaching+' };

    function money(n) { return '$' + n; }
    function planPrice(pid) {
      var card = document.querySelector('[data-plan-card="' + pid + '"]');
      var node = card.querySelector('[data-price-monthly]');
      return Number(billing === 'annual' ? node.dataset.priceAnnual : node.dataset.priceMonthly);
    }
    function planLabelText(pid) {
      var period = billing === 'annual' ? 'per week, billed annually' : 'per week, billed weekly';
      return planNames[pid] + ' / ' + money(planPrice(pid)) + ' ' + period;
    }
    function updateBilling() {
      priceNodes.forEach(function (node) {
        node.textContent = String(Number(billing === 'annual' ? node.dataset.priceAnnual : node.dataset.priceMonthly));
      });
      document.querySelectorAll('[data-billing-note]').forEach(function (note) {
        note.textContent = billing === 'annual' ? 'Billed as one annual payment, save about 15%' : 'Billed weekly, cancel with two weeks notice';
      });
      billingButtons.forEach(function (button) { button.setAttribute('aria-pressed', String(button.dataset.billing === billing)); });
      billingStatus.textContent = billing === 'annual' ? 'Showing annual prices, billed once a year' : 'Showing monthly prices, billed weekly';
      updateJoinSummary();
    }
    function updateJoinSummary() {
      if (!planSelect) return;
      joinSummary.textContent = planLabelText(planSelect.value);
      planCards.forEach(function (card) { card.classList.toggle('is-selected', card.dataset.planCard === planSelect.value); });
    }
    billingButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        billing = button.dataset.billing;
        updateBilling();
      });
    });
    planSelect.addEventListener('change', updateJoinSummary);
    document.querySelectorAll('[data-choose-plan]').forEach(function (button) {
      button.addEventListener('click', function () {
        planSelect.value = button.dataset.choosePlan;
        updateJoinSummary();
        document.getElementById('join').scrollIntoView({ behavior: 'smooth', block: 'start' });
        document.getElementById('join-name').focus({ preventScroll: true });
      });
    });
    function renderJoinResult(join) {
      joinResult.hidden = false;
      joinResult.innerHTML = '<h2>Induction requested: ' + join.reference + '</h2>' +
        '<p><strong>' + join.name + '</strong>, we have pencilled you in for <strong>' + join.planName + '</strong> at <strong>$' + join.price + ' per week</strong> (' + join.billing + ' billing), starting <strong>' + join.start + '</strong>.</p>' +
        '<p>The front desk will email ' + join.email + ' within one working day to confirm your floor induction.</p>';
    }
    joinForm.addEventListener('submit', function (event) {
      event.preventDefault();
      joinStatus.classList.remove('is-error');
      if (!joinForm.checkValidity()) {
        joinStatus.textContent = 'Add your name and a valid email so the desk can confirm your induction.';
        joinStatus.classList.add('is-error');
        joinForm.reportValidity();
        return;
      }
      var pid = planSelect.value;
      var digest = 0;
      var combined = joinForm.querySelector('#join-name').value + joinForm.querySelector('#join-email').value + pid;
      for (var i = 0; i < combined.length; i++) digest = (digest + combined.charCodeAt(i) * (i + 5)) % 9000;
      var join = {
        reference: 'FG-' + String(1000 + digest),
        name: joinForm.querySelector('#join-name').value.trim(),
        email: joinForm.querySelector('#join-email').value.trim(),
        plan: pid,
        planName: planNames[pid],
        billing: billing,
        price: planPrice(pid),
        start: document.getElementById('join-start').value,
        goal: document.getElementById('join-goal').value.trim()
      };
      Site.storage.set('forge-join', join);
      renderJoinResult(join);
      joinStatus.textContent = 'Request saved on this device. We reply within one working day.';
      Site.toast('Induction requested: ' + join.reference);
      joinResult.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    updateBilling();
    var savedJoin = Site.storage.get('forge-join', null);
    if (savedJoin && savedJoin.reference) renderJoinResult(savedJoin);
  }
})();

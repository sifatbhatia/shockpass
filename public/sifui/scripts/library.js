/* SifUI behaviors. No dependencies and no network requests.
   SifUI.init(root = document) is safe to repeat and includes root itself.
   SifUI.destroy(root = document) releases bindings owned by that scope.
   Native switches, checkbox chips, radio segments and details need no JS. */
(() => {
  'use strict';
  const bound = new WeakMap();
  const bindings = new Set();
  const sources = new WeakMap();
  let tooltipOpen = null;
  let tooltipLastHide = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  /* Untitled UI free line icons (assets/icons/). Inline path data so
     exported source and standalone copies stay self-contained. */
  const ICONS = {
    'arrow-right': 'M5 12h14m0 0-7-7m7 7-7 7',
    'arrow-left': 'M19 12H5m0 0 7 7m-7-7 7-7',
    'arrow-down': 'M12 5v14m0 0 7-7m-7 7-7-7',
    'arrow-up': 'M12 19V5m0 0-7 7m7-7 7 7',
    'link-external-01': 'M21 9V3m0 0h-6m6 0-8 8m-3-6H7.8c-1.68 0-2.52 0-3.162.327a3 3 0 0 0-1.311 1.311C3 7.28 3 8.12 3 9.8v6.4c0 1.68 0 2.52.327 3.162a3 3 0 0 0 1.311 1.311C5.28 21 6.12 21 7.8 21h6.4c1.68 0 2.52 0 3.162-.327a3 3 0 0 0 1.311-1.311C19 18.72 19 17.88 19 16.2V14',
    'download-01': 'M21 15v1.2c0 1.68 0 2.52-.327 3.162a3 3 0 0 1-1.311 1.311C18.72 21 17.88 21 16.2 21H7.8c-1.68 0-2.52 0-3.162-.327a3 3 0 0 1-1.311-1.311C3 18.72 3 17.88 3 16.2V15m14-5-5 5m0 0-5-5m5 5V3',
    'chevron-down': 'm6 9 6 6 6-6',
    'refresh-ccw-01': 'M2 10s2.005-2.732 3.634-4.362A9 9 0 1 1 12 21a9.004 9.004 0 0 1-8.648-6.5M2 10V4m0 6h6',
    'copy-01': 'M5 15c-.932 0-1.398 0-1.765-.152a2 2 0 0 1-1.083-1.083C2 13.398 2 12.932 2 12V5.2c0-1.12 0-1.68.218-2.108a2 2 0 0 1 .874-.874C3.52 2 4.08 2 5.2 2H12c.932 0 1.398 0 1.765.152a2 2 0 0 1 1.083 1.083C15 3.602 15 4.068 15 5m-2.8 17h6.6c1.12 0 1.68 0 2.108-.218a2 2 0 0 0 .874-.874C22 20.48 22 19.92 22 18.8v-6.6c0-1.12 0-1.68-.218-2.108a2 2 0 0 0-.874.874C20.48 9 19.92 9 18.8 9h-6.6c-1.12 0-1.68 0-2.108.218a2 2 0 0 0-.874.874C9 10.52 9 11.08 9 12.2v6.6c0 1.12 0 1.68.218 2.108a2 2 0 0 0 .874.874C10.52 22 11.08 22 12.2 22Z',
    'check': 'M20 6 9 17l-5-5',
    'sun': 'M12 2v2m0 16v2M4 12H2m4.314-5.686L4.9 4.9m12.786 1.414L19.1 4.9M6.314 17.69 4.9 19.104m12.786-1.414 1.414 1.414M22 12h-2m-3 0a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
    'moon-01': 'M22 15.844a10.424 10.424 0 0 1-4.306.925c-5.779 0-10.463-4.684-10.463-10.462 0-1.536.33-2.994.925-4.307A10.464 10.464 0 0 0 2 11.538C2 17.316 6.684 22 12.462 22c4.243 0 7.896-2.526 9.538-6.156Z',
    'dots-grid': 'M12 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm0 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm0 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm7-14a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm0 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm0 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM5 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm0 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm0 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
    'plus': 'M12 5v14m-7-7h14',
    'minus': 'M5 12h14',
    'x-close': 'M18 6 6 18M6 6l12 12',
    'alert-triangle': 'M12 9v4m0 4h.01M10.615 3.892 2.39 18.098c-.456.788-.684 1.182-.65 1.506a1 1 0 0 0 .406.705c.263.191.718.191 1.629.191h16.45c.91 0 1.365 0 1.628-.191a1 1 0 0 0 .407-.705c.034-.324-.195-.718-.65-1.506L13.383 3.892c-.454-.785-.681-1.178-.978-1.31a1 1 0 0 0-.813 0c-.296.132-.523.525-.978 1.31Z',
    'clock': 'M12 6v6l4 2m6-2c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2s10 4.477 10 10Z'
  };
  const SPRITE_TO_ICON = {
    'sx-arrow': 'arrow-right', 'sx-down': 'arrow-down',
    'sx-replay': 'refresh-ccw-01', 'sx-copy': 'copy-01',
    'sx-sun': 'sun', 'sx-moon': 'moon-01', 'sx-menu': 'dots-grid',
    'sx-close': 'x-close', 'sx-external': 'link-external-01',
    'sx-chevron': 'chevron-down', 'sx-download': 'download-01',
    'sx-refresh': 'refresh-ccw-01'
  };
  function iconSvg(name, cls = 'sf-icon') {
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${ICONS[name]}"/></svg>`;
  }
  const all = (root, selector) => [
    ...(root.matches?.(selector) ? [root] : []),
    ...root.querySelectorAll(selector)
  ];

  function report(key, error) {
    console.warn(`SifUI: ${key} setup or cleanup failed.`, error);
  }

  // Every resource belongs to one component, including partially installed setup.
  function createBinding(el, key) {
    const cleanups = [];
    const timers = new Set();
    let disposed = false;

    return {
      el,
      key,
      on(target, type, listener, options) {
        target.addEventListener(type, listener, options);
        cleanups.push(() => target.removeEventListener(type, listener, options));
      },
      cleanup(callback) {
        cleanups.push(callback);
      },
      timeout(callback, delay) {
        const timer = setTimeout(() => {
          timers.delete(timer);
          if (!disposed) callback();
        }, delay);
        timers.add(timer);
        return timer;
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        timers.forEach(clearTimeout);
        timers.clear();
        // One failed cleanup must not block the rest.
        cleanups.reverse().forEach(callback => {
          try {
            callback();
          } catch (error) {
            report(key, error);
          }
        });
        cleanups.length = 0;
      }
    };
  }

  function once(root, selector, key, setup) {
    all(root, selector).forEach(el => {
      const keys = bound.get(el) || new Map();
      if (keys.has(key)) return;
      const binding = createBinding(el, key);
      try {
        // Incomplete markup remains retryable on the next init.
        if (setup(el, binding) === false) {
          binding.dispose();
          return;
        }
        keys.set(key, binding);
        bound.set(el, keys);
        bindings.add(binding);
      } catch (error) {
        binding.dispose();
        report(key, error);
      }
    });
  }

  function destroy(root = document) {
    bindings.forEach(binding => {
      if (binding.el !== root && !root.contains(binding.el)) return;
      binding.dispose();
      const keys = bound.get(binding.el);
      keys?.delete(binding.key);
      if (!keys?.size) bound.delete(binding.el);
      bindings.delete(binding);
    });
    // Preserve cached initial source rather than exporting transient UI state.
    return root;
  }
  function source(el) {
    if (sources.has(el)) return sources.get(el);
    const clone = el.cloneNode(true);
    all(clone, '[class]').forEach(node => {
      const classes = [...node.classList].filter(c => !c.startsWith('sx-')).join(' ');
      if (classes) node.setAttribute('class', classes);
      else node.removeAttribute('class');
    });
    // Resolve sprite <use> references into inline paths so copied
    // snippets are self-contained.
    all(clone, 'use').forEach(use => {
      const id = (use.getAttribute('href') || '').replace(/^#/, '');
      const d = ICONS[SPRITE_TO_ICON[id]];
      if (!d) return;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      use.replaceWith(path);
    });
    all(clone, 'svg').forEach(svg => {
      svg.setAttribute('class', 'sf-icon');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '2');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      svg.removeAttribute('width');
      svg.removeAttribute('height');
    });
    all(clone, '*').forEach(node => {
      ['data-sf-example','data-demo-button','data-demo','data-recipe-panel'].forEach(attr => node.removeAttribute(attr));
    });
    const text = clone.outerHTML.replace(/></g, '>\n<');
    sources.set(el, text);
    return text;
  }
  function animate(el, frames, options) {
    if (reduced.matches || typeof el.animate !== 'function') return null;
    const animation = el.animate(frames, options);
    // Cancellation is expected, including if a later animation fails to start.
    animation.finished.catch(() => {});
    return animation;
  }

  function restoreAttribute(el, name, value) {
    if (value === null) el.removeAttribute(name);
    else el.setAttribute(name, value);
  }

  // Components announce state changes that have no DOM event so sound (or any
  // listener) can react without per-component wiring.
  function announce(el, role) {
    el.dispatchEvent(new CustomEvent('sifui:feedback', {
      bubbles: true, detail: { role }
    }));
  }

  function init(root = document) {
    all(root, '[data-sf-example]').forEach(el => {
      try {
        source(el);
      } catch (error) {
        report('source', error);
      }
    });
    // Keyboard parity for the tactile press: Space/Enter shows the same
    // pressed keycap as pointerdown. Native click behaviour is untouched.
    once(root, 'button.sf-button, a.sf-button', 'pressed', (button, binding) => {
      binding.on(button, 'keydown', event => {
        if (event.repeat || (event.key !== ' ' && event.key !== 'Enter')) return;
        if (button.disabled || button.getAttribute('aria-disabled') === 'true'
            || button.getAttribute('aria-busy') === 'true') return;
        button.setAttribute('data-pressed', '');
      });
      const clear = () => button.removeAttribute('data-pressed');
      binding.on(button, 'keyup', clear);
      binding.on(button, 'blur', clear);
      binding.cleanup(clear);
    });
    once(root, '[data-sf-async]', 'async', (button, binding) => {
      const label = button.querySelector('[data-sf-async-label]');
      const cap = button.querySelector('.sf-button__cap');
      const status = button.closest('[data-sf-example],.sf-action-sheet')?.querySelector('[data-sf-async-status]');
      if (!button.matches('button') || !label) return false;

      let pending = null;
      binding.cleanup(() => {
        if (!pending) return;
        button.disabled = pending.disabled;
        restoreAttribute(button, 'aria-busy', pending.busy);
        restoreAttribute(button, 'data-state', pending.state);
        label.textContent = pending.label;
        if (cap) cap.innerHTML = pending.cap;
        if (status) status.textContent = pending.status;
        pending = null;
      });
      binding.on(button, 'click', () => {
        if (button.disabled) return;
        pending = {
          disabled: button.disabled,
          busy: button.getAttribute('aria-busy'),
          state: button.getAttribute('data-state'),
          label: label.textContent,
          cap: cap?.innerHTML,
          status: status?.textContent
        };
        button.disabled = true;
        button.setAttribute('aria-busy', 'true');
        button.dataset.state = 'saving';
        label.textContent = 'saving locally';
        if (cap) cap.innerHTML = iconSvg('clock');
        if (status) status.textContent = 'simulating a local save.';
        binding.timeout(() => {
          button.disabled = false;
          button.setAttribute('aria-busy', 'false');
          button.dataset.state = 'saved';
          label.textContent = 'save again';
          if (cap) cap.innerHTML = iconSvg('check');
          if (status) status.textContent = 'draft saved in this demo. nothing was sent.';
          announce(button, 'success');
          pending = null;
        }, 950);
      });
    });
    once(root, '[data-sf-form]', 'form', (form, binding) => {
      const input = form.querySelector('[data-sf-input]');
      const error = form.querySelector('[data-sf-error]');
      const status = form.querySelector('[data-sf-form-status]');
      if (!form.matches('form') || !input?.matches('input,textarea') || !error || !status) return false;

      let saved = false;
      binding.on(form, 'submit', event => {
        event.preventDefault();
        const value = input.value.trim();
        if (!value) {
          input.setAttribute('aria-invalid', 'true');
          error.hidden = false;
          status.textContent = '';
          input.focus();
          announce(input, 'error');
          return;
        }
        input.removeAttribute('aria-invalid');
        error.hidden = true;
        saved = true;
        status.textContent = `saved "${value}" in this example. nothing was sent or kept after reload.`;
        announce(form, 'success');
      });
      // Delegate so additional native controls also make a saved receipt dirty.
      const edited = event => {
        if (!event.target.matches?.('input,select,textarea') || event.target.readOnly || event.target.disabled) return;
        if (event.target === input) {
          input.removeAttribute('aria-invalid');
          error.hidden = true;
        }
        status.textContent = saved ? 'edited. save again to update the example.' : '';
      };
      binding.on(form, 'input', edited);
      binding.on(form, 'change', edited);
      binding.on(form, 'reset', () => {
        saved = false;
        input.removeAttribute('aria-invalid');
        error.hidden = true;
        status.textContent = 'fields reset to their starting values. nothing was sent.';
      });
    });
    once(root, '[data-sf-feedback]', 'feedback', (group, binding) => {
      if (!group.querySelector('[data-sf-feedback-status]') || !group.querySelector('input[type="radio"]')) return false;
      const messages = { saved: 'saved locally', attention: 'needs attention', waiting: 'waiting for input' };
      const details = {
        saved: 'The local example is up to date. No further action needed.',
        attention: 'Review the missing information before continuing.',
        waiting: 'Nothing to do yet. The next step becomes available after input.'
      };
      binding.on(group, 'change', event => {
        if (!event.target.matches?.('input[type="radio"]')) return;
        const status = group.querySelector('[data-sf-feedback-status]');
        if (!status) return;
        status.textContent = messages[event.target.value] || 'waiting for input';
        status.classList.toggle('sf-status--hot', event.target.value === 'attention');
        status.dataset.state = Object.hasOwn(messages, event.target.value) ? event.target.value : 'waiting';
        const detail = group.querySelector('[data-sf-feedback-detail]');
        if (detail) detail.textContent = details[status.dataset.state];
      });
    });
    once(root, '[data-sf-dialog-group]', 'dialog', (group, binding) => {
      const dialog = group.querySelector('dialog');
      const opener = group.querySelector('[data-sf-dialog-open]');
      if (!dialog || !opener || typeof dialog.showModal !== 'function') return false;

      let returnTo = opener;
      binding.on(opener, 'click', () => {
        returnTo = document.activeElement;
        if (!dialog.open) dialog.showModal();
      });
      binding.on(dialog, 'close', () => {
        if (returnTo?.isConnected) returnTo.focus();
      });
      binding.cleanup(() => {
        if (dialog.open) dialog.close();
      });
      // Native showModal makes the background inert and handles Escape.
      // Wrap Tab explicitly so focus does not leave for the browser chrome.
      binding.on(dialog, 'keydown', event => {
        if (event.key !== 'Tab') return;
        const controls = [...dialog.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]')]
          .filter(el => el.getClientRects().length);
        const first = controls[0];
        const last = controls.at(-1);
        if (!first) {
          event.preventDefault();
          dialog.focus();
          return;
        }
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      });
    });
    once(root, '[data-sf-undo]', 'undo', (group, binding) => {
      // Nested instances own their hooks; a parent never operates on a child.
      const hook = selector => [...group.querySelectorAll(selector)]
        .find(el => el.closest('[data-sf-undo]') === group);
      const item = hook('[data-sf-undo-item]');
      const receipt = hook('[data-sf-receipt]');
      const remove = hook('[data-sf-remove]');
      const undo = hook('[data-sf-restore]');
      const dismiss = hook('[data-sf-dismiss]');
      const reset = hook('[data-sf-undo-reset]');
      const status = hook('[data-sf-undo-status]');
      const empty = hook('[data-sf-undo-empty]');
      if (![item, receipt, remove, undo, dismiss, reset, status].every(Boolean)
        || ![remove, undo, dismiss, reset].every(el => el.matches('button'))) return false;

      const title = hook('[data-sf-undo-title]') || item.querySelector('h3');
      const name = title?.textContent.trim() || 'this entry';
      // Visible DOM is the source of truth across destroy/re-init.
      let state = !item.hidden ? 'present' : !receipt.hidden ? 'removed' : 'dismissed';
      function show(next) {
        state = next;
        item.hidden = next !== 'present';
        receipt.hidden = next !== 'removed';
        reset.hidden = next !== 'dismissed';
        if (empty) empty.hidden = next !== 'dismissed';
      }
      show(state);
      // Announcements live outside the receipt so restore/dismiss stay audible.
      // A legacy receipt-contained status still works, but cannot announce once hidden.
      binding.on(remove, 'click', () => {
        if (state !== 'present') return;
        show('removed');
        status.textContent = `"${name}" removed from this example. undo is available.`;
        undo.focus();
        announce(group, 'remove');
      });
      binding.on(undo, 'click', () => {
        if (state !== 'removed') return;
        show('present');
        status.textContent = `"${name}" restored to this example.`;
        remove.focus();
        announce(group, 'restore');
      });
      binding.on(dismiss, 'click', () => {
        if (state !== 'removed') return;
        show('dismissed');
        status.textContent = `receipt dismissed. "${name}" is still removed from this example.`;
        reset.focus();
        announce(group, 'close');
      });
      binding.on(reset, 'click', () => {
        if (state !== 'dismissed') return;
        show('present');
        status.textContent = `example reset. "${name}" is back in the reading list.`;
        remove.focus();
        announce(group, 'restore');
      });
    });
    once(root, '[data-sf-split]', 'split', (group, binding) => {
      const button = group.querySelector('[data-sf-split-toggle]');
      const reset = group.querySelector('[data-sf-split-reset]');
      if (!button || !reset) return false;

      function set(open) {
        group.classList.toggle('is-separated', open);
        button.setAttribute('aria-pressed', String(open));
        const label = button.querySelector('[data-motion-label]');
        if (label) label.textContent = open ? 'bring them together' : 'separate the shapes';
        const state = group.querySelector('[data-motion-state]');
        if (state) state.textContent = open ? 'apart' : 'together';
      }
      binding.on(button, 'click', () => set(!group.classList.contains('is-separated')));
      binding.on(reset, 'click', () => set(false));
    });
    once(root, '[data-sf-motion]', 'motion', (group, binding) => {
      const kind = group.dataset.sfMotion;
      const play = group.querySelector('[data-sf-play]');
      const reset = group.querySelector('[data-sf-reset]');
      const status = group.querySelector('[data-sf-motion-status]');
      const items = [...group.querySelectorAll('[data-sf-motion-item]')];
      const body = group.querySelector('[data-sf-expand-body]');
      if (!['expand', 'reveal', 'stagger', 'direction'].includes(kind) || !play || !reset || !status) return false;
      if (kind === 'expand' ? !body : !items.length) return false;

      let animations = [];
      let run = 0;
      let open = kind === 'expand' && !body.hidden;
      const timing = { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' };
      function cancel() {
        run++;
        const previous = animations;
        animations = [];
        previous.forEach(animation => {
          if (!animation) return;
          try {
            animation.cancel();
          } catch (error) {
            report('motion', error);
          }
        });
      }
      binding.cleanup(() => {
        const wasPlaying = animations.length > 0;
        cancel();
        if (kind === 'expand') {
          body.style.height = '';
          body.hidden = !open;
          play.setAttribute('aria-expanded', String(open));
          if (wasPlaying) status.textContent = open ? 'open' : 'closed';
        } else if (wasPlaying) {
          status.textContent = 'ready';
        }
      });
      // This listener is owned by the component, not an immortal global handler.
      binding.on(reduced, 'change', () => {
        if (!reduced.matches) return;
        animations.forEach(animation => {
          if (!animation) return;
          try {
            animation.finish();
          } catch (error) {
            report('motion', error);
          }
        });
      });

      function start() {
        const height = body?.getBoundingClientRect().height || 0;
        cancel();
        const thisRun = run;
        if (kind === 'expand') {
          open = !open;
          play.setAttribute('aria-expanded', String(open));
          body.hidden = false;
          body.style.height = 'auto';
          const target = open ? body.scrollHeight : 0;
          const animation = animate(body, [{ height: `${height}px` }, { height: `${target}px` }], timing);
          animations.push(animation);
          const finish = () => {
            if (thisRun !== run) return;
            cancel();
            body.style.height = '';
            body.hidden = !open;
            status.textContent = open ? 'open' : 'closed';
          };
          status.textContent = open ? 'opening' : 'closing';
          if (animation) animation.finished.then(finish, () => {});
          else finish();
          return;
        }
        items.forEach((item, index) => {
          const frames = kind === 'reveal'
            ? [{ transform: 'translateY(105%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }]
            : kind === 'stagger'
              ? [{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }]
              : [{ transform: 'scale(1)' }, { transform: 'scale(.95)', offset: .5 }, { transform: 'scale(1)' }];
          const animation = animate(item, frames, { ...timing, delay: kind === 'stagger' ? index * 70 : 0 });
          if (animation) animations.push(animation);
          if (kind === 'direction') {
            const cap = item.querySelector('.sf-button__cap');
            if (cap) {
              const spin = animate(cap, [
                { transform: 'translateX(0)' },
                { transform: 'translateX(4px)' },
                { transform: 'translateX(0)' }
              ], timing);
              if (spin) animations.push(spin);
            }
          }
        });
        status.textContent = animations.length ? 'playing' : 'ready';
        Promise.all(animations.map(animation => animation.finished.catch(() => {}))).then(() => {
          if (thisRun !== run) return;
          status.textContent = 'ready';
          cancel();
        });
      }
      binding.on(play, 'click', start);
      if (kind === 'direction') items.forEach(item => binding.on(item, 'click', start));
      binding.on(reset, 'click', () => {
        cancel();
        open = false;
        if (body) {
          body.hidden = true;
          body.style.height = '';
          play.setAttribute('aria-expanded', 'false');
        }
        status.textContent = 'reset';
      });
    });
    // Slider: keep --sf-fill and the output in sync; seed tick marks when
    // the step count is small enough to read.
    once(root, '[data-sf-slider]', 'slider', (wrap, binding) => {
      const input = wrap.querySelector('input[type="range"].sf-slider__input');
      if (!input) return false;
      const out = wrap.querySelector('.sf-slider__value');
      const unit = wrap.dataset.sfUnit || '';
      const update = () => {
        const min = parseFloat(input.min || 0);
        const max = parseFloat(input.max || 100);
        const pct = max > min ? ((input.value - min) / (max - min)) * 100 : 0;
        input.style.setProperty('--sf-fill', `${pct}%`);
        if (out) out.textContent = `${input.value}${unit}`;
      };
      update();
      binding.on(input, 'input', update);
      const min = parseFloat(input.min || 0);
      const max = parseFloat(input.max || 100);
      const step = parseFloat(input.step || 1);
      const count = step > 0 ? Math.round((max - min) / step) : 0;
      if (count >= 1 && count <= 20) {
        const ticks = document.createElement('div');
        ticks.className = 'sf-slider__ticks';
        ticks.setAttribute('aria-hidden', 'true');
        for (let i = 0; i <= count; i += 1) {
          ticks.appendChild(document.createElement('span'));
        }
        (wrap.querySelector('.sf-slider__body') || wrap).appendChild(ticks);
        binding.cleanup(() => ticks.remove());
      }
    });
    // Stepper: icon buttons step the number input, clamp, announce through
    // native input/change events; press-and-hold repeats; bounds get
    // aria-disabled so the button stays focusable but inert.
    once(root, '[data-sf-stepper]', 'stepper', (group, binding) => {
      const input = group.querySelector('.sf-stepper__input');
      const buttons = [...group.querySelectorAll('.sf-button--icon')];
      const minus = group.querySelector('[data-sf-stepper-down]') || buttons[0];
      const plus = group.querySelector('[data-sf-stepper-up]') || buttons[1];
      if (!input || !minus || !plus) return false;
      const min = () => (input.min === '' ? -Infinity : parseFloat(input.min));
      const max = () => (input.max === '' ? Infinity : parseFloat(input.max));
      const clamp = () => {
        const v = parseFloat(input.value);
        if (Number.isNaN(v)) input.value = min() === -Infinity ? 0 : min();
        else if (v < min()) input.value = min();
        else if (v > max()) input.value = max();
      };
      const sync = () => {
        clamp();
        const v = parseFloat(input.value);
        minus.setAttribute('aria-disabled', v <= min() ? 'true' : 'false');
        plus.setAttribute('aria-disabled', v >= max() ? 'true' : 'false');
        const digits = Math.max(
          String(input.value).length,
          min() === -Infinity ? 0 : String(Math.abs(min())).length,
          max() === Infinity ? 3 : String(Math.abs(max())).length);
        input.style.setProperty('--sf-stepper-digits', digits);
      };
      const step = dir => {
        const before = input.value;
        dir < 0 ? input.stepDown() : input.stepUp();
        clamp();
        if (input.value !== before) {
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }
        sync();
      };
      const pressed = btn => btn.getAttribute('aria-disabled') === 'true';
      binding.on(minus, 'click', () => { if (!pressed(minus)) step(-1); });
      binding.on(plus, 'click', () => { if (!pressed(plus)) step(1); });
      binding.on(input, 'change', sync);
      binding.on(input, 'blur', sync);
      [[minus, -1], [plus, 1]].forEach(([btn, dir]) => {
        let delay = null;
        let repeat = null;
        const stop = () => {
          clearTimeout(delay);
          clearInterval(repeat);
          delay = repeat = null;
        };
        binding.on(btn, 'pointerdown', () => {
          if (pressed(btn)) return;
          stop();
          delay = setTimeout(() => {
            repeat = setInterval(() => {
              if (pressed(btn)) return stop();
              step(dir);
            }, 70);
          }, 450);
        });
        ['pointerup', 'pointerleave', 'blur'].forEach(type =>
          binding.on(btn, type, stop));
        binding.on(btn, 'keydown', e => { if (e.key === 'Escape') stop(); });
        binding.cleanup(stop);
      });
      sync();
    });
    // Select: a progressively enhanced native select. The native element
    // stays the form value (visually hidden); the trigger is a select-only
    // combobox and the options live in a listbox popover.
    once(root, '[data-sf-select]', 'select', (wrap, binding) => {
      const native = wrap.querySelector('select.sf-select__native');
      if (!native) return false;
      const labelEl = native.id
        ? document.querySelector(`label[for="${CSS.escape(native.id)}"]`)
        : null;

      const uid = `sf-select-${Math.random().toString(36).slice(2, 9)}`;
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'sf-select__trigger';
      trigger.id = `${uid}-trigger`;
      trigger.setAttribute('role', 'combobox');
      trigger.setAttribute('aria-haspopup', 'listbox');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', `${uid}-list`);
      trigger.setAttribute('data-sf-sound', 'off');
      const valueEl = document.createElement('span');
      valueEl.className = 'sf-select__value';
      const chev = document.createElement('span');
      chev.className = 'sf-select__chevron';
      chev.setAttribute('aria-hidden', 'true');
      chev.innerHTML = iconSvg('chevron-down');
      trigger.append(valueEl, chev);

      const list = document.createElement('div');
      list.className = 'sf-select__list';
      list.id = `${uid}-list`;
      list.setAttribute('role', 'listbox');
      list.tabIndex = -1;
      const usePopover = typeof list.showPopover === 'function';
      if (usePopover) list.setAttribute('popover', 'manual');
      else list.hidden = true;

      if (labelEl) {
        if (!labelEl.id) labelEl.id = `${uid}-label`;
        trigger.setAttribute('aria-labelledby',
          `${labelEl.id} ${trigger.id}`);
      }

      let open = false;
      let active = -1;
      let typed = '';
      let typedAt = 0;
      let options = [];
      let guardScroll = false;

      const build = () => {
        list.textContent = '';
        options = [];
        let i = 0;
        const addOption = (opt, host) => {
          const el = document.createElement('div');
          el.className = 'sf-select__option';
          el.id = `${uid}-opt-${i}`;
          el.setAttribute('role', 'option');
          el.setAttribute('data-value', opt.value);
          el.setAttribute('aria-selected',
            native.selectedIndex === i ? 'true' : 'false');
          if (opt.disabled || opt.closest('optgroup')?.disabled) {
            el.setAttribute('aria-disabled', 'true');
          }
          const label = document.createElement('span');
          label.textContent = opt.textContent.trim();
          const mark = document.createElement('span');
          mark.className = 'sf-select__check';
          mark.setAttribute('aria-hidden', 'true');
          mark.innerHTML = iconSvg('check');
          el.append(label, mark);
          host.appendChild(el);
          options.push({ el, opt });
          i += 1;
        };
        [...native.children].forEach(child => {
          if (child.tagName === 'OPTGROUP') {
            const group = document.createElement('div');
            group.setAttribute('role', 'group');
            group.setAttribute('aria-label', child.label || '');
            const gLabel = document.createElement('div');
            gLabel.className = 'sf-select__group-label';
            gLabel.textContent = child.label || '';
            group.appendChild(gLabel);
            [...child.children].forEach(o => addOption(o, group));
            list.appendChild(group);
          } else if (child.tagName === 'OPTION') {
            addOption(child, list);
          }
        });
      };
      build();

      const enabledIdx = () =>
        options.map((o, idx) => idx)
          .filter(idx => !options[idx].el.hasAttribute('aria-disabled'));
      const setActive = idx => {
        active = idx;
        options.forEach((o, j) =>
          o.el.toggleAttribute('data-active', j === idx));
        if (idx >= 0) {
          trigger.setAttribute('aria-activedescendant', options[idx].el.id);
          // keep the option inside the list's own scroll box; a document
          // scrollIntoView would trip the ancestor scroll-close handler
          const r = options[idx].el.getBoundingClientRect();
          const lr = list.getBoundingClientRect();
          if (r.top < lr.top) list.scrollTop -= lr.top - r.top;
          else if (r.bottom > lr.bottom)
            list.scrollTop += r.bottom - lr.bottom;
        } else {
          trigger.removeAttribute('aria-activedescendant');
        }
      };
      const move = delta => {
        const en = enabledIdx();
        if (!en.length) return;
        let pos = en.indexOf(active);
        if (pos < 0) pos = delta < 0 ? en.length : -1;
        pos = Math.min(en.length - 1, Math.max(0, pos + delta));
        setActive(en[pos]);
      };
      const typeahead = char => {
        typed = (Date.now() - typedAt < 500 ? typed : '') + char;
        typedAt = Date.now();
        const hit = enabledIdx().find(idx =>
          options[idx].opt.textContent.trim().toLowerCase()
            .startsWith(typed.toLowerCase()));
        return hit ?? -1;
      };

      const sync = () => {
        const cur = native.selectedIndex;
        valueEl.textContent = cur >= 0
          ? native.options[cur].textContent.trim() : '';
        valueEl.classList.toggle('sf-select__value--empty', cur < 0);
        options.forEach((o, j) => o.el.setAttribute('aria-selected',
          o.opt === native.options[cur] ? 'true' : 'false'));
      };
      const commitIdx = idx => {
        if (idx < 0) return;
        native.value = options[idx].opt.value;
        sync();
        native.dispatchEvent(new Event('input', { bubbles: true }));
        native.dispatchEvent(new Event('change', { bubbles: true }));
        announce(wrap, 'select');
      };

      const position = () => {
        const r = trigger.getBoundingClientRect();
        const gap = 8;
        const below = window.innerHeight - r.bottom - gap;
        const above = r.top - gap;
        const h = Math.min(list.offsetHeight || 240, 320);
        const side = below >= Math.min(h, 200) || below >= above
          ? 'bottom' : 'top';
        list.style.maxHeight =
          `${Math.min(320, Math.max(120, side === 'bottom' ? below : above))}px`;
        list.style.width = `${r.width}px`;
        list.style.left =
          `${Math.min(Math.max(8, r.left), Math.max(8, window.innerWidth - r.width - 8))}px`;
        list.style.top = side === 'bottom'
          ? `${r.bottom + gap}px` : `${r.top - gap - list.offsetHeight}px`;
        list.dataset.side = side;
      };
      const openList = () => {
        if (open || native.disabled) return;
        open = true;
        trigger.setAttribute('aria-expanded', 'true');
        if (usePopover) {
          list.hidden = false;
          try { list.showPopover(); } catch (e) { /* already open */ }
        } else {
          list.classList.add('sf-select__list--absolute');
          list.hidden = false;
        }
        const sel = options.findIndex(o => o.opt === native.options[native.selectedIndex]);
        // scrollIntoView during open fires scroll listeners; do not let
        // our own scroll-close tear the fresh list down.
        guardScroll = true;
        position();
        setActive(sel >= 0 && !options[sel].el.hasAttribute('aria-disabled')
          ? sel : enabledIdx()[0] ?? -1);
        binding.timeout(() => { guardScroll = false; }, 0);
        announce(wrap, 'open');
      };
      const closeList = (committed = false) => {
        if (!open) return;
        open = false;
        trigger.setAttribute('aria-expanded', 'false');
        setActive(-1);
        if (usePopover) {
          try { list.hidePopover(); } catch (e) { /* already closed */ }
        } else {
          list.hidden = true;
        }
        if (!committed) announce(wrap, 'close');
      };

      binding.on(trigger, 'click', e => {
        e.preventDefault();
        if (open) closeList(); else openList();
      });

      binding.on(trigger, 'keydown', e => {
        const k = e.key;
        if (!open) {
          if (k === 'Enter' || k === ' ' ||
              k === 'ArrowDown' || k === 'ArrowUp') {
            e.preventDefault();
            openList();
            if (k === 'ArrowUp') setActive(enabledIdx().at(-1) ?? -1);
          } else if (k === 'Home' || k === 'End') {
            const en = enabledIdx();
            if (!en.length) return;
            e.preventDefault();
            commitIdx(k === 'Home' ? en[0] : en[en.length - 1]);
          } else if (k.length === 1 && /\S/.test(k)) {
            const idx = typeahead(k);
            if (idx >= 0) { e.preventDefault(); commitIdx(idx); }
          }
          return;
        }
        if (k === 'ArrowDown') { e.preventDefault(); move(1); }
        else if (k === 'ArrowUp') { e.preventDefault(); move(-1); }
        else if (k === 'PageDown') { e.preventDefault(); move(10); }
        else if (k === 'PageUp') { e.preventDefault(); move(-10); }
        else if (k === 'Home' || k === 'End') {
          const en = enabledIdx();
          if (!en.length) return;
          e.preventDefault();
          setActive(k === 'Home' ? en[0] : en[en.length - 1]);
        } else if (k === 'Enter' || k === ' ') {
          e.preventDefault();
          commitIdx(active);
          closeList(true);
          trigger.focus();
        } else if (k === 'Escape') {
          e.preventDefault();
          closeList();
          trigger.focus();
        } else if (k === 'Tab') {
          commitIdx(active);
          closeList(true);
        } else if (k.length === 1 && /\S/.test(k)) {
          const idx = typeahead(k);
          if (idx >= 0) setActive(idx);
        }
      });

      binding.on(list, 'pointerover', e => {
        const opt = e.target.closest('.sf-select__option');
        if (!opt || opt.hasAttribute('aria-disabled')) return;
        setActive(options.findIndex(o => o.el === opt));
      });
      binding.on(list, 'click', e => {
        const opt = e.target.closest('.sf-select__option');
        if (!opt || opt.hasAttribute('aria-disabled')) return;
        commitIdx(options.findIndex(o => o.el === opt));
        closeList(true);
        trigger.focus();
      });
      const onDocDown = e => {
        if (open && !wrap.contains(e.target) && !list.contains(e.target))
          closeList();
      };
      const onScroll = e => {
        if (open && !guardScroll && !list.contains(e.target)) closeList();
      };
      const onResize = () => { if (open) closeList(); };
      binding.on(document, 'pointerdown', onDocDown, true);
      binding.on(document, 'scroll', onScroll, true);
      binding.on(window, 'resize', onResize);

      if (labelEl) binding.on(labelEl, 'click', e => {
        e.preventDefault();
        trigger.focus();
      });
      binding.on(native, 'change', sync);
      const form = wrap.closest('form');
      if (form) binding.on(form, 'reset', () => {
        binding.timeout(sync, 0);
      });
      const mo = new MutationObserver(() => { build(); sync(); });
      mo.observe(native, {
        childList: true, subtree: true,
        attributes: true, attributeFilter: ['selected', 'disabled', 'label']
      });
      const moSelf = new MutationObserver(() => {
        trigger.toggleAttribute('aria-disabled', native.disabled);
        if (native.disabled) trigger.setAttribute('aria-disabled', 'true');
        else trigger.removeAttribute('aria-disabled');
        if (native.getAttribute('aria-invalid') === 'true')
          trigger.setAttribute('aria-invalid', 'true');
        else trigger.removeAttribute('aria-invalid');
        if (native.disabled && open) closeList();
      });
      moSelf.observe(native, {
        attributes: true, attributeFilter: ['disabled', 'aria-invalid']
      });
      if (native.disabled) trigger.setAttribute('aria-disabled', 'true');
      if (native.getAttribute('aria-invalid') === 'true')
        trigger.setAttribute('aria-invalid', 'true');

      native.classList.add('sf-sr-only');
      native.setAttribute('aria-hidden', 'true');
      native.tabIndex = -1;
      native.after(trigger);
      trigger.after(list);
      sync();

      binding.cleanup(() => {
        mo.disconnect();
        moSelf.disconnect();
        if (open) closeList();
        trigger.remove();
        list.remove();
        native.classList.remove('sf-sr-only');
        native.removeAttribute('aria-hidden');
        native.removeAttribute('tabindex');
      });
    });
    // Pagination: clicking a page moves aria-current; prev/next walk the
    // list; the ends disable via aria-disabled. Press/release sounds come
    // from the shared button mapping, so the feedback event is muted for
    // sound.js and exists only for other listeners.
    once(root, '[data-sf-pagination]', 'pagination', (nav, binding) => {
      const pages = [...nav.querySelectorAll('.sf-pagination__pages button')];
      if (!pages.length) return false;
      const prev = nav.querySelector('.sf-pagination__prev');
      const next = nav.querySelector('.sf-pagination__next');
      const status = nav.querySelector('.sf-pagination__status');
      const current = () =>
        pages.findIndex(b => b.getAttribute('aria-current') === 'page');
      const sync = () => {
        const cur = current();
        if (prev) prev.setAttribute('aria-disabled', cur <= 0 ? 'true' : 'false');
        if (next) next.setAttribute('aria-disabled',
          cur < 0 || cur >= pages.length - 1 ? 'true' : 'false');
        if (status) status.textContent = `${cur + 1} of ${pages.length}`;
      };
      const select = index => {
        if (index < 0 || index >= pages.length || index === current()) return;
        pages.forEach(p => p.removeAttribute('aria-current'));
        pages[index].setAttribute('aria-current', 'page');
        nav.dispatchEvent(new CustomEvent('sifui:feedback', {
          bubbles: true, detail: { role: 'select', silent: true }
        }));
        sync();
      };
      pages.forEach((b, i) => binding.on(b, 'click', () => select(i)));
      if (prev) binding.on(prev, 'click', () => select(current() - 1));
      if (next) binding.on(next, 'click', () => select(current() + 1));
      sync();
    });
    // Tooltip: hover/focus shows the role=tooltip popover near its host;
    // hoverable, Escape-dismissible, one at a time.
    once(root, '[data-sf-tooltip]', 'tooltip', (host, binding) => {
      const trigger = host.querySelector(
        'button, a, input, select, textarea, [tabindex]');
      const tip = host.querySelector('.sf-tooltip[role="tooltip"], .sf-tooltip');
      if (!trigger || !tip) return false;
      const usePopover = typeof tip.showPopover === 'function'
        && tip.hasAttribute('popover');
      let open = false;
      let showTimer = null;
      let hideTimer = null;
      let exitTimer = null;
      const position = () => {
        const r = trigger.getBoundingClientRect();
        const tr = tip.getBoundingClientRect();
        const gap = 8;
        let side = 'top';
        let top = r.top - tr.height - gap;
        if (top < 8) {
          side = 'bottom';
          top = r.bottom + gap;
        }
        let left = r.left + r.width / 2 - tr.width / 2;
        left = Math.min(Math.max(8, left),
          window.innerWidth - tr.width - 8);
        tip.dataset.side = side;
        tip.style.top = `${top}px`;
        tip.style.left = `${left}px`;
      };
      const closeNow = () => {
        open = false;
        tip.classList.remove('is-open', 'is-leaving');
        if (usePopover) {
          try { tip.hidePopover(); } catch (e) { /* already closed */ }
        } else {
          tip.hidden = true;
        }
        if (tooltipOpen === closeNow) tooltipOpen = null;
      };
      const show = instant => {
        if (open) return;
        clearTimeout(hideTimer);
        clearTimeout(exitTimer);
        if (tooltipOpen && tooltipOpen !== closeNow) tooltipOpen();
        const go = () => {
          open = true;
          tooltipOpen = closeNow;
          if (usePopover) {
            tip.hidden = false;
            try { tip.showPopover(); } catch (e) { /* already open */ }
          } else {
            tip.classList.add('sf-tooltip--absolute');
            tip.hidden = false;
          }
          position();
          requestAnimationFrame(() => tip.classList.add('is-open'));
        };
        clearTimeout(showTimer);
        if (instant || Date.now() - tooltipLastHide < 300) go();
        else showTimer = setTimeout(go, 450);
      };
      const hide = (delay = 100) => {
        clearTimeout(showTimer);
        if (!open) return;
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => {
          open = false;
          tooltipLastHide = Date.now();
          tip.classList.remove('is-open');
          tip.classList.add('is-leaving');
          exitTimer = setTimeout(closeNow, reduced.matches ? 0 : 90);
        }, delay);
      };
      // Hoverable (WCAG 1.4.13): the 100ms grace lets the pointer cross.
      binding.on(host, 'pointerenter', () => show(false));
      binding.on(host, 'pointerleave', () => hide(100));
      binding.on(tip, 'pointerenter', () => clearTimeout(hideTimer));
      binding.on(tip, 'pointerleave', () => hide(100));
      // Focus-visible opens at once; plain blur closes.
      binding.on(trigger, 'focus', () => {
        if (trigger.matches(':focus-visible')) show(true);
      });
      binding.on(trigger, 'blur', () => hide(0));
      const onKey = e => { if (e.key === 'Escape' && open) hide(0); };
      const onScroll = () => { if (open) hide(0); };
      binding.on(document, 'keydown', onKey);
      binding.on(document, 'scroll', onScroll, true);
      binding.cleanup(() => {
        clearTimeout(showTimer);
        clearTimeout(hideTimer);
        clearTimeout(exitTimer);
        if (open) closeNow();
      });
    });
    return root;
  }
  // Not frozen: scripts/sound.js attaches SifUI.sound when loaded.
  window.SifUI = { init, destroy, source };
})();

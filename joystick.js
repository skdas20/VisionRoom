export function connectJoystick(pad, onMove) {
  const stick = pad.querySelector('button');
  const deadzone = .12;
  let pointer = null;

  function update(event) {
    const { left, top, width, height } = stick.getBoundingClientRect();
    const reach = Math.min(width, height) * .32;
    const dx = event.clientX - left - width / 2;
    const dy = event.clientY - top - height / 2;
    const distance = Math.hypot(dx, dy);
    const strength = Math.min(distance / reach, 1);
    const scale = distance ? Math.min(reach / distance, 1) : 0;
    stick.style.setProperty('--stick-x', `${dx * scale}px`);
    stick.style.setProperty('--stick-y', `${dy * scale}px`);
    const throttle = Math.max(0, (strength - deadzone) / (1 - deadzone));
    onMove(distance ? dx / distance * throttle : 0, distance ? -dy / distance * throttle : 0);
  }

  function center() {
    const previous = pointer;
    pointer = null;
    stick.removeAttribute('data-dragging');
    stick.style.setProperty('--stick-x', '0px');
    stick.style.setProperty('--stick-y', '0px');
    onMove(0, 0);
    if (previous !== null && stick.hasPointerCapture(previous)) stick.releasePointerCapture(previous);
  }

  stick.addEventListener('pointerdown', event => {
    if (pointer !== null || event.button !== 0 || pad.hidden) return;
    event.preventDefault();
    pointer = event.pointerId;
    stick.setAttribute('data-dragging', '');
    stick.setPointerCapture(pointer);
    update(event);
  });
  stick.addEventListener('pointermove', event => {
    if (event.pointerId === pointer) update(event);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    stick.addEventListener(name, event => {
      if (event.pointerId === pointer) center();
    });
  }
  window.addEventListener('blur', center);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) center();
  });
  return {
    center,
    setVisible(visible, mode) {
      if (!visible) center();
      pad.hidden = !visible;
      stick.setAttribute('aria-label', mode==='Helm'?'Boat movement joystick':mode==='Drive'?'Driving joystick':'Walking joystick');
      pad.querySelector('.joystick-label').textContent = mode;
    },
  };
}

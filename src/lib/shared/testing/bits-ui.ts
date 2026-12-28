import userEvent from '@testing-library/user-event';

// Bits UI sets pointer-events: none on the body while a menu is open: this check is disabled
export const user = userEvent.setup({ pointerEventsCheck: 0 });

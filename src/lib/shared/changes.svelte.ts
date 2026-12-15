// Counter bumped after a write that another part of the same page may display
// (e.g. an event created in the calendar, shown in the home summary)
export const changes = $state({ version: 0 });

export const notifyChange = () => {
	changes.version++;
};

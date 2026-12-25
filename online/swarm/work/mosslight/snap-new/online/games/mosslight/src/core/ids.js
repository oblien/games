// What a seat id looks like, in one place. People have 20 hex digits in a room and a UUID while they play alone, saves of the
// old game say 'solo', Locals are 'bot-3'. Every stored world is checked with this, so a wrong format would throw away a whole save.
export const isSeat = (id) => typeof id === 'string' && /^(solo|[a-f0-9]{20}|[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}|bot-\d{1,2})$/.test(id);
export const isLocal = (id) => typeof id === 'string' && id.startsWith('bot-');

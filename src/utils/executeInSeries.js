/**
 * Execute a list of functions one after the other.
 *
 * Functions can be synchronous or asynchronous; they will always be
 * executed in the order of the list. A rejection from one callable does
 * not prevent the remaining callables from running; all errors are
 * collected and re-thrown as an AggregateError once the series completes.
 *
 * @param {Function[]} callbacks - The functions to execute
 * @param {Array} args - The arguments passed to each function
 */
export default async (callables, args) => {
    const errors = [];
    for (const cb of callables) {
        try {
            await cb(...args);
        } catch (err) {
            errors.push(err);
        }
    }
    if (errors.length === 1) throw errors[0];
    if (errors.length > 1) throw new AggregateError(errors, 'One or more calls failed'); // eslint-disable-line no-undef
};

import bySpecies from './bySpecies';

import * as executeInSeries from '../utils/executeInSeries';
import * as wait from '../utils/wait';

jest.useFakeTimers('legacy');

describe('bySpecies', () => {
    beforeEach(() => {});

    it('should contains stop function', async () => {
        const strategies = bySpecies({ nb: 2 })();
        expect(typeof strategies.stop === 'function').toBe(true);
    });

    it('should call executeInSeries by species', async () => {
        const executeInSeriesSpy = jest.spyOn(executeInSeries, 'default').mockImplementation();
        const waitSpy = jest.spyOn(wait, 'default').mockImplementation();

        const gremlins = [{ name: 'firstGremlins' }, { name: 'secondGremlins' }];
        const strategies = bySpecies({ nb: 2 })();

        await expect(strategies(gremlins)).resolves.toBe();

        expect(waitSpy).toHaveBeenCalledTimes(4);
        expect(executeInSeriesSpy).toHaveBeenCalledTimes(4);
        expect(executeInSeriesSpy).toHaveBeenNthCalledWith(1, [{ name: 'firstGremlins' }], []);
        expect(executeInSeriesSpy).toHaveBeenNthCalledWith(2, [{ name: 'firstGremlins' }], []);
        expect(executeInSeriesSpy).toHaveBeenNthCalledWith(3, [{ name: 'secondGremlins' }], []);
        expect(executeInSeriesSpy).toHaveBeenNthCalledWith(4, [{ name: 'secondGremlins' }], []);
    });
});

describe('COV-05: bySpecies stop() branch', () => {
    it('returns early without executing gremlins when stopped before invoke', async () => {
        const executeInSeriesSpy = jest.spyOn(executeInSeries, 'default').mockImplementation();
        const waitSpy = jest.spyOn(wait, 'default').mockImplementation();

        const gremlins = [{ name: 'firstGremlins' }, { name: 'secondGremlins' }];
        const strategies = bySpecies({ nb: 100 })();
        strategies.stop();

        await expect(strategies(gremlins)).resolves.toBe();

        expect(waitSpy).toHaveBeenCalledTimes(1);
        expect(executeInSeriesSpy).toHaveBeenCalledTimes(0);
    });

    it('returns early when stopped mid-loop after the first wave', async () => {
        const executeInSeriesSpy = jest.spyOn(executeInSeries, 'default').mockImplementation();
        const waitSpy = jest.spyOn(wait, 'default').mockImplementation();

        const gremlins = [{ name: 'firstGremlins' }];
        const strategies = bySpecies({ nb: 1 })();

        await strategies(gremlins);

        strategies.stop();

        await expect(strategies(gremlins)).resolves.toBe();

        expect(executeInSeriesSpy).toHaveBeenCalledTimes(1);
        expect(waitSpy).toHaveBeenCalledTimes(2);
    });
});

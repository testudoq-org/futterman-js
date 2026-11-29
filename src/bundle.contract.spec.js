import { createHorde } from './index.js';
import futterman from '../dist/futterman.min.js';
import { runInContext, createContext } from 'vm';

describe('futterman.js bundle contract', () => {
    describe('SPEC-FUTTERMAN-API-01: production UMD bundle exposes public API', () => {
        it('exposes createHorde as a function', () => {
            expect(typeof futterman.createHorde).toBe('function');
        });

        it('exposes species object with all species', () => {
            expect(futterman.species).toEqual({
                clicker: expect.any(Function),
                toucher: expect.any(Function),
                formFiller: expect.any(Function),
                scroller: expect.any(Function),
                typer: expect.any(Function),
                stripe: expect.any(Function),
                mohawk: expect.any(Function),
                electric: expect.any(Function),
                daffy: expect.any(Function),
            });
        });

        it('exposes mogwais object with all mogwais', () => {
            expect(futterman.mogwais).toEqual({
                alert: expect.any(Function),
                fps: expect.any(Function),
                gizmo: expect.any(Function),
            });
        });

        it('exposes strategies object with all strategies', () => {
            expect(futterman.strategies).toEqual({
                distribution: expect.any(Function),
                bySpecies: expect.any(Function),
                allTogether: expect.any(Function),
            });
        });

        it('exposes Chance constructor', () => {
            expect(typeof futterman.Chance).toBe('function');
        });

        it('exposes allSpecies array', () => {
            expect(Array.isArray(futterman.allSpecies)).toBe(true);
            expect(futterman.allSpecies).toHaveLength(9);
        });

        it('exposes allMogwais array', () => {
            expect(Array.isArray(futterman.allMogwais)).toBe(true);
            expect(futterman.allMogwais).toHaveLength(3);
        });
    });

    describe('SPEC-FUTTERMAN-API-02: bundle does not expose legacy gremlins global', () => {
        it('defines window.futterman when loaded in a browser context', () => {
            const bundle = require('fs').readFileSync(
                require('path').resolve(__dirname, '../dist/futterman.min.js'),
                'utf-8',
            );
            const sandbox = { console };
            sandbox.window = sandbox;
            sandbox.globalThis = sandbox;
            runInContext(bundle, createContext(sandbox));
            expect(sandbox.futterman).toBeDefined();
            expect(typeof sandbox.futterman.createHorde).toBe('function');
        });

        it('does not define window.gremlins in a browser context', () => {
            const bundle = require('fs').readFileSync(
                require('path').resolve(__dirname, '../dist/futterman.min.js'),
                'utf-8',
            );
            const sandbox = { console };
            sandbox.window = sandbox;
            sandbox.globalThis = sandbox;
            runInContext(bundle, createContext(sandbox));
            expect(sandbox.gremlins).toBeUndefined();
        });
    });
});

describe('source API parity', () => {
    it('createHorde is exported from source', () => {
        expect(typeof createHorde).toBe('function');
    });
});

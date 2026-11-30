import Chance from 'chance';

import clicker from './species/clicker';
import toucher from './species/toucher';
import formFiller from './species/formFiller';
import scroller from './species/scroller';
import typer from './species/typer';
import stripe from './species/stripe';
import mohawk from './species/mohawk';
import electric from './species/electric';
import daffy from './species/daffy';

import alert from './mogwais/alert';
import fps from './mogwais/fps';
import gizmo from './mogwais/gizmo';

import distribution from './strategies/distribution';
import bySpecies from './strategies/bySpecies';
import allTogether from './strategies/allTogether';

import executeInSeries from './utils/executeInSeries';

import { conservativePreset } from './preset';

const defaultConfig = {
    species: [clicker(), formFiller(), toucher(), scroller(), typer()],
    mogwais: [fps(), alert(), gizmo()],
    strategies: [distribution()],
    logger: console,
    randomizer: new Chance(),
    window: window,
};

export const createHorde = (userConfig) => {
    const config = { ...defaultConfig, ...userConfig };
    if (userConfig && userConfig.preset === 'conservative' && !userConfig.species) {
        config.species = conservativePreset().species;
    }
    const { logger, randomizer, window } = config;

    const speciesConfig = {
        logger,
        randomizer,
        window,
    };
    const species = config.species.map((specie) => specie(speciesConfig));
    const strategies = config.strategies.map((strat) => strat(randomizer));
    let stopped = false;
    const stop = () => {
        if (stopped) return;
        stopped = true;
        strategies.forEach((strat) => {
            if (typeof strat.stop === 'function') strat.stop();
        });
    };
    const mogwaisConfig = {
        ...speciesConfig,
        stop,
    };
    const mogwais = config.mogwais.map((mogwai) => mogwai(mogwaisConfig));

    const unleash = async () => {
        stopped = false;
        const beforeHorde = [...mogwais];
        const cleansUps = mogwais.map((mogwai) => mogwai.cleanUp).filter((cleanUp) => typeof cleanUp === 'function');

        let originalError = null;
        let cleanupError = null;
        try {
            await executeInSeries(beforeHorde, []);
            const unleashedStrategies = strategies.map((strat) => strat(species));
            await Promise.all(unleashedStrategies);
        } catch (err) {
            originalError = err;
        } finally {
            try {
                await executeInSeries(cleansUps, []);
            } catch (err) {
                cleanupError = err;
            }
        }
        if (originalError) throw originalError;
        if (cleanupError) throw cleanupError;
    };

    return {
        unleash,
        stop,
    };
};

export const species = { clicker, toucher, formFiller, scroller, typer, stripe, mohawk, electric, daffy };
export const allSpecies = Object.values(species).map((specie) => specie());
export const mogwais = { alert, fps, gizmo };
export const allMogwais = Object.values(mogwais).map((mogwai) => mogwai());
export const strategies = { distribution, bySpecies, allTogether };
export { default as Chance } from 'chance';

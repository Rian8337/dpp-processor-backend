import type { ScoreParameters } from "@dpp/shared";
import { SliderHitConverter } from "@rian8337/osu-base";
import { AlgorithmInputError } from "./errors";

/**
 * A beatmap's slider objects, as decoded in the processor's mode. Every slider has one head and one end.
 */
export interface SliderObjectCounts {
    readonly sliders: number;
    readonly ticks: number;
    readonly repeats: number;
}

/**
 * Converts slider hit counts (what the game records) to the miss counts the performance calculators take. Scores
 * without hit counts are returned unchanged.
 *
 * @throws {AlgorithmInputError} With code `INVALID_REQUEST` if a hit count exceeds the beatmap's total.
 */
export function convertSliderHits(
    counts: SliderObjectCounts,
    score: ScoreParameters,
): ScoreParameters {
    const {
        sliderHeadHits,
        sliderTickHits,
        sliderRepeatHits,
        sliderEndHits,
        ...rest
    } = score;

    if (
        sliderHeadHits === undefined ||
        sliderTickHits === undefined ||
        sliderRepeatHits === undefined ||
        sliderEndHits === undefined
    ) {
        return score;
    }

    try {
        return {
            ...rest,
            ...SliderHitConverter.toMisses(counts, {
                heads: sliderHeadHits,
                ticks: sliderTickHits,
                repeats: sliderRepeatHits,
                ends: sliderEndHits,
            }),
        };
    } catch (e) {
        if (e instanceof RangeError) {
            throw new AlgorithmInputError("INVALID_REQUEST", e.message);
        }

        throw e;
    }
}

/**
 * Whether a score carries slider hit counts (the schema guarantees all four or none).
 */
export function hasSliderHits(score: ScoreParameters | undefined): boolean {
    return score?.sliderHeadHits !== undefined;
}

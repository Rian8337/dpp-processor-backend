import type { DanCourseScore } from "@/mongo/documents";
import { Accuracy, ScoreRankUtil, type ScoreRank } from "@rian8337/osu-base";

/**
 * The grade a score earns for a dan course requirement; a higher grade is better (also for misses, as before).
 * An unknown requirement grades 0.
 */
export function danCourseGrade(
    requirementId: string,
    score: DanCourseScore,
): number {
    switch (requirementId) {
        case "score":
            return score.score;
        case "acc":
            return new Accuracy({
                n300: score.perfect,
                n100: score.good,
                n50: score.bad,
                nmiss: score.miss,
            }).value;
        case "combo":
            return score.maxCombo;
        case "m100":
            return score.good;
        case "m300":
            return score.perfect;
        case "m50":
            return score.bad;
        case "miss":
            return score.miss;
        case "rank":
            return rankGrade(score.rank);
        default:
            return 0;
    }
}

const scoreRanks: ReadonlySet<string> = new Set<ScoreRank>([
    "XH",
    "SH",
    "X",
    "S",
    "A",
    "B",
    "C",
    "D",
]);

/**
 * The grade of a rank, from 1 for D to 8 for XH, in the order XH > X > SH > S. An unknown rank grades 1.
 */
function rankGrade(rank: string): number {
    return scoreRanks.has(rank) ? ScoreRankUtil.getValue(rank as ScoreRank) : 1;
}

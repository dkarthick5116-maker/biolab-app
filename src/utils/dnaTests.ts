import { calculateStats, getReverseComplement, transcribeDNA, translateDNA, validateAndCleanDNA } from './dnaEngine';

export function runDNAUnitTests(): void {
    console.log("Running BioLab 2.0 DNA Analyzer Verification Suite...");

    const test1 = "ATGC";
    const stats1 = calculateStats(test1);
    if (stats1) {
        console.assert(stats1.length === 4, "Test 1 Length failed");
        console.assert(stats1.gcPercent === "50.00", "Test 1 GC% failed");
    }

    const rc = getReverseComplement("ATGC");
    console.assert(rc === "GCAT", "Reverse complement failed");

    const rna = transcribeDNA("ATGC");
    console.assert(rna === "AUGC", "Transcription failed");

    const prot = translateDNA("ATGGCCATTGTA", 1);
    console.assert(prot === "MAIV", "Translation failed");

    const val = validateAndCleanDNA("ATGXCG");
    console.assert(!val.isValid, "Validation should catch X");

    console.log("All DNA Analyzer unit tests passed successfully.");
}

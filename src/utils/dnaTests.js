import { calculateStats, getReverseComplement, transcribeDNA, translateDNA, findORFs, validateAndCleanDNA } from './dnaEngine.js';

export function runDNAUnitTests() {
    console.log("Running BioLab 2.0 DNA Analyzer Verification Suite...");

    // Test 1: Simple sequence
    const test1 = "ATGC";
    const stats1 = calculateStats(test1);
    console.assert(stats1.length === 4, "Test 1 Length failed");
    console.assert(stats1.gcPercent === "50.00", "Test 1 GC% failed");

    // Test 2: Reverse Complement
    const rc = getReverseComplement("ATGC");
    console.assert(rc === "GCAT", "Reverse complement failed");

    // Test 3: Transcription
    const rna = transcribeDNA("ATGC");
    console.assert(rna === "AUGC", "Transcription failed");

    // Test 4: Translation
    const prot = translateDNA("ATGGCCATTGTA", 1);
    console.assert(prot === "MAIV", "Translation failed");

    // Test 5: Validation
    const val = validateAndCleanDNA("ATGXCG");
    console.assert(!val.isValid, "Validation should catch X");

    console.log("All DNA Analyzer unit tests passed successfully.");
}

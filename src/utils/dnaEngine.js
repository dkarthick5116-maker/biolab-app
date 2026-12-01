// IUPAC Nucleotide Standards and Complement Map
const COMPLEMENT_MAP = {
    'A': 'T', 'T': 'A', 'G': 'C', 'C': 'G',
    'U': 'A', 'a': 't', 't': 'a', 'g': 'c', 'c': 'g', 'u': 'a',
    'N': 'N', 'R': 'Y', 'Y': 'R', 'S': 'S', 'W': 'W',
    'K': 'M', 'M': 'K', 'B': 'V', 'D': 'H', 'H': 'D', 'V': 'B',
    'n': 'n', 'r': 'y', 'y': 'r', 's': 's', 'w': 'w',
    'k': 'm', 'm': 'k', 'b': 'v', 'd': 'h', 'h': 'd', 'v': 'b'
};

const STANDARD_GENETIC_CODE = {
    'TTT': 'F', 'TTC': 'F', 'TTA': 'L', 'TTG': 'L', 'TCT': 'S', 'TCC': 'S', 'TCA': 'S', 'TCG': 'S',
    'TAT': 'Y', 'TAC': 'Y', 'TAA': '*', 'TAG': '*', 'TGT': 'C', 'TGC': 'C', 'TGA': '*', 'TGG': 'W',
    'CTT': 'L', 'CTC': 'L', 'CTA': 'L', 'CTG': 'L', 'CCT': 'P', 'CCC': 'P', 'CCA': 'P', 'CCG': 'P',
    'CAT': 'H', 'CAC': 'H', 'CAA': 'Q', 'CAG': 'Q', 'CGT': 'R', 'CGC': 'R', 'CGA': 'R', 'CGG': 'R',
    'ATT': 'I', 'ATC': 'I', 'ATA': 'I', 'ATG': 'M', 'ACT': 'T', 'ACC': 'T', 'ACA': 'T', 'ACG': 'T',
    'AAT': 'N', 'AAC': 'N', 'AAA': 'K', 'AAG': 'K', 'AGT': 'S', 'AGC': 'S', 'AGA': 'R', 'AGG': 'R',
    'GTT': 'V', 'GTC': 'V', 'GTA': 'V', 'GTG': 'V', 'GCT': 'A', 'GCC': 'A', 'GCA': 'A', 'GCG': 'A',
    'GAT': 'D', 'GAC': 'D', 'GAA': 'E', 'GAG': 'E', 'GGT': 'G', 'GGC': 'G', 'GGA': 'G', 'GGG': 'G'
};

export function parseFastaOrRaw(input) {
    const lines = input.split(/\r?\n/);
    let header = '';
    let seqLines = [];

    for (let line of lines) {
        if (line.startsWith('>')) {
            if (!header) header = line.slice(1).trim();
        } else {
            seqLines.push(line.trim());
        }
    }
    const rawSeq = seqLines.join('').replace(/\s+/g, '');
    return { header, rawSeq };
}

export function validateAndCleanDNA(rawSeq) {
    const upper = rawSeq.toUpperCase();
    const validChars = new Set(['A', 'T', 'G', 'C', 'N', 'R', 'Y', 'S', 'W', 'K', 'M', 'B', 'D', 'H', 'V']);
    const invalidPositions = [];

    for (let i = 0; i < upper.length; i++) {
        if (!validChars.has(upper[i])) {
            invalidPositions.push({ char: upper[i], index: i + 1 });
        }
    }

    return {
        cleaned: upper,
        isValid: invalidPositions.length === 0,
        invalidPositions
    };
}

export function calculateStats(seq) {
    const length = seq.length;
    if (length === 0) return null;

    let counts = { A: 0, T: 0, G: 0, C: 0, Ambiguous: 0 };
    for (let char of seq) {
        if (counts[char] !== undefined) {
            counts[char]++;
        } else {
            counts.Ambiguous++;
        }
    }

    const gcCount = counts.G + counts.C;
    const atCount = counts.A + counts.T;
    const gcPercent = ((gcCount / length) * 100).toFixed(2);
    const atPercent = ((atCount / length) * 100).toFixed(2);

    return {
        length,
        counts,
        percentages: {
            A: ((counts.A / length) * 100).toFixed(2),
            T: ((counts.T / length) * 100).toFixed(2),
            G: ((counts.G / length) * 100).toFixed(2),
            C: ((counts.C / length) * 100).toFixed(2),
            Ambiguous: ((counts.Ambiguous / length) * 100).toFixed(2)
        },
        gcPercent,
        atPercent
    };
}

export function getReverse(seq) {
    return seq.split('').reverse().join('');
}

export function getComplement(seq) {
    return seq.split('').map(base => COMPLEMENT_MAP[base] || base).join('');
}

export function getReverseComplement(seq) {
    return getComplement(getReverse(seq));
}

export function transcribeDNA(seq) {
    return seq.replace(/T/g, 'U');
}

export function translateDNA(seq, frame = 1) {
    let protein = '';
    const startIndex = frame - 1;
    for (let i = startIndex; i < seq.length - 2; i += 3) {
        const codon = seq.slice(i, i + 3).replace(/U/g, 'T');
        if (codon.length === 3) {
            protein += STANDARD_GENETIC_CODE[codon] || 'X';
        }
    }
    return protein;
}

export function findORFs(seq, minLength = 30) {
    const orfs = [];
    const frames = [1, 2, 3];

    frames.forEach(frame => {
        const translated = translateDNA(seq, frame);
        let startIdx = -1;
        for (let i = 0; i < translated.length; i++) {
            if (translated[i] === 'M' && startIdx === -1) {
                startIdx = i;
            } else if (translated[i] === '*' && startIdx !== -1) {
                const pep = translated.slice(startIdx, i + 1);
                if (pep.length * 3 >= minLength) {
                    orfs.push({
                        frame,
                        start: startIdx * 3 + frame,
                        end: i * 3 + 2 + frame,
                        length: (i - startIdx + 1) * 3,
                        protein: pep
                    });
                }
                startIdx = -1;
            }
        }
    });

    return orfs.sort((a, b) => b.length - a.length);
      }

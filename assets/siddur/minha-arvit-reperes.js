// Renvois vérifiés entre deux occurrences de la même prière séfarade.
// Chaque paire donne le segment de destination puis celui du matin.
// L'empreinte du segment est de nouveau contrôlée lors de l'affichage.
const SD_SHARED_SERVICE_MARKS = (() => {
    const shared = (source, pairs) => Object.fromEntries(
        pairs.map(([target, morning]) => [target, SD_WEEKDAY_MARKS[source][morning]])
    );
    const alenou = shared('chacharit-alenou', [[1, 1], [2, 2]]);
    const chema = shared('chacharit-chema', [[4, 10], [5, 11], [6, 12], [7, 13]]);
    const qorbanot = {
        ...shared('chacharit-debut', [[3, 18]]),
        ...shared('chacharit-ketoret', [[4, 1], [5, 2], [6, 3], [7, 4], [9, 6], [10, 7]]),
        ...shared('chacharit-qave', [[8, 8]])
    };
    return {
        'minha-qorbanot': qorbanot,
        'chabbat-mi-qorbanot': qorbanot,
        'minha-achre': {
            ...shared('chacharit-achre', [[1, 2], [2, 3]]),
            ...shared('chacharit-pessoukei', [[5, 22]])
        },
        'chabbat-mi-achre': shared('chacharit-achre', [[1, 2], [2, 3]]),
        'chabbat-mi-ouva-letsion': {
            ...shared('chacharit-ouva-letsion', [[1, 1], [2, 2], [19, 9]]),
            ...shared('chacharit-pessoukei', [[4, 22], [22, 22]])
        },
        'minha-amida': shared('chacharit-amida', [
            [1, 1], [2, 2], [3, 3], [5, 5], [7, 8], [9, 10], [10, 11], [11, 12],
            [12, 13], [15, 17], [17, 19], [19, 21], [20, 22], [22, 24], [23, 25],
            [29, 30], [30, 31], [32, 33], [33, 34], [34, 35], [36, 37], [38, 39],
            [39, 40], [40, 41], [41, 42], [43, 44], [44, 45], [46, 47], [47, 48],
            [48, 49], [49, 50],
            // Birkat Cohanim au jeûne. Les versets avec Cohanim et sans Cohanim ont des sources distinctes.
            [53, 54], [55, 56], [57, 58], [59, 60], [60, 61], [62, 63],
            [63, 64], [64, 65], [65, 66], [69, 68], [70, 69],
            // Avinou malkénou des dix jours, une demande par segment dans le même ordre.
            [75, 75], [77, 77], [78, 78], [79, 79], [80, 80], [81, 81], [82, 82],
            [83, 83], [85, 85], [86, 86], [87, 87], [88, 88], [89, 89], [90, 90],
            [91, 91], [92, 92], [93, 93], [94, 94], [95, 95], [96, 96], [98, 98],
            [99, 99], [100, 100], [101, 101], [103, 103], [104, 104],
            [8, 9], [21, 23], [24, 26], [28, 29], [71, 71]
        ]),
        'arvit-amida': {
            ...shared('chacharit-amida', [
                [1, 1], [2, 2], [3, 3], [5, 5], [11, 11], [12, 12], [13, 13],
                [14, 17], [16, 19], [18, 21], [19, 22], [21, 24], [22, 25], [24, 30],
                [25, 31], [28, 34], [29, 35], [31, 37], [33, 39], [34, 40], [35, 41],
                [36, 42], [38, 44], [40, 47], [41, 48], [42, 49], [43, 50], [44, 64], [45, 65], [46, 66], [48, 68],
                [6, 9], [20, 23], [27, 33], [49, 69], [50, 71]
            ]),
            ...shared('chacharit-ouva-letsion', [[62, 4], [63, 5], [64, 6], [65, 7]]),
            ...shared('chacharit-chir-chel-yom', [[68, 28], [69, 29]])
        },
        'minha-vidoui': {
            ...shared('chacharit-hodou', [[16, 14]]),
            ...shared('chacharit-vidoui', [[3, 3], [4, 4], [7, 7], [9, 9]]),
            ...shared('chacharit-ouva-letsion', [[11, 4], [12, 5], [13, 6], [14, 7]]),
            ...shared('chacharit-chir-chel-yom', [[22, 28], [23, 29]])
        },
        'arvit-barekhou': shared('chacharit-pessoukei', [[6, 22]]),
        'chabbat-arvit-barekhou': shared('chacharit-pessoukei', [[4, 22], [5, 23], [6, 24], [7, 25]]),
        'arvit-chema': { ...chema, ...shared('chacharit-pessoukei', [[12, 22]]) },
        'chabbat-mi-amida': {
            ...shared('chacharit-amida', [
                [1, 1], [3, 3], [7, 8], [11, 35], [13, 37], [15, 39], [16, 40],
                [17, 41], [18, 42], [20, 44], [21, 45], [23, 47], [24, 48],
                [25, 49], [28, 65], [29, 66], [31, 68], [33, 71]
            ]),
            ...shared('chacharit-ouva-letsion', [[40, 4], [41, 5], [42, 6], [43, 7]]),
            ...shared('chacharit-chir-chel-yom', [[46, 28], [47, 29]])
        },
        // Amida individuelle du vendredi soir, avant le passage de l’officiant.
        'chabbat-arvit-magen-avot': {
            ...shared('chacharit-amida', [
                [1, 1], [3, 3], [11, 35], [13, 37], [15, 39], [16, 40], [17, 41], [18, 42],
                [20, 44], [22, 47], [23, 48], [24, 49], [27, 65], [28, 66], [30, 68], [32, 71]
            ]),
            ...shared('chacharit-ouva-letsion', [[39, 4], [40, 5], [41, 6]]),
            ...shared('chacharit-chir-chel-yom', [[45, 28], [46, 29]])
        },
        'chabbat-arvit-chema': { ...chema, ...shared('chacharit-pessoukei', [[14, 22]]) },
        'minha-alenou': alenou,
        'arvit-alenou': alenou,
        'chabbat-mi-alenou': alenou,
        'chabbat-arvit-alenou': alenou
    };
})();

// Segments relus directement dans l’office du soir ou de l’après-midi.
const SD_SERVICE_DIRECT_MARKS = {
    'minha-achre': {
        3: { fingerprint: '0caf7947', marks: [[1,0],[2,0],[3,0],[9,0]] }
    },
    'arvit-barekhou': {
        2: { fingerprint: 'ec2b4ab7', marks: [[0,1],[7,0],[9,0],[22,0],[30,0],[30,2],[36,0],[41,0],[42,1],[49,3],[50,0],[57,1],[58,0],[64,0],[69,0],[70,0],[74,1],[77,0],[79,0],[82,2],[83,0],[84,0],[91,1],[96,1],[102,1],[103,0],[106,0],[110,0],[111,0],[112,0],[114,0],[117,0],[118,0],[121,2],[125,0],[131,0],[133,0],[136,1],[137,1],[138,0],[143,0],[146,0],[153,0],[156,1],[161,0],[165,0],[170,0],[171,0],[179,0],[179,1],[181,1],[191,0],[194,0],[196,0],[199,0],[203,0],[207,0],[209,0],[215,1],[216,2],[224,0],[226,0],[227,0],[231,0],[233,0],[234,0],[236,0],[239,0],[245,0],[248,0],[249,2],[251,0],[265,1],[269,1]] },
        3: { fingerprint: '99f304b9', marks: [[0,0],[3,0],[10,0],[15,0],[19,0],[20,0],[21,0],[22,0],[27,0],[28,0],[36,0],[38,1],[40,0],[42,0],[43,0],[48,0],[48,3],[49,0],[50,0],[51,2],[59,2],[63,2]] },
        4: { fingerprint: '73798b7b', marks: [[1,0],[9,0],[18,0],[19,0]] },
        7: { fingerprint: '16be27aa', marks: [[0,0],[2,0],[4,0],[6,0],[7,0],[11,0],[17,0],[18,0]] },
        8: { fingerprint: '2722e385', marks: [[2,1],[5,1]] },
        9: { fingerprint: 'e13af327', marks: [[4,1],[5,0]] },
        10: { fingerprint: '0d5e28e0', marks: [[4,1],[5,0]] }
    },
    'arvit-chema': {
        1: { fingerprint: 'ebfb46cc', marks: [[10,0],[10,1],[12,0],[14,0],[18,1],[22,0],[22,3],[30,1],[32,0],[33,1],[45,0],[46,0]] },
        2: { fingerprint: '7d12b9fa', marks: [[4,1],[16,0],[19,0],[20,0],[21,0],[22,0],[26,0],[27,0],[32,0],[38,0],[38,4],[42,0]] },
        8: { fingerprint: '4bab660e', marks: [[7,0],[9,0],[11,0],[17,0],[18,0],[18,2],[22,0],[23,0],[24,0],[26,0],[35,0],[40,0],[43,0],[44,0],[50,0],[51,2],[58,0],[61,0]] },
        9: { fingerprint: 'd0532be1', marks: [[3,0],[9,0],[16,0],[20,0],[27,0],[28,0],[28,1],[34,0],[41,2],[45,0],[46,2],[50,0],[51,0],[52,0],[53,4],[54,0],[55,0],[58,0],[59,0],[60,0],[67,0],[75,0],[76,2],[77,0],[78,2],[84,0],[85,1],[86,0],[89,0],[90,1],[95,0],[98,0],[100,0],[100,2],[111,0],[114,4],[124,0],[125,0],[125,2],[128,0],[130,0]] },
        10: { fingerprint: '8d111877', marks: [[2,0],[3,0],[5,0],[11,0],[12,0],[12,2],[14,0],[16,1],[17,0],[18,0],[19,0],[20,0],[23,0],[33,0],[36,0],[37,0],[39,1],[42,0],[47,0],[51,0],[55,2],[58,1]] }
    },
    'minha-amida': {
        4: { fingerprint: 'd9a4f6a3', marks: [] },
        14: { fingerprint: '2c79133b', marks: [[8,0],[9,0],[13,0],[14,0],[21,0],[27,0],[28,0],[32,0],[39,0],[39,2],[47,0],[49,0],[49,1],[52,0],[57,0],[59,0]] },
        37: { fingerprint: 'a2b3edd1', marks: [] },
        51: { fingerprint: '1cbe6e79', marks: [] },
        56: { fingerprint: 'de898965', marks: [] },
        61: { fingerprint: 'ae846463', marks: [] },
        73: { fingerprint: '68f54f76', marks: [[3,0]] },
        74: { fingerprint: '7e37760a', marks: [] },
        76: { fingerprint: '79fd0d55', marks: [] },
        84: { fingerprint: 'b6a93e22', marks: [] },
        97: { fingerprint: '0f4a7276', marks: [] },
        102: { fingerprint: 'd8078924', marks: [[3,0],[6,0]] },
        106: { fingerprint: '88f2cca2', marks: [[0,0],[3,0],[5,0],[10,0],[11,0],[16,0],[21,0],[27,0],[27,1]] }
    },
    'arvit-amida': {
        4: { fingerprint: 'd9a4f6a3', marks: [] },
        7: { fingerprint: '102fd181', marks: [[2,0]] },
        9: { fingerprint: '80e7a5b2', marks: [[5,0],[8,0],[11,0],[14,0],[20,1],[21,0],[22,0],[24,0],[30,4],[33,0],[34,0],[40,0],[42,0],[43,4]] },
        10: { fingerprint: '525654a3', marks: [[0,0],[1,2],[2,0]] },
        32: { fingerprint: 'a2b3edd1', marks: [] },
        53: { fingerprint: 'd0b18ddb', marks: [[1,0],[2,0],[5,0],[7,0],[9,0],[11,0],[14,0],[16,0],[19,0],[25,0],[31,0],[32,0],[34,0],[35,0],[39,0],[40,0],[41,0],[42,0],[43,0],[44,0],[45,0],[46,0],[47,0],[48,0],[51,0],[53,0],[56,2],[57,0],[59,0],[60,0],[64,0],[67,0],[67,3],[68,4],[69,0],[69,1],[74,0],[75,0],[78,0],[79,0],[82,0],[84,0],[86,0],[87,0],[91,0],[92,0],[93,0],[95,2],[98,0],[105,0],[109,0],[110,0],[113,0]] },
        66: { fingerprint: '6ba8f8b2', marks: [[21,1],[25,0],[30,1],[32,1],[35,0],[40,0],[43,2],[44,1],[50,2],[51,2],[54,0]] },
        70: { fingerprint: '4afa5f0b', marks: [[3,1],[6,1]] },
        71: { fingerprint: '9cf62a31', marks: [[4,1],[5,0]] }
    },
    'pourim-meguila': {
        2: { fingerprint: '3a138c0d', marks: [[7,1],[8,0],[9,0],[12,0]] },
        3: { fingerprint: '3b451796', marks: [[11,1]] },
        5: { fingerprint: '3323a1c9', marks: [[7,2],[8,0]] },
        8: { fingerprint: '08fbd247', marks: [[10,0],[13,0],[16,0],[17,0],[18,0],[18,1],[19,2],[21,0],[28,0]] },
        11: { fingerprint: '8910c15b', marks: [[2,0]] },
        12: { fingerprint: '3c897a6d', marks: [[1,0],[2,1],[3,0],[4,0],[6,0]] }
    },
    'minha-qorbanot': {
        1: { fingerprint: 'a8167e61', marks: [[0,0],[3,0],[10,0],[15,0],[19,0],[20,0],[21,0],[22,0],[27,0],[28,0],[36,0],[38,1],[40,0],[42,0],[43,0],[48,0],[48,3],[49,0],[50,0],[51,2],[59,2],[63,2]] },
        2: { fingerprint: '1320190b', marks: [[7,0],[8,2],[10,0],[11,2],[12,0],[13,1],[15,0],[19,0],[19,2],[25,1],[34,2],[36,0],[40,2],[43,0],[43,2],[50,0],[52,1],[53,0],[56,0],[58,0],[61,1],[68,0],[71,0],[73,0],[79,0],[81,0],[82,0],[83,0],[91,0],[94,0],[102,0],[108,2],[109,0],[111,0]] }
    },
    'minha-vidoui': {
        1: { fingerprint: '92a00ffa', marks: [[6,0],[7,0],[8,0],[11,1],[19,0],[26,0],[34,0],[45,0],[49,0],[71,0],[97,0],[98,0],[102,0],[105,0],[108,0]] },
        2: { fingerprint: '865d163e', marks: [[6,0],[11,0],[12,0],[17,0],[19,0],[27,0],[29,0]] },
        6: { fingerprint: '15629b68', marks: [[0,0],[6,0],[12,1],[15,0],[20,3],[22,0],[25,1],[26,1],[29,0],[29,2],[34,2],[36,0],[38,0],[46,0],[50,0],[50,3],[51,0],[51,1],[54,0],[55,2],[58,0],[71,0],[72,0],[76,0],[76,2],[77,0],[78,0],[79,0],[82,0],[90,0],[93,0],[96,0],[98,0],[105,0],[115,0],[117,0],[117,1],[120,0],[123,0],[125,1],[127,0],[128,0],[130,0],[131,0],[131,1],[133,0],[134,2],[137,0],[139,0],[140,0],[142,0],[150,1],[153,0],[159,0],[163,1]] },
        8: { fingerprint: '0c1b22c6', marks: [[17,0],[25,0],[27,0],[30,0]] },
        18: { fingerprint: '3ad0a545', marks: [[18,1],[19,0],[21,1],[22,0],[25,0],[31,2],[38,0],[39,0],[39,3],[43,0]] },
        20: { fingerprint: '49593545', marks: [[0,0],[1,0],[4,0],[10,0],[11,0],[18,0],[23,0],[24,0],[30,0],[32,0],[33,0],[46,1],[53,0],[57,0],[61,0],[63,1],[64,2],[65,0],[72,0],[75,1],[77,0],[79,0],[82,0],[87,0],[89,0],[91,0],[91,3],[92,0],[96,0],[100,0],[100,2],[109,0],[111,0],[112,0],[112,3],[117,0],[117,1],[121,0],[130,0],[132,0],[135,0],[138,0],[140,0],[142,0],[146,1],[147,0],[156,0],[157,0],[158,0],[159,0],[160,0],[165,0],[183,0],[185,0],[186,0],[194,0],[196,0],[199,1],[201,0],[202,0],[207,0],[210,0],[211,0]] }
    },
    'chabbat-mi-ouva-letsion': {
        15: { fingerprint: 'bb448db4', marks: [[0,0],[6,0],[13,0],[20,0],[23,0]] }
    },
    'chabbat-arvit-magen-avot': {
        31: { fingerprint: 'c5a7c04f', marks: [[8,0],[12,0],[13,0],[16,0]] }
    },
    'chabbat-mi-amida': {
        38: { fingerprint: 'f4806663', marks: [[0,0],[5,0],[10,0],[11,0],[21,0],[27,0],[27,1]] }
    }
};

// Reprises par office et par lecture.
const SD_ALIGNED_SERVICE_MARKS = (() => {
    // Les intervalles comptent les mots hébreux, y compris les consignes intercalées du lecteur.
    const part = (source, from, to, count) => source.marks
        .filter(([word]) => word >= from && word < from + count)
        .map(([word, letter]) => [to + word - from, letter]);
    const reading = (fingerprint, ...ranges) => ({
        fingerprint,
        marks: ranges.flat().sort((a, b) => a[0] - b[0] || a[1] - b[1])
    });
    return {
        'chabbat-arvit-chema': {
            1: SD_SERVICE_DIRECT_MARKS['arvit-chema'][1],
            2: SD_SERVICE_DIRECT_MARKS['arvit-chema'][2],
            8: reading('a63f85c5', part(SD_SERVICE_DIRECT_MARKS['arvit-chema'][8], 0, 0, 77)),
            9: reading('77ca5574', part(SD_SERVICE_DIRECT_MARKS['arvit-chema'][8], 77, 0, 8)),
            10: reading('6d1af3af', part(SD_SERVICE_DIRECT_MARKS['arvit-chema'][9], 0, 0, 1), part(SD_SERVICE_DIRECT_MARKS['arvit-chema'][9], 2, 2, 143), [[1, 0]])
        },
        'chabbat-mi-qorbanot': {
            2: SD_SERVICE_DIRECT_MARKS['minha-qorbanot'][2]
        },
        'chabbat-mi-amida': {
            2: reading('55948d72', part(SD_WEEKDAY_MARKS['chacharit-amida'][2], 0, 0, 33), part(SD_WEEKDAY_MARKS['chacharit-amida'][2], 36, 36, 20)),
            4: SD_SERVICE_DIRECT_MARKS['minha-amida'][4],
            5: reading('efe43089', part(SD_WEEKDAY_MARKS['chacharit-amida'][5], 0, 0, 29), part(SD_WEEKDAY_MARKS['chacharit-amida'][5], 32, 32, 17)),
            8: reading('7685eb1c', part(SD_WEEKDAY_MARKS['chacharit-amida'][9], 0, 0, 14), part(SD_WEEKDAY_MARKS['chacharit-amida'][9], 17, 17, 2)),
            14: SD_SERVICE_DIRECT_MARKS['minha-amida'][37],
            26: reading('e2503ee1', part(SD_WEEKDAY_MARKS['chacharit-amida'][50], 0, 0, 14), part(SD_WEEKDAY_MARKS['chacharit-amida'][50], 17, 17, 33)),
            27: reading('90f4942f', part(SD_WEEKDAY_MARKS['chacharit-amida'][64], 0, 0, 46), part(SD_WEEKDAY_MARKS['chacharit-amida'][64], 49, 49, 30)),
            32: reading('b535d89c', part(SD_WEEKDAY_MARKS['chacharit-amida'][69], 0, 0, 2), part(SD_WEEKDAY_MARKS['chacharit-amida'][69], 5, 4, 14))
        },
        'chabbat-arvit-magen-avot': {
            2: reading('55948d72', part(SD_WEEKDAY_MARKS['chacharit-amida'][2], 0, 0, 33), part(SD_WEEKDAY_MARKS['chacharit-amida'][2], 36, 36, 20)),
            4: SD_SERVICE_DIRECT_MARKS['arvit-amida'][4],
            5: reading('efe43089', part(SD_WEEKDAY_MARKS['chacharit-amida'][5], 0, 0, 29), part(SD_WEEKDAY_MARKS['chacharit-amida'][5], 32, 32, 17)),
            6: reading('b6c43fcb', part(SD_WEEKDAY_MARKS['chacharit-amida'][9], 0, 0, 14), part(SD_WEEKDAY_MARKS['chacharit-amida'][9], 17, 17, 2)),
            14: SD_SERVICE_DIRECT_MARKS['arvit-amida'][32],
            25: reading('e2503ee1', part(SD_WEEKDAY_MARKS['chacharit-amida'][50], 0, 0, 14), part(SD_WEEKDAY_MARKS['chacharit-amida'][50], 17, 17, 33)),
            26: reading('90f4942f', part(SD_WEEKDAY_MARKS['chacharit-amida'][64], 0, 0, 46), part(SD_WEEKDAY_MARKS['chacharit-amida'][64], 49, 49, 30)),
            47: SD_SERVICE_DIRECT_MARKS['arvit-amida'][70],
            48: SD_SERVICE_DIRECT_MARKS['arvit-amida'][71]
        },
        'regalim-amida': {
            1: SD_WEEKDAY_MARKS['chacharit-amida'][1],
            2: reading('2a9b72fc', part(SD_WEEKDAY_MARKS['chacharit-amida'][2], 0, 0, 33), part(SD_WEEKDAY_MARKS['chacharit-amida'][2], 47, 33, 9)),
            3: SD_WEEKDAY_MARKS['chacharit-amida'][3],
            4: SD_SERVICE_DIRECT_MARKS['minha-amida'][4],
            5: reading('a39d2f8c', part(SD_WEEKDAY_MARKS['chacharit-amida'][5], 0, 0, 29), part(SD_WEEKDAY_MARKS['chacharit-amida'][5], 40, 29, 9)),
            7: { ...SD_WEEKDAY_MARKS['chacharit-amida'][8], office: 'minha' },
            8: reading('382c8e24', part(SD_WEEKDAY_MARKS['chacharit-amida'][9], 0, 0, 14)),
            31: reading('daf447bc', part(SD_WEEKDAY_MARKS['chacharit-amida'][35], 0, 0, 24), part(SD_WEEKDAY_MARKS['chacharit-amida'][42], 0, 24, 17)),
            33: SD_WEEKDAY_MARKS['chacharit-amida'][44],
            34: { ...SD_WEEKDAY_MARKS['chacharit-amida'][45], office: 'minha' },
            35: reading('86cf3d68', part(SD_WEEKDAY_MARKS['chacharit-amida'][50], 0, 0, 14), part(SD_WEEKDAY_MARKS['chacharit-amida'][50], 23, 14, 27)),
            49: reading('361704d0', part(SD_WEEKDAY_MARKS['chacharit-amida'][64], 0, 0, 46), part(SD_WEEKDAY_MARKS['chacharit-amida'][64], 70, 46, 9)),
            50: SD_WEEKDAY_MARKS['chacharit-amida'][65],
            51: SD_WEEKDAY_MARKS['chacharit-amida'][66],
            53: SD_WEEKDAY_MARKS['chacharit-amida'][68],
            54: reading('7825d269', part(SD_WEEKDAY_MARKS['chacharit-amida'][69], 0, 0, 2), part(SD_WEEKDAY_MARKS['chacharit-amida'][69], 7, 2, 12)),
            55: SD_WEEKDAY_MARKS['chacharit-amida'][71],
            57: { ...reading('80373228', part(SD_SERVICE_DIRECT_MARKS['minha-amida'][106], 0, 0, 29)), office: 'minha' },
            67: { ...SD_WEEKDAY_MARKS['chacharit-chir-chel-yom'][28], office: 'arvit' },
            68: { ...SD_WEEKDAY_MARKS['chacharit-chir-chel-yom'][29], office: 'arvit' },
            69: SD_WEEKDAY_MARKS['chacharit-alenou'][1],
            70: SD_WEEKDAY_MARKS['chacharit-alenou'][2]
        }
    };
})();

function sdAlignedServiceMarks(id, ids) {
    const marks = SD_ALIGNED_SERVICE_MARKS[id];
    if (id !== 'regalim-amida') return marks;
    // Le même fichier de fêtes dessert également le matin et la lecture indépendante.
    const evening = ids.includes('chabbat-arvit-barekhou');
    const afternoon = ids.includes('minha-achre') || ids.includes('chabbat-mi-achre');
    if (!evening && !afternoon) return undefined;
    const office = evening ? 'arvit' : 'minha';
    return Object.fromEntries(Object.entries(marks).filter(([, spec]) => !spec.office || spec.office === office));
}

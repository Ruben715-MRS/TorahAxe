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
    // Maguen Avot 4.24, benedictions-apres-repas, captures 014-016.
    'al-hamihya': {
        6: { fingerprint: 'fc9b78bf', marks: [[1,1],[2,0]] },
        12: { fingerprint: '89c73848', marks: [[4,0]] },
        19: { fingerprint: 'c618ba7b', marks: [[3,0],[8,0]] },
        5: { fingerprint: '8413db73', marks: [[0,0],[1,0],[3,0],[9,0],[19,0],[22,0],[25,0],[29,0],[30,0],[32,0],[39,0],[40,0],[41,0],[42,0],[42,2],[43,0],[44,1],[44,3],[47,1]] },
        13: { fingerprint: 'e1fedece', marks: [[5,0],[6,0]] },
        17: { fingerprint: '7306a511', marks: [[5,0]] }
    },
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


// Reprises du même texte, voyelle pour voyelle, à partir de relevés Maguen Avot.
// Aucun nouveau signe déduit par règle. Les variantes et les sources ambiguës restent exclues.
function sdBuildExactSiddurRepeatMarks() {
    const sources = { morning: SD_WEEKDAY_MARKS, direct: SD_SERVICE_DIRECT_MARKS, maguen: SD_MAGUEN_NEW_DIRECT_MARKS };
    const same = (origin, source, pairs) => Object.fromEntries(pairs.map(([target, segment]) => [
        target, { ...sources[origin][source][segment],
            repeatedFrom: [origin, source, segment] }
    ]));
    return {
        'arvit-amida': {
            ...same("maguen", "rh-moussaf", [[51,43]])
        },
        'tikoun-lea': {
            ...same("morning", "chacharit-hodou", [[6,14]])
        },
        'omer': {
            ...same("morning", "chacharit-hodou", [[152,14]]),
            ...same("morning", "chacharit-ketoret", [[153,9],[154,10],[155,11],[156,12],[157,13],[158,14]])
        },
        'birkat-halevana': {
            ...same("direct", "arvit-amida", [[16,66]]),
            ...same("morning", "chacharit-pessoukei", [[17,11]]),
            ...same("morning", "chacharit-chir-chel-yom", [[20,28],[22,29]])
        },
        'chema-coucher': {
            ...same("morning", "chacharit-chema", [[8,10],[9,11],[10,12],[11,13]]),
            ...same("direct", "minha-vidoui", [[19,1]])
        },
        'birkat-hamazon': {
            ...same("morning", "chacharit-hodou", [[2,14]]),
            ...same("morning", "chacharit-amida", [[18,47],[19,48],[20,49]])
        },
        'rh-hallel': {
            ...same("morning", "chacharit-ouva-letsion", [[26,4],[27,5],[28,6],[29,7]]),
            ...same("morning", "chacharit-pessoukei", [[41,22]]),
            ...same("morning", "chacharit-achre", [[42,1]])
        },
        'rh-ouva-letsion': {
            ...same("morning", "chacharit-ouva-letsion", [[1,1],[2,2]]),
            ...same("morning", "chacharit-beit-yaakov", [[3,3],[4,4]])
        },
        'rh-chir-chel-yom': {
            ...same("morning", "chacharit-chir-chel-yom", [[2,3],[4,5],[6,7],[8,9],[10,11],[12,13],[14,26]]),
            ...same("morning", "chacharit-pessoukei", [[18,22]])
        },
        'rh-moussaf': {
            ...same("morning", "chacharit-amida", [[2,1],[4,3],[16,44],[17,45],[19,47],[25,54],[27,56],[29,58],[31,60],[32,61],[34,63],[36,65],[37,66],[39,65]]),
            ...same("morning", "chacharit-ketoret", [[41,30]]),
            ...same("morning", "chacharit-ouva-letsion", [[45,4],[46,5],[47,6],[48,7]])
        },
        'rh-barkhi-nafchi': {
            ...same("direct", "arvit-barekhou", [[2,2]]),
            ...same("morning", "chacharit-chir-chel-yom", [[4,28],[5,29]])
        },
        'rh-qave': {
            ...same("morning", "chacharit-qave", [[1,1],[2,2]])
        },
        'rh-ketoret': {
            ...same("morning", "chacharit-ketoret", [[2,2],[3,3],[4,4],[6,6],[7,7]]),
            ...same("morning", "chacharit-qave", [[5,8],[8,11]]),
            ...same("morning", "chacharit-chir-chel-yom", [[10,28],[12,29]]),
            ...same("direct", "arvit-amida", [[13,70],[14,71]])
        },
        'rh-alenou': {
            ...same("morning", "chacharit-alenou", [[1,1],[2,2]])
        },
        'hm-hallel': {
            ...same("morning", "chacharit-ouva-letsion", [[26,4],[27,5],[28,6],[29,7]]),
            ...same("morning", "chacharit-pessoukei", [[41,22]]),
            ...same("morning", "chacharit-achre", [[42,1]])
        },
        'hm-moussaf': {
            ...same("maguen", "rh-moussaf", [[2,3],[5,6],[10,9],[32,14],[36,21],[50,35],[55,40]]),
            ...same("morning", "chacharit-amida", [[1,1],[3,3],[34,44],[35,45],[40,54],[42,56],[44,58],[46,60],[47,61],[49,63],[51,65],[52,66],[54,65]])
        },
        'jeune-guedalia': {
            ...same("morning", "chacharit-vidoui", [[4,3],[7,3],[11,3],[15,3]])
        },
        'jeune-tevet': {
            ...same("morning", "chacharit-vidoui", [[8,3]])
        },
        'jeune-esther': {
            ...same("morning", "chacharit-vidoui", [[3,3]])
        },
        'jeune-tamouz': {
            ...same("morning", "chacharit-vidoui", [[10,3]])
        },
        'chabbat-chir-hachirim': {
            ...same("morning", "chacharit-chir-chel-yom", [[14,28],[15,29]])
        },
        'chabbat-kabbalat': {
            ...same("morning", "chacharit-chir-chel-yom", [[31,28],[33,29]])
        },
        'chabbat-ch-psaumes': {
            ...same("maguen", "rh-hallel", [[14,14]]),
            ...same("direct", "arvit-amida", [[9,66]]),
            ...same("morning", "chacharit-beit-yaakov", [[12,4]])
        },
        'chabbat-ch-pessoukei': {
            ...same("direct", "minha-vidoui", [[3,18]]),
            ...same("morning", "chacharit-achre", [[5,2]]),
            ...same("morning", "chacharit-pessoukei", [[6,6],[7,7],[9,9],[10,10],[11,11],[12,12],[15,15],[17,17],[29,18],[31,20],[33,22],[34,23],[35,24],[36,25]])
        },
        'chabbat-ch-chema': {
            ...same("morning", "chacharit-chema", [[11,6],[13,8],[15,10],[16,11],[17,12],[18,13],[19,14],[22,17]])
        },
        'chabbat-ch-amida': {
            ...same("morning", "chacharit-amida", [[1,1],[3,3],[7,8],[14,35],[16,37],[18,39],[19,40],[20,41],[21,42],[23,44],[24,45],[26,47],[27,48],[28,49],[33,54],[35,56],[37,58],[39,60],[40,61],[42,63],[44,65],[45,66],[47,65],[48,69],[49,71],[52,75],[54,77],[55,78],[56,79],[57,80],[58,81],[59,82],[60,83],[64,90],[65,91],[66,92],[67,94],[68,95],[71,98],[72,99],[73,100],[77,104]]),
            ...same("direct", "minha-amida", [[75,102]]),
            ...same("morning", "chacharit-ouva-letsion", [[81,4],[82,5],[83,6],[84,7]])
        },
        'chabbat-ch-achre': {
            ...same("morning", "chacharit-achre", [[2,2],[3,3]])
        },
        'chabbat-mo-amida': {
            ...same("maguen", "rh-moussaf", [[20,12],[24,14]]),
            ...same("morning", "chacharit-pessoukei", [[3,22]]),
            ...same("morning", "chacharit-amida", [[4,1],[6,3],[26,44],[27,45],[29,47],[30,48],[31,49],[36,54],[38,56],[40,58],[42,60],[43,61],[45,63],[47,65],[48,66],[50,65]]),
            ...same("morning", "chacharit-ketoret", [[52,30]]),
            ...same("morning", "chacharit-ouva-letsion", [[56,4],[57,5],[58,6],[59,7]])
        },
        'chabbat-mo-ketoret': {
            ...same("morning", "chacharit-ketoret", [[1,1],[2,2],[3,3],[4,4],[6,6],[7,7]]),
            ...same("morning", "chacharit-qave", [[5,8],[8,11]]),
            ...same("morning", "chacharit-chir-chel-yom", [[10,28],[12,29]]),
            ...same("direct", "arvit-amida", [[13,70],[14,71]])
        },
        'chabbat-mo-alenou': {
            ...same("morning", "chacharit-alenou", [[1,1],[2,2]])
        },
        'regalim-mizmor-chemini': {
            ...same("morning", "chacharit-chir-chel-yom", [[5,28]])
        },
        'regalim-amida': {
            ...same("maguen", "rh-hallel", [[63,6]]),
            ...same("morning", "chacharit-amida", [[39,54],[41,56],[43,58],[45,60],[46,61],[48,63]])
        },
        'regalim-moussaf': {
            ...same("maguen", "rh-moussaf", [[2,3],[5,6],[10,9],[32,14],[36,21],[50,35],[55,40]]),
            ...same("morning", "chacharit-amida", [[1,1],[3,3],[34,44],[35,45],[40,54],[42,56],[44,58],[46,60],[47,61],[49,63],[51,65],[52,66],[54,65]])
        },
        'tichabav-arvit-chema-israel': {
            ...same("morning", "chacharit-ketoret", [[1,17]])
        },
        'tichabav-chacharit-elohenou': {
            ...same("morning", "chacharit-debut", [[2,4],[3,5],[6,9],[10,13]]),
            ...same("morning", "chacharit-ketoret", [[11,17]])
        },
        'tichabav-chacharit-korbanot': {
            ...same("morning", "chacharit-debut", [[0,18]]),
            ...same("morning", "chacharit-ketoret", [[1,1],[2,2],[5,6],[6,7],[9,17]])
        },
        'tichabav-chacharit-hodou': {
            ...same("morning", "chacharit-hodou", [[5,10],[6,11]])
        },
        'tichabav-chacharit-psouke-dezimra': {
            ...same("morning", "chacharit-pessoukei", [[0,2],[4,7],[6,9],[7,10]])
        },
        'tichabav-chacharit-chema-israel': {
            ...same("morning", "chacharit-chema", [[0,10]])
        },
        'tichabav-chacharit-lecture-torah': {
            ...same("morning", "chacharit-tora", [[5,16],[6,18]])
        },
        'tichabav-minha-sefer-torah': {
            ...same("morning", "chacharit-tora", [[5,16],[6,18]])
        },
        'tichabav-minha-amida': {
            ...same("morning", "chacharit-amida", [[46,60]])
        },
        'rcho-arvit-barechu': {
            ...same("morning", "chacharit-tora", [[1,13]])
        },
        'rcho-arvit-vayechulu': {
            ...same("morning", "chacharit-tora", [[24,13]])
        },
        'rcho-shacharit-shema-and-blessings': {
            ...same("morning", "chacharit-tora", [[2,13]])
        },
        'rcho-blessing-on-the-torah': {
            ...same("morning", "chacharit-tora", [[1,13],[2,14]])
        },
        'rcho-musaf': {
            ...same("morning", "chacharit-tora", [[99,13]])
        },
        'rcho-arvit-for-motzei-rosh-hashana': {
            ...same("morning", "chacharit-tora", [[7,13],[65,13]])
        }
    };
}

// Maguen Avot 4.24, Roch ‘Hodech → Hallel, vues 000 à 008. Les deux formules Anna sont relues sans signe distinctif.
const SD_MAGUEN_HALLEL_MARKS = {
    4: { fingerprint: '7420fcf1', marks: [[7,1],[8,0],[9,0]] },
    5: { fingerprint: '510570a6', marks: [[1,1],[4,1],[8,0],[11,0],[13,0],[18,0],[19,0],[24,0],[29,0],[39,0],[45,0],[49,0],[56,0],[57,1]] },
    6: { fingerprint: '108bd732', marks: [[0,0],[7,1],[9,0],[9,2],[11,2],[17,0],[19,1],[20,0],[21,0],[25,0],[31,0],[33,2],[34,0],[35,0],[45,2],[50,0],[50,2]] },
    8: { fingerprint: '054713c4', marks: [[6,0],[10,2],[14,2],[27,0],[29,0],[33,0],[34,0],[37,0],[39,1],[41,0],[45,0],[46,0],[47,0],[48,0],[49,0],[51,0],[52,0],[56,0],[64,0]] },
    9: { fingerprint: '170d8dc1', marks: [[1,0],[2,0],[3,0],[7,0],[11,0],[14,1],[16,1],[21,0],[22,0],[23,0],[32,0],[38,0],[38,2],[40,0],[41,0],[45,0],[48,0],[50,1]] },
    11: { fingerprint: '5451bbff', marks: [[18,0],[20,0],[31,0],[35,0],[38,0],[61,0],[68,0],[71,1],[72,0]] },
    12: { fingerprint: '981bca8e', marks: [[3,0],[7,0],[12,0],[17,0],[17,1],[20,0],[30,2],[34,0],[35,0],[42,0],[47,0],[47,1],[49,0],[52,0],[53,0],[54,1]] },
    13: { fingerprint: '7c91fc92', marks: [[0,1],[3,0],[5,1],[6,0],[14,0],[15,1]] },
    14: { fingerprint: 'a3b003e9', marks: [[5,0]] },
    15: { fingerprint: '731bcc80', marks: [[4,0]] },
    16: { fingerprint: 'd47ce1f7', marks: [[0,2],[5,0]] },
    17: { fingerprint: 'b6f8947f', marks: [[0,2],[5,0]] },
    18: { fingerprint: '2d44ac89', marks: [[17,0],[20,0],[24,1],[29,1],[31,0],[33,0],[34,0],[40,0],[41,0],[48,0],[50,0],[55,0],[59,0],[60,0],[68,0],[70,0],[74,0],[77,0],[89,1],[91,0],[93,0]] },
    19: { fingerprint: '9aa97239', marks: [[3,1],[9,1],[15,1],[16,0],[21,1],[22,0],[26,1],[30,0],[33,1],[37,0],[43,0],[43,2],[50,0],[50,2]] },
    20: { fingerprint: '3c750022', marks: [] },
    21: { fingerprint: 'b65d5a2f', marks: [] },
    22: { fingerprint: 'a5b8ed0f', marks: [[2,0],[9,0],[36,0],[38,3],[41,0],[43,3],[49,0],[56,0]] },
    24: { fingerprint: 'f2571000', marks: [[0,0],[0,2],[3,0],[6,0],[8,0],[9,0],[9,2],[13,0],[15,3],[16,3],[20,0],[22,0],[24,0],[27,0],[29,0],[37,0]] },
};

// Maguen Avot 4.24, Hanouka → Allumage, vues 002–006 du 8 décembre 2026.
// Les chévas distinctifs ont été relus directement. Aucun kamats non résolu,
// ni mot ou strophe absente de la source, n’est ajouté par déduction.
const SD_MAGUEN_NEW_DIRECT_MARKS = {
    // Maguen Avot 4.24, pirke-avot/000-005, chapters 1-2.
    'pirkei-avot': {
        2: { fingerprint: '56960d89', marks: [[8,0],[11,0],[18,0]] },
        3: { fingerprint: '27bb9cd9', marks: [[5,1],[8,1],[9,1],[10,1],[11,1],[12,0],[13,0],[14,0],[15,1],[18,0],[19,0],[21,0],[23,0],[27,0]] },
        4: { fingerprint: 'bfb780cf', marks: [[4,1],[5,0],[6,1],[11,0],[12,0],[17,0],[19,0],[20,0]] },
        5: { fingerprint: '41fc3fc4', marks: [[17,0],[18,0],[19,0],[28,0],[29,0],[30,0]] },
        6: { fingerprint: '5e2ca8a9', marks: [[5,0],[6,0],[10,0],[11,1],[17,0],[19,0],[20,2]] },
        7: { fingerprint: '8748a6f9', marks: [[5,0],[7,0],[11,0],[13,0],[15,0],[20,0],[24,0],[40,0]] },
        8: { fingerprint: '89e06bd8', marks: [[1,0],[3,0],[4,0],[6,1],[8,0],[10,0],[13,0],[15,1],[16,0],[23,0],[24,0]] },
        9: { fingerprint: '4c83ab8b', marks: [[7,0],[10,0]] },
        10: { fingerprint: 'b676c4ae', marks: [[1,0],[4,0],[7,1],[9,0],[16,0],[18,1],[22,0],[24,0],[26,1],[27,1],[29,0],[30,0],[31,0]] },
        11: { fingerprint: '42aad6c0', marks: [[16,0]] },
        12: { fingerprint: '2b515446', marks: [[1,0],[2,0],[3,1],[5,0],[9,1],[10,1],[13,0]] },
        13: { fingerprint: 'eff61855', marks: [[5,0],[5,2],[10,0],[11,1],[14,0],[18,0],[19,0]] },
        14: { fingerprint: '0fc3b910', marks: [[2,0],[3,1],[13,0],[17,1],[18,1]] },
        15: { fingerprint: 'a655afc7', marks: [[4,0],[5,0],[7,0],[8,1],[11,1],[13,0],[15,1],[16,0]] },
        16: { fingerprint: '6ab7b112', marks: [[10,1],[11,0],[14,0]] },
        17: { fingerprint: '875e8b8e', marks: [[7,0],[11,0],[15,0]] },
        18: { fingerprint: '8075b694', marks: [[6,0],[8,0],[11,0],[13,0]] },
        19: { fingerprint: '35a707fd', marks: [[2,0],[9,0],[14,0],[15,0],[21,0],[23,0]] },
        20: { fingerprint: '189a2087', marks: [[7,0],[8,0],[13,0],[15,0],[22,0]] },
        21: { fingerprint: 'ce177ec5', marks: [[9,0],[12,0],[20,0],[24,0]] },
        22: { fingerprint: '56960d89', marks: [[8,0],[11,0],[18,0]] },
        24: { fingerprint: '96c3cb82', marks: [[5,0],[12,0],[13,0],[19,0],[21,0],[26,0],[30,0],[33,0],[34,0],[35,1],[37,0],[39,0],[41,0],[42,0],[53,0],[55,0]] },
        25: { fingerprint: '7632f314', marks: [[3,0],[6,0],[16,0],[17,0],[19,0],[23,0],[25,0],[26,0],[28,0],[35,0],[39,0],[40,0],[43,0],[49,0]] },
        26: { fingerprint: 'ec4e4df1', marks: [[2,0],[5,0],[7,0],[9,0],[12,0],[15,0],[18,0]] },
        27: { fingerprint: 'e6e4c29d', marks: [[5,0],[6,4],[7,0],[9,0],[9,3],[12,0],[12,3],[13,1],[14,0],[15,0],[16,1],[17,0],[19,1],[20,0],[27,0],[29,0],[29,3],[33,0],[36,2],[39,1],[40,0],[47,0],[48,0]] },
        28: { fingerprint: 'b8b87c1f', marks: [[6,0],[8,0],[12,0],[15,0],[17,0],[18,0],[23,1]] },
        29: { fingerprint: '5ab3f8ae', marks: [[8,0],[13,0],[14,1],[15,0],[16,0],[16,2],[17,0]] },
        30: { fingerprint: 'dc3e47db', marks: [[9,0],[11,0],[15,0],[17,0],[29,0],[35,0],[37,0],[44,0],[47,1]] },
        31: { fingerprint: 'c3b0642d', marks: [[18,0],[18,3],[20,0]] },
        32: { fingerprint: '9716e61d', marks: [[5,0],[9,0],[16,0],[25,0],[26,0],[33,0],[41,0],[44,0],[47,1],[56,0],[57,0],[63,0],[72,1],[73,0],[78,0],[79,0],[80,1],[91,1],[92,0],[99,0],[102,0],[103,0],[104,1],[109,0],[110,1],[123,0],[148,1],[152,2],[154,0],[155,1],[158,0],[159,1],[172,0],[185,0],[186,0],[191,0],[197,0],[198,0],[199,0],[201,0],[212,1],[216,2],[218,0],[219,1]] },
        33: { fingerprint: 'c5fb63f6', marks: [[3,0],[4,0],[8,0],[9,0],[10,2],[13,0],[14,0],[15,0],[18,0],[21,1],[22,3],[25,0],[31,0],[34,1],[35,0],[40,1],[41,0],[43,0],[44,1],[45,0]] },
        34: { fingerprint: '995d2b7d', marks: [[2,0],[6,0],[8,0],[9,1]] },
        35: { fingerprint: '5e1e6ed5', marks: [[4,0],[6,2],[9,0],[9,2],[10,0],[11,2],[15,0],[17,0],[20,0]] },
        36: { fingerprint: 'ec31fd4d', marks: [[7,0],[9,1],[13,0],[13,3],[17,0],[18,1],[23,0],[27,0],[29,0],[32,0],[33,0],[35,1]] },
        37: { fingerprint: '11b71a81', marks: [[8,0],[12,0],[13,1],[17,0],[20,0],[20,4],[21,1],[22,0],[23,0],[24,0]] },
        38: { fingerprint: 'ad9b6ac9', marks: [[6,0],[6,2],[7,0],[8,0],[10,0]] },
        39: { fingerprint: '86ef7f2e', marks: [[6,1],[8,0],[12,0],[18,2],[19,0],[22,0],[25,0],[25,4],[26,1],[27,0],[28,0],[29,0],[30,0],[32,0]] },
        40: { fingerprint: 'ce177ec5', marks: [[9,0],[11,1],[12,0],[20,0],[24,0]] },
        41: { fingerprint: '56960d89', marks: [[1,1],[8,0],[11,0],[18,0]] },
        43: { fingerprint: 'b32a7672', marks: [[6,1],[7,0],[8,0],[16,1],[19,0],[19,2],[25,0],[29,0],[30,1],[33,1],[36,0],[37,0],[37,2],[43,0],[44,1],[47,1]] },
        44: { fingerprint: 'd268c6b5', marks: [[3,0],[8,1]] },
        45: { fingerprint: 'd66a7b66', marks: [[4,0],[6,0],[7,3],[8,0],[10,1],[17,1],[22,0],[23,3],[24,0],[26,1],[28,0],[29,0],[33,2],[45,0],[46,0],[48,1],[49,0],[53,0],[58,0],[69,0]] },
        46: { fingerprint: '3da2097a', marks: [[4,0],[5,2],[9,0],[12,1],[14,0],[15,1],[22,1],[25,0],[28,0],[29,2],[33,0],[33,2],[35,1],[37,0],[38,1],[43,1],[48,1]] },
        47: { fingerprint: 'fea11393', marks: [[8,0],[10,0],[11,1],[13,0],[17,0]] },
        48: { fingerprint: 'c1d6a4ea', marks: [[2,0],[7,1],[15,0],[18,0],[23,2],[27,0]] },
        49: { fingerprint: '72495efd', marks: [[4,0],[8,3],[9,0],[11,0],[12,0],[26,0],[29,0],[31,0],[36,0],[39,2],[53,0],[58,0],[61,3]] },
        50: { fingerprint: 'd05905d7', marks: [[10,0],[10,2],[12,0],[13,0],[17,1],[19,3]] },
        51: { fingerprint: '577e05a9', marks: [[4,1],[6,0],[8,2],[9,0],[21,0],[23,0]] },
        52: { fingerprint: '4b459e71', marks: [[3,0],[13,2],[17,0],[19,0],[23,0],[24,1],[25,2],[26,0],[30,1],[38,1],[43,1],[43,3],[45,0],[50,0]] },
        53: { fingerprint: '4f6e7303', marks: [[10,0],[13,0],[16,0]] },
        54: { fingerprint: 'eafd6ec9', marks: [[6,0],[10,0],[12,0]] },
        55: { fingerprint: '47ff6fd6', marks: [[6,1],[13,0],[16,1]] },
        56: { fingerprint: '3b946d44', marks: [[9,0],[12,0],[13,1],[16,0]] },
        57: { fingerprint: '31803e75', marks: [[8,0],[11,0],[12,0],[15,0],[16,0],[22,0],[31,0]] },
        58: { fingerprint: '37b260d8', marks: [[6,0],[7,0],[8,0],[10,0],[14,0]] },
        59: { fingerprint: '170ecff2', marks: [[4,0],[5,0],[10,0],[12,0],[15,0],[17,0],[18,0],[19,1],[20,0],[22,0]] },
        60: { fingerprint: 'e69ae357', marks: [[7,0],[9,0],[13,0],[16,0],[22,1],[23,3],[27,0],[30,3],[42,1],[45,0],[48,0],[53,0]] },
        61: { fingerprint: '7ba59e9d', marks: [[3,0],[3,2],[4,0],[5,1],[8,0],[9,0]] },
        62: { fingerprint: '2f07d509', marks: [[6,0],[7,1],[8,0],[13,0],[14,0],[14,3],[16,0],[18,0],[20,0],[24,0],[24,2],[25,0],[28,0],[30,0],[34,0],[36,0],[41,0],[44,0],[45,0]] },
        64: { fingerprint: '36e6e358', marks: [[6,0],[8,0],[11,0],[13,0],[14,0],[16,0],[18,0],[19,0],[23,0],[24,0],[26,0],[31,0],[35,0],[36,0],[41,0],[43,0],[46,0],[49,0],[50,0],[56,0],[56,3],[59,0],[61,1],[63,0],[64,0],[68,0],[70,0],[72,0],[77,0],[84,0]] },
        65: { fingerprint: '7a153043', marks: [[14,0],[15,2]] },
        66: { fingerprint: 'ce177ec5', marks: [[9,0],[11,1],[12,0],[20,0],[24,0]] },
        67: { fingerprint: '56960d89', marks: [[1,1],[8,0],[11,0],[18,0]] },
        69: { fingerprint: '3c834f1e', marks: [[11,0],[11,2],[28,0],[34,0],[36,0],[41,0],[46,0],[51,0],[52,1],[54,1],[57,0],[57,2]] },
        70: { fingerprint: 'f8680a9c', marks: [[6,0],[6,2],[8,0],[12,2],[14,1],[18,1],[19,1],[20,1],[21,1]] },
        71: { fingerprint: '9ca4ddca', marks: [[5,0],[7,0],[9,0],[10,0],[12,0],[15,0],[20,0],[21,0]] },
        72: { fingerprint: 'e34280d9', marks: [[2,0],[6,0],[7,0],[9,0]] },
        73: { fingerprint: '8039f08b', marks: [[4,0],[7,1],[10,0],[13,0],[16,0],[18,0]] },
        74: { fingerprint: 'abc3b3e5', marks: [[3,0],[7,0],[8,0],[10,0],[12,1],[13,0],[15,0],[18,0],[20,1],[22,0]] },
        75: { fingerprint: 'f2b6ba40', marks: [[16,0],[18,0],[22,0],[26,1],[27,0],[33,2]] },
        76: { fingerprint: '0b0e6cf4', marks: [[5,1],[9,0],[11,1],[12,0],[13,1],[17,0],[19,1]] },
        77: { fingerprint: '7652124b', marks: [[3,0],[12,0],[13,1],[15,0],[17,0]] },
        78: { fingerprint: '8aa7ff81', marks: [[5,0],[7,0],[10,0],[13,0],[15,1],[19,0]] },
        79: { fingerprint: '1a2ec075', marks: [[5,1],[10,0],[10,2],[12,0],[13,1],[18,0],[18,2]] },
        80: { fingerprint: '6b325b3a', marks: [[5,0],[10,0],[12,1],[15,0],[20,0],[21,0],[23,0],[24,0]] },
        81: { fingerprint: '777eb741', marks: [[7,1],[11,0],[13,0],[20,0],[24,1]] },
        82: { fingerprint: '1f624b1f', marks: [[3,3],[6,0],[8,0],[11,0],[12,0],[13,0],[17,0]] },
        83: { fingerprint: '1db6eed4', marks: [[6,0],[7,0],[8,4],[11,0],[12,1],[13,2],[14,0],[18,0]] },
        84: { fingerprint: '48fde1e6', marks: [[2,0],[6,0]] },
        85: { fingerprint: 'dd690dab', marks: [[4,0],[5,0],[9,0],[10,0],[11,0],[13,0]] },
        86: { fingerprint: '23f08638', marks: [[2,0],[6,1],[8,0],[14,0],[14,2],[15,0],[15,2],[16,0],[17,3]] },
        87: { fingerprint: 'e171840d', marks: [[5,0],[9,0]] },
        88: { fingerprint: '44c298ab', marks: [[8,1],[14,0],[15,0]] },
        89: { fingerprint: '7322a942', marks: [[8,1],[12,2],[14,0],[16,3]] },
        90: { fingerprint: 'fec0f9ad', marks: [[7,1],[16,0]] },
        91: { fingerprint: 'ce0e6bde', marks: [[7,0],[9,2],[12,0],[13,0],[14,0],[17,0],[18,0],[23,0]] },
        92: { fingerprint: '7fd61e13', marks: [[1,0],[5,3],[8,3],[15,0],[16,0],[17,0]] },
        93: { fingerprint: 'e3501dd5', marks: [[7,0],[11,0],[13,0],[15,0],[17,0],[21,0],[23,0]] },
        94: { fingerprint: '816ad98e', marks: [[4,0],[6,0],[11,1],[12,0],[15,0],[18,0],[21,0],[23,1],[24,0],[27,0],[29,0],[30,0]] },
        95: { fingerprint: '0aa7a34a', marks: [[8,0],[16,0]] },
        96: { fingerprint: '82fa9541', marks: [[6,0],[7,0]] },
        97: { fingerprint: '6aeed203', marks: [[6,0],[8,0],[11,1],[12,1],[34,0],[37,0],[39,0],[42,0],[45,0],[47,0],[49,0],[51,2],[60,0],[64,0],[68,0],[72,0],[78,0],[79,1],[82,1]] },
        98: { fingerprint: 'ce177ec5', marks: [[9,0],[11,1],[12,0],[20,0],[24,0]] },
        99: { fingerprint: '56960d89', marks: [[1,1],[8,0],[11,0],[18,0]] },
        101: { fingerprint: 'f2812ad9', marks: [[9,0],[12,0],[12,3],[14,0],[17,1],[17,3],[23,0],[27,1],[27,3]] },
        102: { fingerprint: '47dc0e81', marks: [[6,0],[10,0],[27,0],[31,0],[41,0],[42,0]] },
        103: { fingerprint: 'bd32c6e6', marks: [[6,0],[7,0],[8,0]] },
        104: { fingerprint: '40536767', marks: [[5,0],[17,0],[18,0],[31,1],[35,0],[36,0],[37,1],[38,0]] },
        105: { fingerprint: '871180dc', marks: [[5,0],[11,0],[13,0],[15,0],[18,0],[20,0],[21,0],[22,3],[23,0],[26,0],[28,0],[30,0],[32,1],[37,0],[43,0],[45,0],[47,2],[49,1],[51,2],[52,0],[54,0],[55,0],[58,0],[61,0]] },
        106: { fingerprint: '89013b07', marks: [[2,0],[3,2],[4,0],[7,1],[8,0],[13,1],[16,0],[17,0],[18,0],[19,0],[20,0],[20,2],[21,0],[22,0],[23,0],[27,1],[30,0],[34,0],[37,0],[38,1]] },
        107: { fingerprint: '6cd41551', marks: [[2,0],[3,0],[4,0],[5,0],[8,0],[9,1],[14,0],[15,1],[16,0],[18,0],[19,1],[21,0],[23,0],[28,0],[32,0],[35,0],[45,0],[46,0]] },
        108: { fingerprint: '53b0d2cf', marks: [[11,0],[11,2],[14,0],[14,2],[20,0],[22,0],[23,1],[25,0],[28,0],[29,0],[32,0],[38,0],[48,2],[49,0],[51,0],[53,0],[60,0],[63,0]] },
        109: { fingerprint: 'a626c408', marks: [[6,0],[8,0],[15,2],[18,0],[21,0],[22,0],[24,0],[25,0],[27,0],[28,0],[31,1],[32,2],[33,1],[34,0],[35,1],[37,1],[39,0],[40,1],[41,1],[44,2],[45,1],[46,1],[50,0],[51,0],[52,1],[54,0],[55,0],[57,1],[59,0],[60,1],[62,1]] },
        110: { fingerprint: 'b7a48fa8', marks: [[7,0],[7,2],[12,0],[16,0],[19,0],[19,2],[25,0],[25,2],[30,0],[30,2]] },
        111: { fingerprint: '158e5f38', marks: [[6,0],[9,0],[10,0],[13,0],[17,1]] },
        113: { fingerprint: 'd4d74204', marks: [[3,0],[7,0],[9,0],[10,0],[13,0],[14,0],[17,1],[20,0],[21,0],[28,0]] },
        114: { fingerprint: 'ab7b99ea', marks: [[3,0],[3,3],[4,0],[7,0],[8,1],[12,0],[14,1],[16,0],[21,0],[23,0],[23,2],[28,0],[29,1]] },
        115: { fingerprint: '99d4624e', marks: [[3,0],[3,3],[5,2],[7,0],[9,0],[11,0],[13,0],[15,0],[17,0],[19,0],[23,0]] },
        116: { fingerprint: '88c18b87', marks: [[3,0],[3,3],[4,1],[6,0],[8,0],[9,0],[10,0],[20,0],[24,0],[26,1],[27,0],[31,0]] },
        117: { fingerprint: 'a3b8987b', marks: [[4,0],[5,0],[8,1],[10,0],[11,0],[12,0],[14,0],[15,0],[20,0],[21,0],[25,0],[26,0],[27,0],[28,0]] },
        118: { fingerprint: 'f5c5bf61', marks: [[4,0],[7,0],[8,0],[9,0],[13,0],[18,0],[23,0],[24,0],[25,0],[30,0]] },
        119: { fingerprint: '19a994a3', marks: [[2,1],[10,0],[16,0],[18,0],[21,0],[24,0],[32,2],[34,1],[37,0],[39,0],[55,1]] },
        120: { fingerprint: 'df561ff8', marks: [[5,0],[6,0],[13,1],[14,0],[23,0],[24,0],[25,0],[26,0],[33,0],[34,0],[35,0],[36,0],[47,0],[55,2],[58,0],[62,0],[65,0],[74,0],[75,1],[78,0],[81,1],[88,0]] },
        121: { fingerprint: '6de8fcde', marks: [[1,0],[8,0],[10,0],[11,1],[12,0],[15,0]] },
        122: { fingerprint: '593177ca', marks: [[6,0],[9,0],[11,0],[13,1],[21,1],[22,0],[23,0],[24,1],[25,0]] },
        123: { fingerprint: '2dad8301', marks: [[10,2],[12,0],[13,1],[14,2],[17,1],[20,0],[21,1],[24,1],[27,0],[42,0],[43,1],[49,0],[51,0]] },
        124: { fingerprint: 'efab7f87', marks: [[9,0],[13,0],[14,1],[18,0],[20,0]] },
        125: { fingerprint: '3fad04d8', marks: [[5,0]] },
        126: { fingerprint: 'ce177ec5', marks: [[9,0],[11,1],[12,0],[20,0],[24,0]] },
        127: { fingerprint: '56960d89', marks: [[1,1],[8,0],[11,0],[18,0]] },
        129: { fingerprint: 'a0cc85cd', marks: [[7,1]] },
        130: { fingerprint: 'bb427f5a', marks: [[7,1],[9,1],[11,0],[17,0],[28,1],[29,0],[32,0],[34,1],[37,0],[41,0],[42,0],[43,0],[44,1],[47,1],[49,0],[50,0],[53,0],[55,1],[59,0],[63,0],[64,0],[67,2],[68,0],[70,1],[74,0],[75,0],[77,1],[80,0],[82,0],[86,1],[87,1],[88,1]] },
        131: { fingerprint: 'e9ddb80f', marks: [[3,0],[6,0],[15,0],[18,1],[32,0],[36,0],[38,0],[39,0],[43,0],[56,0],[62,0],[64,0],[67,0]] },
        132: { fingerprint: 'fa5b57eb', marks: [[19,1],[24,0],[26,1],[31,0],[32,0],[34,0],[37,1],[39,0],[41,0],[43,1],[45,0],[51,1],[56,0],[57,0],[59,0],[62,1],[83,0],[85,1],[88,0],[96,1],[99,0]] },
        133: { fingerprint: 'f4478900', marks: [[7,0],[10,1],[12,0],[15,0],[26,0],[31,0]] },
        134: { fingerprint: '28dbd55a', marks: [[2,0],[3,0],[4,0],[4,3],[5,0],[11,0],[13,0],[15,0],[16,4],[19,0],[19,3],[22,0],[25,0],[25,4],[26,1],[27,0],[28,0],[29,0]] },
        135: { fingerprint: 'e90cdd48', marks: [[1,0],[5,1],[10,1],[12,0],[12,2],[14,0],[14,2],[15,0],[16,0],[18,0],[19,1],[20,0],[23,0],[24,1],[27,0],[28,0],[30,0],[31,0],[33,0],[34,0],[35,0],[37,0],[39,0],[41,0],[42,0],[43,0],[44,0],[45,0],[46,0],[49,0],[51,0],[53,0],[55,0],[56,0],[57,0],[59,0],[63,1],[67,0],[68,0],[69,0],[70,0],[71,0],[72,1],[73,0],[76,0],[83,1],[86,1],[96,0],[99,0],[100,0],[102,0],[104,0],[107,2],[108,0],[109,0],[118,0],[125,0],[126,0],[127,0],[129,0],[134,0],[134,2],[136,0],[137,0],[139,0],[146,0],[149,0],[155,0],[156,2]] },
        136: { fingerprint: '4ae256b3', marks: [[1,0],[6,0],[15,0],[15,2],[16,1],[17,0],[19,0],[21,0],[22,0],[23,0],[24,0],[25,0],[31,0],[32,0],[33,0],[35,1],[38,0],[40,0],[40,3],[41,0],[43,0],[43,3],[44,1],[48,0],[48,2],[49,0],[54,0],[55,0],[56,0],[58,0],[62,1],[64,0],[65,0],[69,1],[71,0]] },
        137: { fingerprint: '840d4b3d', marks: [[4,0],[12,0],[13,0],[14,0],[15,0],[16,0],[17,0],[18,0],[21,0],[27,0],[28,0],[30,0],[33,1],[34,0],[36,0],[37,0],[39,0],[42,0],[47,0],[49,0],[50,0],[51,1],[57,0],[58,0],[61,0],[62,0],[67,0],[76,3],[77,0],[78,1]] },
        138: { fingerprint: '6cb3976e', marks: [[9,0],[15,0],[18,0],[30,0],[33,0],[34,2],[39,0],[39,3],[42,1],[45,0],[48,2],[55,0],[62,0],[70,1],[72,0],[74,0],[78,0],[80,0],[83,0],[85,0],[95,0],[95,5],[98,0],[98,3],[103,0],[104,0],[104,5],[109,0],[109,3],[115,0],[118,0],[120,0],[121,0],[123,0],[126,1],[134,0],[137,0],[139,0],[141,0]] },
        139: { fingerprint: 'afbad2f8', marks: [[7,0],[8,0],[20,1],[50,0],[59,0],[62,0],[63,0],[69,0],[71,1],[79,1],[79,3],[83,0],[88,1],[95,1],[102,0],[107,0],[118,0],[118,3],[121,1],[123,2],[125,0],[126,1],[128,0],[132,1],[133,0]] },
        140: { fingerprint: '56cfd802', marks: [[7,0],[15,1],[16,0],[17,0],[18,0],[21,0],[24,0]] },
        141: { fingerprint: 'ce177ec5', marks: [[9,0],[11,1],[12,0],[20,0],[24,0]] },
    },
    // Maguen Avot 4.24, alfa-beta/000, Psalm 95.
    'chabbat-kabbalat': {
        1: { fingerprint: '7b4032f2', marks: [[4,0],[5,0],[8,0],[10,0],[10,2],[12,0],[26,0],[27,2],[29,0],[35,0],[37,0],[42,0],[43,2],[44,1],[53,0],[57,0],[61,0],[63,0],[69,0],[76,0],[82,0],[85,0],[88,0],[90,0],[92,0]] },
    },
    // Maguen Avot 4.24, louanges/000-001 and benedictions-homme-femme/000.
    'chabbat-ch-mi-cheberakh': {
        2: { fingerprint: '351e6cda', marks: [[5,0],[7,0],[8,0],[9,1]] },
    },
    // Maguen Avot 4.24, louanges/000-001 and benedictions-homme-femme/000.
    'zem-yah-ribon': {
        2: { fingerprint: '776dbf30', marks: [[4,0],[11,0],[11,3],[12,0],[13,0],[15,0]] },
        3: { fingerprint: 'b1f350e8', marks: [[3,0],[10,0],[10,3],[11,0],[12,0],[14,0]] },
        4: { fingerprint: '6c25cb5f', marks: [[0,0],[4,0],[9,0],[14,1],[17,0],[18,0],[19,0]] },
        5: { fingerprint: 'b1f350e8', marks: [[3,0],[10,0],[10,3],[11,0],[12,0],[14,0]] },
        6: { fingerprint: '3cfd30b1', marks: [[1,1],[2,2],[3,0],[5,0],[6,0],[7,0],[10,0],[11,0],[15,0],[15,3],[16,0],[16,4]] },
        7: { fingerprint: 'b1f350e8', marks: [[3,0],[10,0],[10,3],[11,0],[12,0],[14,0]] },
        8: { fingerprint: 'f50765a5', marks: [[4,0],[5,1],[6,0],[11,0],[18,0]] },
        9: { fingerprint: 'b1f350e8', marks: [[3,0],[10,0],[10,3],[11,0],[12,0],[14,0]] },
        10: { fingerprint: '83a27482', marks: [[0,0],[3,1],[10,0],[11,3],[14,0],[17,0]] },
        11: { fingerprint: 'b1f350e8', marks: [[3,0],[10,0],[10,3],[11,0],[12,0],[14,0]] },
    },
    // Maguen Avot 4.24, louanges/000-001 and benedictions-homme-femme/000.
    'zem-yedid-nefech': {
        2: { fingerprint: 'b262e5a4', marks: [[0,0],[4,0],[5,2],[7,0],[9,2],[10,0],[18,0],[21,0]] },
        3: { fingerprint: '1907e080', marks: [[10,0],[13,0],[19,0],[20,0]] },
        4: { fingerprint: '7899a4e1', marks: [[4,0],[15,0],[20,0],[22,0]] },
        5: { fingerprint: '868b5252', marks: [[2,1],[7,0],[10,1],[12,0],[12,3],[19,0]] },
    },
    // Maguen Avot 4.24, etude-nissan/000-006 and teroumot/001.
    'nissan-etude': {
        5: { fingerprint: '270daddf', marks: [[15,0],[23,0],[25,0],[26,0],[28,0],[30,0],[35,0],[36,0],[46,0],[47,0],[48,0],[51,0],[52,1],[53,1],[55,0],[60,0],[61,0]] },
        27: { fingerprint: 'dee21edd', marks: [[14,0],[22,0],[24,0],[25,0],[27,0],[29,0],[34,0],[35,0],[45,0],[46,0],[47,0],[50,0],[51,1],[52,1],[54,0],[59,0],[60,0]] },
        33: { fingerprint: 'a823f211', marks: [[12,0],[20,0],[22,0],[23,0],[25,0],[27,0],[32,0],[33,0],[43,0],[44,0],[45,0],[48,0],[49,1],[50,1],[52,0],[57,0],[58,0]] },
        38: { fingerprint: '022a88ab', marks: [[12,0],[20,0],[22,0],[23,0],[25,0],[27,0],[32,0],[33,0],[43,0],[44,0],[45,0],[48,0],[49,1],[50,1],[52,0],[57,0],[58,0]] },
        42: { fingerprint: '41c83c71', marks: [[12,0],[20,0],[22,0],[23,0],[25,0],[27,0],[32,0],[33,0],[43,0],[44,0],[45,0],[48,0],[49,1],[50,1],[52,0],[57,0],[58,0]] },
        47: { fingerprint: '8092f8d7', marks: [[12,0],[20,0],[22,0],[23,0],[25,0],[27,0],[32,0],[33,0],[43,0],[44,0],[45,0],[48,0],[49,1],[50,1],[52,0],[57,0],[58,0]] },
        52: { fingerprint: '114543f4', marks: [[12,0],[20,0],[22,0],[23,0],[25,0],[27,0],[32,0],[33,0],[43,0],[44,0],[45,0],[48,0],[49,1],[50,1],[52,0],[57,0],[58,0]] },
        57: { fingerprint: '4a713c78', marks: [[12,0],[20,0],[22,0],[23,0],[25,0],[27,0],[32,0],[33,0],[43,0],[44,0],[45,0],[48,0],[49,1],[50,1],[52,0],[57,0],[58,0]] },
        62: { fingerprint: '963fc26e', marks: [[12,0],[20,0],[22,0],[23,0],[25,0],[27,0],[32,0],[33,0],[43,0],[44,0],[45,0],[48,0],[49,1],[50,1],[52,0],[57,0],[58,0]] },
        67: { fingerprint: '3b4f00c1', marks: [[12,0],[20,0],[22,0],[23,0],[25,0],[27,0],[32,0],[33,0],[43,0],[44,0],[45,0],[48,0],[49,1],[50,1],[52,0],[57,0],[58,0]] },
        72: { fingerprint: '20058dd2', marks: [[14,0],[22,0],[24,0],[25,0],[27,0],[29,0],[34,0],[35,0],[45,0],[46,0],[47,0],[50,0],[51,1],[52,1],[54,0],[59,0],[60,0]] },
        77: { fingerprint: 'ffe0a457', marks: [[14,0],[22,0],[24,0],[25,0],[27,0],[29,0],[34,0],[35,0],[45,0],[46,0],[47,0],[50,0],[51,1],[52,1],[54,0],[59,0],[60,0]] },
        82: { fingerprint: '0bf7a3ec', marks: [[8,0],[10,0],[15,0],[16,1],[25,0],[26,1],[34,0],[36,1],[40,0],[54,1]] },
    },
    // Maguen Avot 4.24, priere-voyageur/000-001 and teroumot/000.
    'terouma-maasser': {
        8: { fingerprint: 'ba0568fa', marks: [[7,1],[8,0],[9,0],[10,0],[11,0]] },
        13: { fingerprint: '7e1ede76', marks: [[7,1],[8,0],[9,0]] },
        4: { fingerprint: '6a2f968e', marks: [[11,0],[15,0],[16,0],[27,0],[32,0],[35,0],[36,0],[48,0],[55,0]] },
        9: { fingerprint: '4ed567f6', marks: [[11,0],[15,0],[16,0],[27,0],[32,0],[35,0],[36,0],[52,0],[59,0]] },
        15: { fingerprint: '8cf52197', marks: [[5,0],[7,0],[9,0],[12,0]] },
        21: { fingerprint: '02496986', marks: [[1,0],[5,0],[7,0],[9,0],[12,0]] },
    },
    // Maguen Avot 4.24, priere-voyageur/000-001 and teroumot/000.
    'tefilat-haderekh': {
        2: { fingerprint: '49876c36', marks: [[0,0],[8,0],[13,0],[16,0],[24,0],[28,0],[34,0],[34,2],[35,0],[36,1],[37,1],[38,0],[39,1],[55,0]] },
        4: { fingerprint: '84379946', marks: [[0,0],[2,0],[3,3]] },
        5: { fingerprint: '1eb7df39', marks: [[1,1],[8,0],[11,0],[13,5]] },
        6: { fingerprint: '6b27ef48', marks: [[0,0],[0,3],[2,0],[2,3],[12,0],[13,0]] },
        7: { fingerprint: '187ca0f0', marks: [[4,0],[5,3],[7,0]] },
        8: { fingerprint: '654026ca', marks: [[5,0],[7,1],[8,0],[10,0],[11,0],[14,0],[15,0],[15,2],[17,0]] },
    },
    // Maguen Avot 4.24, evenements-divers/008-017.
    'pidyon-haben': {
        2: { fingerprint: 'eb4fadbb', marks: [[9,0],[12,0],[13,0],[16,0],[17,1],[37,0],[44,0],[45,0],[48,0],[50,0],[57,0],[59,0],[65,1],[69,0],[69,3],[72,0],[73,0],[78,0],[79,1],[82,1],[85,2],[87,0],[90,1],[93,0],[94,0],[95,0],[95,2],[96,4],[98,0],[99,0],[110,0],[114,1],[117,2]] },
        4: { fingerprint: '4c1dfa38', marks: [[10,0],[12,1],[16,0],[16,3],[19,0],[20,0]] },
        6: { fingerprint: 'cb867b49', marks: [[0,0],[6,1],[7,1],[8,1],[9,1],[10,0],[25,0],[26,0],[32,0],[37,0],[38,0],[40,0],[41,0],[43,0],[45,1],[46,1],[50,0],[50,3],[53,0],[54,0],[59,0],[60,0],[61,0],[63,0],[64,0],[65,0],[66,0],[67,0],[70,1],[72,1],[75,0],[80,0],[80,3],[81,0],[82,0],[91,2],[95,2]] },
        7: { fingerprint: 'ec070a4b', marks: [[7,1],[8,0],[9,0]] },
        8: { fingerprint: '946eaddf', marks: [[7,0],[7,2],[8,0],[9,1]] },
        10: { fingerprint: 'e8a59dc7', marks: [[2,0],[3,0]] },
        12: { fingerprint: 'ed27d0b9', marks: [[1,1],[3,0],[5,0],[12,0],[14,0]] },
        13: { fingerprint: '9526b6db', marks: [[0,0],[7,0],[15,0],[16,0],[17,1],[19,0],[21,1],[25,0]] },
    },
    // Maguen Avot 4.24, evenements-divers/008-017.
    'chabbat-ch-zeved-habat': {
        1: { fingerprint: '339bf14f', marks: [[1,0],[3,0],[4,2],[14,2]] },
        2: { fingerprint: '7bfa8060', marks: [[6,0],[10,0],[14,0],[17,1],[19,0],[22,0],[25,0],[26,3],[27,1],[29,1],[31,0],[32,1],[33,1],[35,1],[36,0],[37,0],[39,0],[40,0],[41,0],[42,0],[43,0],[44,0]] },
    },
    // Maguen Avot 4.24, benedictions-diverses/004-005 and evenements-divers/000-007.
    'brit-mila': {
        2: { fingerprint: 'a975b703', marks: [[0,0],[3,0],[6,1],[7,1],[8,1],[9,1],[10,0],[24,0],[25,0],[26,0],[40,0],[43,0],[46,0],[58,0],[63,1],[64,0],[66,0],[67,0],[70,0],[71,0],[75,0],[76,0],[78,0],[80,0],[80,3],[82,0],[83,0],[87,0],[89,0],[90,0],[91,0],[92,0],[93,0],[96,1],[100,0],[104,0],[108,0],[111,0],[114,3],[116,0],[121,1],[123,0],[126,0],[129,1],[131,0],[134,0],[136,0],[139,0]] },
        4: { fingerprint: 'b14542dd', marks: [[0,0],[3,0],[6,1],[7,1],[8,1],[9,1],[10,0],[24,0],[25,0],[26,0],[34,0],[39,0],[51,1],[56,1],[57,2],[61,1],[62,0],[64,0],[66,0],[70,1],[71,0],[72,1],[75,0],[80,0],[80,3],[81,0],[82,0],[91,2],[95,2]] },
        6: { fingerprint: '579ae39b', marks: [[2,0]] },
        8: { fingerprint: '96b4c292', marks: [[4,0],[13,0],[13,2],[18,4],[21,1],[23,0],[29,0]] },
        10: { fingerprint: '35883ccc', marks: [[2,1]] },
        12: { fingerprint: '8d78f0d3', marks: [[0,2],[1,0]] },
        14: { fingerprint: '0ee0648e', marks: [[2,0],[4,0],[6,0],[7,0],[10,2],[15,0]] },
        16: { fingerprint: 'a8f1f3c6', marks: [[0,0]] },
        17: { fingerprint: 'a7ab681b', marks: [[6,0]] },
        23: { fingerprint: 'bc045992', marks: [[7,1],[8,0],[9,0],[10,0],[11,1]] },
        25: { fingerprint: 'e8090763', marks: [[0,0],[2,1],[5,0],[7,0],[8,0],[9,1]] },
        27: { fingerprint: '17a5753c', marks: [[6,1]] },
        29: { fingerprint: '0ae47750', marks: [[7,1],[8,0],[9,0]] },
        31: { fingerprint: '946eaddf', marks: [[7,0],[7,2],[8,0],[9,1]] },
        33: { fingerprint: '128432e3', marks: [[3,0]] },
        34: { fingerprint: 'd120c7f5', marks: [[7,0]] },
        36: { fingerprint: 'b8f2e208', marks: [[8,0]] },
        37: { fingerprint: '4dd17785', marks: [[8,0],[10,0],[11,1],[13,0],[15,0],[16,0],[27,0],[28,0],[31,0],[33,0],[34,0],[37,1],[42,1]] },
        38: { fingerprint: '09e06926', marks: [[8,0],[10,1],[11,0],[12,0],[13,0],[26,0],[28,0],[30,1],[35,0],[36,0],[38,0],[42,1],[43,0],[46,0],[62,0],[64,0],[66,0],[67,0],[70,0],[76,1],[77,0],[79,0],[80,0],[81,0],[82,0],[89,0],[95,0],[95,2],[96,0],[98,1],[102,0],[103,0],[104,1],[106,0],[107,0],[109,0]] },
        39: { fingerprint: '55da7ff0', marks: [[4,0],[7,1],[8,0],[13,0],[16,0],[18,0],[18,3],[24,0],[28,0],[30,0],[32,0],[35,1],[36,0],[37,0],[39,0],[41,1],[43,0]] },
    },
    // Maguen Avot 4.24, benedictions-diverses/004-005 and evenements-divers/000-007.
    'cheva-berakhot': {
        1: { fingerprint: 'fa4a3944', marks: [[3,0]] },
        2: { fingerprint: 'd120c7f5', marks: [[7,0]] },
        5: { fingerprint: 'f3b0d31f', marks: [[10,0],[11,0],[12,0],[14,0]] },
        6: { fingerprint: '839451fe', marks: [[2,0],[4,0],[6,0],[7,1],[8,0],[12,0],[14,0]] },
        7: { fingerprint: 'bb5acac5', marks: [[1,0],[4,0],[5,0],[5,3],[6,0],[12,0],[14,0]] },
        8: { fingerprint: 'f5341f77', marks: [[9,0],[11,0],[15,0],[17,0],[19,0],[20,0],[24,0],[25,0],[26,1],[27,0],[30,0],[34,0],[40,1],[42,0],[46,0]] },
        12: { fingerprint: '0ee0648e', marks: [[2,0],[4,0],[6,0],[7,0],[10,2],[15,0]] },
    },
    // Maguen Avot 4.24, benedictions-diverses/004-005 and evenements-divers/000-007.
    'maake': {
        2: { fingerprint: 'f6aab5bd', marks: [[7,1],[8,0],[9,0]] },
    },
    // Maguen Avot 4.24, benedictions-diverses/004-005 and evenements-divers/000-007.
    'eclairs-tonnerre': {
        2: { fingerprint: '10fd84c2', marks: [[8,0]] },
        4: { fingerprint: '087255ee', marks: [[7,1]] },
    },
    // Maguen Avot 4.24, tikoun-haclali/008 and benediction-arbres/001-005 and benedictions-diverses/000-003.
    'tevilat-kelim': {
        4: { fingerprint: 'd081e3df', marks: [[7,1],[8,0],[9,0],[11,0],[12,0]] },
        6: { fingerprint: 'b0d32b1f', marks: [[7,1],[8,0],[9,0],[11,0]] },
    },
    // Maguen Avot 4.24, tikoun-haclali/008 and benediction-arbres/001-005 and benedictions-diverses/000-003.
    'mezouza': {
        2: { fingerprint: '5adb321c', marks: [[7,1],[8,0],[9,0],[11,0]] },
    },
    // Maguen Avot 4.24, tikoun-haclali/008 and benediction-arbres/001-005 and benedictions-diverses/000-003.
    'arc-en-ciel': {
        2: { fingerprint: '3fbcb9ab', marks: [[7,1],[9,1],[10,0],[11,0]] },
    },
    // Maguen Avot 4.24, tikoun-haclali/008 and benediction-arbres/001-005 and benedictions-diverses/000-003.
    'birkhot-hareach': {
        2: { fingerprint: '704678b4', marks: [[8,0]] },
        4: { fingerprint: '200d9d27', marks: [[8,0]] },
        6: { fingerprint: '21087c35', marks: [[8,0]] },
    },
    // Maguen Avot 4.24, tikoun-haclali/008 and benediction-arbres/001-005 and benedictions-diverses/000-003.
    'hala': {
        7: { fingerprint: 'e80a47ae', marks: [[8,1],[9,0],[10,0],[11,0],[13,0]] },
    },
    // Maguen Avot 4.24, tikoun-haclali/008 and benediction-arbres/001-005 and benedictions-diverses/000-003.
    'chehehyanou': {
        5: { fingerprint: 'b726897c', marks: [[7,0],[7,2],[8,0],[9,1]] },
    },
    // Maguen Avot 4.24, tikoun-haclali/008 and benediction-arbres/001-005 and benedictions-diverses/000-003.
    'nissan-ilanot': {
        3: { fingerprint: '2c7d0125', marks: [[0,0],[3,0],[6,1],[7,1],[8,1],[9,1],[10,0],[24,0],[25,0],[26,0],[29,1],[31,1],[33,1],[41,0],[41,2],[43,2],[45,0],[46,0],[51,0],[52,0],[57,1],[58,0],[60,1],[66,0],[68,4],[69,0],[70,0],[75,0],[79,1],[80,0],[81,1],[83,0],[84,0],[86,1],[87,1],[88,0],[89,0],[91,0],[92,1],[97,1],[98,1],[100,0],[101,0],[103,1],[104,1],[106,0],[108,0],[110,1],[114,0],[116,0],[118,0],[124,0],[124,1]] },
        4: { fingerprint: '26cdf36d', marks: [[8,1],[11,0],[15,0],[17,0],[18,0],[23,1],[26,1],[28,0],[29,0],[34,2],[37,0],[40,0],[45,0],[46,0],[47,0],[50,0],[52,0],[54,0],[55,0],[56,0],[61,1],[61,3],[65,0],[68,0],[70,0],[73,0]] },
        5: { fingerprint: 'e2aac0e1', marks: [[7,2],[11,2]] },
        6: { fingerprint: '90ae0cd3', marks: [[8,0],[9,0],[12,0],[14,0],[18,0]] },
        8: { fingerprint: '3f164aeb', marks: [[0,0],[8,0],[9,0],[10,0],[12,0],[13,0],[15,0],[19,1],[28,1],[33,1],[35,2],[39,1],[40,0],[41,1],[42,0],[46,1],[56,0],[62,0],[72,0],[74,0],[75,0],[75,2],[77,0],[78,0],[82,0],[92,2],[96,0],[96,3],[97,0],[104,0],[105,0],[106,0],[113,1],[114,1],[116,0],[117,1],[120,0],[123,0],[124,0],[124,2],[125,0],[126,0],[126,2],[128,0],[135,0],[139,0],[141,0],[144,0],[146,0],[148,0],[151,0],[152,1],[154,0],[156,0],[161,0],[162,0],[163,0],[163,2],[164,0],[165,0],[168,0],[170,0],[170,2],[172,0],[173,0],[178,0],[179,0],[180,0],[181,0],[183,0],[185,1],[187,0],[195,0],[196,0],[200,0],[209,0],[213,0],[220,0],[222,0],[223,0]] },
        9: { fingerprint: 'ab4a0b50', marks: [[18,0],[19,0],[24,3],[26,0],[28,0],[29,1],[30,0],[31,0],[32,0],[33,0],[34,0],[37,1],[38,0],[39,0],[40,1],[41,0],[43,1],[44,0],[46,0],[47,0],[48,0],[49,0],[50,0],[51,0],[52,0],[54,0],[57,0],[61,0],[63,0],[69,0],[75,0],[78,0],[82,0],[84,0]] },
        10: { fingerprint: 'f25ab44e', marks: [[0,0],[5,0],[12,0],[17,0],[21,0],[24,0],[26,1]] },
        11: { fingerprint: '80ca8f1c', marks: [[2,0],[4,0],[4,2],[9,1],[12,1],[13,0],[14,0],[15,1],[16,0],[17,2],[22,0],[26,0],[27,0],[28,0],[32,1],[34,0],[36,0],[39,0],[40,0],[43,0],[45,0],[46,1],[47,0],[47,3],[48,0],[50,0],[51,2],[55,0]] },
    },
    // Maguen Avot 4.24, tikoun-haclali/008 and benediction-arbres/001-005 and benedictions-diverses/000-003.
    'tikoun-haklali-fin': {
        1: { fingerprint: '6be9c36b', marks: [[5,0],[9,0],[10,0],[13,0],[14,0],[16,0],[18,0],[20,0],[21,1],[23,0],[24,1],[27,0],[28,1],[36,0],[42,5],[47,0],[50,0],[54,0],[59,0],[60,1],[61,0],[62,0],[64,0],[65,0],[67,0],[68,0],[70,1],[73,0],[77,0],[82,0],[84,0],[85,0],[88,1],[91,0],[92,1],[97,0],[101,0],[103,2],[106,0],[110,0],[111,0],[113,0],[116,0],[119,0],[122,0],[124,0],[125,0],[126,0],[130,0],[133,0],[134,0],[137,0],[138,0],[140,0],[142,0],[144,1],[145,0]] },
    },
    // Maguen Avot 4.24, tikoun-haclali/008 and benediction-arbres/001-005 and benedictions-diverses/000-003.
    'tikoun-haklali-lecture': {
        1: { fingerprint: '42e3b79f', marks: [[3,0],[5,0],[7,0],[13,1],[17,0],[19,3],[21,3],[22,0],[22,2],[24,0]] },
    },
    // Maguen Avot 4.24, tikoun-haclali/008 and benediction-arbres/001-005 and benedictions-diverses/000-003.
    'tikoun-haklali-150': {
        1: { fingerprint: 'b6ef82b6', marks: [[0,1],[2,1],[4,0],[5,1],[8,1],[10,1],[11,0],[13,1],[14,0],[16,1],[17,0],[18,0],[19,1],[20,0],[22,1],[23,0],[24,0],[25,1],[26,0],[26,3],[28,1],[29,0],[29,3],[30,0],[32,1],[33,0],[35,1]] },
    },
    // Maguen Avot 4.24, tikoun-haclali/008 and benediction-arbres/001-005 and benedictions-diverses/000-003.
    'tikoun-haklali-137': {
        1: { fingerprint: 'b3750cce', marks: [[7,0],[7,2],[12,0],[17,0],[21,0],[37,0],[39,0],[41,0],[42,0],[45,2],[50,0],[54,0],[56,1],[60,0],[61,2],[69,1],[71,1],[74,0],[79,0]] },
    },
    // Maguen Avot 4.24, tikoun-hatsot/010-011 and tikoun-haclali/000-007.
    'tikoun-haklali-105': {
        1: { fingerprint: '0364268e', marks: [[9,1],[12,0],[13,2],[14,3],[15,0],[19,0],[28,2],[32,3],[37,0],[39,0],[43,0],[47,0],[48,0],[51,0],[57,1],[58,0],[60,0],[61,0],[62,0],[63,0],[66,0],[70,0],[74,0],[77,0],[79,4],[90,0],[93,0],[95,1],[97,0],[111,0],[123,0],[126,0],[132,3],[135,0],[137,0],[141,0],[142,1],[143,0],[147,0],[149,0],[154,0],[161,0],[175,0],[180,0],[183,0],[187,0],[190,0],[193,0],[193,3],[194,0],[200,0],[201,0],[207,0],[210,1],[213,0],[217,0],[218,0],[223,0],[225,0],[229,0],[230,0],[232,0],[235,0],[236,0],[237,0],[242,0],[249,0],[250,0],[251,0],[255,0],[256,0],[269,0],[276,0],[277,0],[279,0],[285,0],[288,2],[290,0],[292,1]] },
    },
    // Maguen Avot 4.24, tikoun-hatsot/010-011 and tikoun-haclali/000-007.
    'tikoun-haklali-90': {
        1: { fingerprint: '43213d77', marks: [[0,0],[1,0],[9,0],[11,0],[14,1],[16,0],[28,0],[33,0],[34,0],[38,0],[40,0],[48,0],[50,0],[51,0],[54,0],[59,0],[67,0],[70,0],[72,0],[73,0],[77,0],[79,0],[81,0],[92,1],[94,1],[98,0],[99,0],[105,0],[108,1],[111,1],[111,3],[112,0],[112,3],[113,0],[115,1],[118,0],[127,0],[135,2],[139,2]] },
    },
    // Maguen Avot 4.24, tikoun-hatsot/010-011 and tikoun-haclali/000-007.
    'tikoun-haklali-77': {
        1: { fingerprint: '76db98ed', marks: [[2,0],[3,0],[8,0],[12,0],[14,0],[20,1],[21,0],[26,2],[28,0],[30,0],[34,0],[37,0],[42,0],[44,2],[45,0],[48,0],[52,1],[55,0],[64,0],[71,0],[77,0],[78,0],[84,2],[87,0],[88,0],[109,0],[111,0],[120,2],[121,0],[126,1],[127,0],[135,0],[142,1],[143,0],[145,0],[145,2],[151,0],[153,0]] },
    },
    // Maguen Avot 4.24, tikoun-hatsot/010-011 and tikoun-haclali/000-007.
    'tikoun-haklali-59': {
        1: { fingerprint: 'f80a454c', marks: [[3,0],[15,0],[15,2],[25,0],[31,0],[34,0],[36,0],[37,0],[40,1],[41,0],[44,0],[65,0],[67,0],[71,0],[76,0],[86,0],[86,2],[96,0],[97,0],[102,0],[103,0],[104,0],[108,0],[110,0],[112,0],[113,0],[117,0],[118,0],[121,0],[128,0],[132,2],[145,0]] },
    },
    // Maguen Avot 4.24, tikoun-hatsot/010-011 and tikoun-haclali/000-007.
    'tikoun-haklali-42': {
        1: { fingerprint: '92599656', marks: [[2,1],[4,0],[17,0],[21,0],[22,0],[38,0],[38,3],[48,0],[50,0],[63,0],[71,3],[74,0],[77,0],[79,0],[81,0],[85,0],[89,0],[92,3],[95,0],[96,0],[98,2],[99,0],[102,0],[106,0],[108,0],[109,0],[111,2],[112,0],[129,0]] },
    },
    // Maguen Avot 4.24, tikoun-hatsot/010-011 and tikoun-haclali/000-007.
    'tikoun-haklali-41': {
        1: { fingerprint: 'e6208930', marks: [[2,0],[7,0],[9,0],[9,2],[12,2],[16,0],[17,1],[18,0],[24,0],[28,0],[33,0],[39,2],[44,0],[45,0],[46,0],[48,1],[50,0],[57,0],[67,0],[68,0],[78,0],[87,0],[91,3],[93,0],[104,0],[108,0],[109,0],[115,0],[118,0]] },
    },
    // Maguen Avot 4.24, tikoun-hatsot/010-011 and tikoun-haclali/000-007.
    'tikoun-haklali-32': {
        1: { fingerprint: '54203c68', marks: [[0,0],[3,0],[5,0],[14,0],[15,0],[16,0],[21,0],[31,0],[32,0],[43,0],[45,0],[56,0],[57,0],[59,0],[69,1],[72,0],[75,0],[76,0],[84,0],[85,0],[88,0],[93,0],[98,0],[101,0],[101,3],[102,1],[104,0],[106,0]] },
    },
    // Maguen Avot 4.24, tikoun-hatsot/010-011 and tikoun-haclali/000-007.
    'tikoun-haklali-16': {
        1: { fingerprint: '25b23261', marks: [[1,0],[18,0],[23,1],[33,0],[35,0],[37,0],[39,0],[46,1],[49,1],[55,0],[58,1],[62,0],[72,0],[74,0],[85,1],[91,0],[94,0]] },
    },
    // Maguen Avot 4.24, tikoun-hatsot/010-011 and tikoun-haclali/000-007.
    'tikoun-haklali-intention': {
        3: { fingerprint: '96ee57b6', marks: [[4,0],[10,0],[13,1],[14,1],[17,2],[19,0],[24,0],[27,0],[31,0],[40,0],[43,0]] },
        4: { fingerprint: '747c5870', marks: [[4,0],[5,0],[5,2],[8,0],[10,0],[10,2],[12,0],[13,1]] },
    },
    // Maguen Avot 4.24, tikoun-hatsot/000-009.
    'tikoun-lea': {
        1: { fingerprint: 'b6fdaa53', marks: [[2,1],[4,0],[17,0],[21,0],[22,0],[38,0],[38,3],[48,0],[50,0],[63,0],[71,3],[74,0],[77,0],[79,0],[81,0],[85,0],[89,0],[92,3],[95,0],[96,0],[98,2],[99,0],[102,0],[106,0],[108,0],[109,0],[111,2],[112,0],[129,0]] },
        2: { fingerprint: '57a34d30', marks: [[2,0],[4,0],[9,0],[10,0],[10,2],[16,0],[20,0],[22,0],[24,3],[27,0],[30,2],[31,0],[32,2],[33,0],[41,0],[42,0],[56,0]] },
        4: { fingerprint: '2f25fccd', marks: [[2,0],[5,0],[7,0],[19,0],[20,0],[23,0],[25,0],[27,0],[28,0],[28,2],[30,1],[33,0],[42,0],[44,1],[48,0],[51,0],[54,0],[60,0],[68,0]] },
        5: { fingerprint: '216068b5', marks: [[0,0],[4,1],[6,0],[6,2],[12,0],[13,0],[14,0],[15,0],[18,0],[22,1],[24,0],[33,0],[35,0],[37,0],[40,1],[45,1],[46,0],[50,0],[51,0],[53,0],[56,0],[65,0],[69,0],[70,0],[72,1],[75,0],[84,0]] },
        7: { fingerprint: '9c752a30', marks: [[0,1],[3,0],[5,0],[6,0],[7,0],[8,0],[11,0],[12,0],[15,0],[17,0],[22,0],[24,0],[30,0],[31,0],[35,0],[47,0],[49,0],[52,0],[53,0],[55,0],[57,0],[58,0],[60,0],[61,0],[68,0],[70,0]] },
        8: { fingerprint: '5e59696b', marks: [[2,0],[3,0],[14,0],[15,0],[17,0],[18,0],[20,1],[25,0],[28,0],[31,0],[32,0],[32,2],[34,0],[35,0],[37,0],[39,0],[41,0],[43,0],[45,1],[52,1],[55,0],[55,2],[56,0],[57,0],[58,0],[58,2],[63,0],[70,0],[72,0],[75,0],[78,0],[81,0],[84,1],[85,0],[86,2],[92,0],[94,0],[95,0],[96,2],[97,2],[98,1],[99,0],[100,0],[107,0],[108,0],[109,0],[112,0],[116,0],[121,0],[131,0],[136,4],[139,1],[141,0],[147,0]] },
        11: { fingerprint: '1f09698a', marks: [[1,0],[3,1],[5,0]] },
        13: { fingerprint: 'f7ece216', marks: [[18,0],[19,0],[24,3],[26,0],[28,0],[29,1],[30,0],[31,0],[32,0],[33,0],[34,0],[37,1],[38,0],[39,0],[40,1],[41,0],[43,1],[44,0],[46,0],[47,0],[48,0],[49,0],[57,0],[58,0],[59,0],[61,0],[63,0],[65,2],[67,0],[68,0],[70,0]] },
        14: { fingerprint: '7b9a9400', marks: [[2,0],[8,0],[11,0],[13,1],[16,2],[28,0],[32,0],[36,0],[37,0],[47,0]] },
    },
    // Maguen Avot 4.24, tikoun-hatsot/000-009.
    'tikoun-rahel': {
        1: { fingerprint: 'c4809795', marks: [[7,0],[7,2],[12,0],[17,0],[21,0],[37,0],[39,0],[41,0],[42,0],[45,2],[50,0],[54,0],[56,1],[60,0],[61,2],[69,1],[71,1],[74,0],[79,0]] },
        2: { fingerprint: '0348b7b1', marks: [[1,0],[5,0],[6,1],[12,0],[13,0],[19,0],[21,0],[23,0],[28,0],[29,0],[30,0],[44,0],[47,0],[53,0],[54,0],[57,0],[64,0],[73,0],[77,0],[82,0],[83,0],[84,0],[85,0],[86,0],[89,0],[90,0],[98,0],[104,0],[107,0],[108,0],[110,0],[111,0],[112,0],[123,0],[126,0],[127,0],[128,0],[130,0],[131,0]] },
        3: { fingerprint: '5ad50f36', marks: [[0,0],[6,1],[11,0],[13,0],[14,0],[16,0],[19,0],[21,0],[30,0],[41,0],[51,0],[54,1],[58,0],[60,1],[64,0],[66,0],[67,0],[68,0],[70,0],[72,0],[73,0],[77,0],[79,1],[82,0],[86,1],[88,0],[91,0],[92,0],[101,1],[125,1],[129,0],[132,0],[138,0],[143,0],[146,0],[150,0],[154,0],[158,0],[161,0]] },
        4: { fingerprint: '12fb3dbc', marks: [[2,1],[4,2],[5,0],[8,1],[11,0],[20,0],[21,0],[29,0],[33,1],[38,0],[43,1]] },
        5: { fingerprint: '9c792d4c', marks: [[0,0],[6,0],[7,1],[15,0],[16,0],[23,1],[26,2],[32,0],[33,0],[36,0],[38,1],[43,0],[46,0],[52,1],[54,0]] },
        7: { fingerprint: '15aa2f8f', marks: [[2,0],[4,1],[7,0],[18,0],[23,0],[24,0],[27,0],[28,0],[38,0],[41,0],[42,0],[44,0],[51,0],[53,0],[53,2],[56,1],[58,0]] },
        8: { fingerprint: '6400e85d', marks: [[2,0],[6,0],[15,0],[17,0],[19,0],[23,0]] },
    },
    // Maguen Avot 4.24, pourim/047-048.
    'pourim-jour': {
        2: { fingerprint: '7f03a8f1', marks: [[9,0],[10,0],[13,0],[24,0],[26,0],[31,0],[35,0],[39,0],[44,0],[46,0],[49,0],[53,0],[60,0],[61,0],[63,0],[75,0],[78,0],[80,0],[87,0],[91,0],[92,0],[93,0],[106,0]] },
    },
    // Maguen Avot 4.24, selihot/060-065 and moussaf-hol-hamoed/000-003.
    'hm-moussaf': {
        9: { fingerprint: '0c6a789f', marks: [[11,0],[15,0],[16,0],[17,0],[22,0],[23,0],[27,0],[32,0],[33,0],[37,0],[38,0],[39,0],[50,0],[53,0]] },
        11: { fingerprint: 'a832e9a3', marks: [[1,0],[6,0],[8,0],[10,1],[11,0],[12,0],[13,0],[16,0],[18,0]] },
        12: { fingerprint: 'd47a3f30', marks: [[4,0],[10,0],[13,0]] },
        14: { fingerprint: 'c4579d1d', marks: [[13,0]] },
        16: { fingerprint: 'db428fb2', marks: [[13,0]] },
        18: { fingerprint: 'a3a61b31', marks: [[0,0]] },
        19: { fingerprint: '3ff28bd4', marks: [[3,1],[7,0],[10,0],[12,0],[14,0],[15,1],[16,0],[17,0],[18,0],[23,0],[27,1],[29,4],[30,0]] },
        20: { fingerprint: 'c3b4ec42', marks: [[0,0],[10,1],[12,0],[13,3],[14,0],[16,0],[17,0],[18,1],[19,0],[24,0],[27,0],[28,0],[29,0],[31,0],[34,0],[35,0],[38,1],[45,0],[47,0],[48,0],[50,3],[51,0],[55,0],[57,0],[59,2],[61,0],[62,0],[64,0]] },
        26: { fingerprint: '99905bc5', marks: [[10,0],[11,0],[12,0],[13,0],[14,0],[15,0],[18,0]] },
        27: { fingerprint: '80281bbc', marks: [[18,0],[19,0],[20,2],[21,2],[24,3],[26,0],[28,0],[29,1],[30,0],[31,0],[32,0],[33,0],[34,0],[37,1],[38,0],[39,0],[40,1],[41,0],[43,1],[44,0],[46,0],[47,0],[48,0],[51,0],[52,0],[54,0],[58,0],[64,0],[70,0],[76,0],[79,0],[85,0]] },
        28: { fingerprint: 'd28e041a', marks: [[0,0],[6,0],[7,0],[11,0],[12,0],[12,2],[14,0],[14,2]] },
        31: { fingerprint: 'c3bfa8de', marks: [[0,1],[1,0],[4,0],[5,1],[10,0],[12,0],[14,0],[20,0],[27,0],[27,3],[28,0],[31,0],[31,2],[32,0],[36,0],[41,0],[41,2]] },
    },
    // Maguen Avot 4.24, selihot/000-009.
    'selihot-generales': {
        0: { fingerprint: '2a93857c', marks: [[1,0],[2,0],[5,0],[6,0],[7,1],[9,0],[14,1],[16,2],[19,0],[19,2]] },
        1: { fingerprint: '1affecac', marks: [[1,2],[4,0],[4,2],[14,0],[15,0],[16,4],[19,3],[20,1],[21,0],[23,0],[25,2],[26,3],[27,1],[28,0],[32,1],[33,0],[34,0],[38,0],[39,0],[41,1],[44,0],[46,0],[46,2],[47,2],[50,2],[52,1],[52,5],[53,2],[56,2],[58,0],[58,4],[59,0],[61,0],[65,1],[70,0],[79,0],[79,2],[80,0],[81,4],[83,1],[83,5],[84,0],[85,0],[86,1],[88,0],[89,1],[92,4],[96,5],[97,0],[102,0],[104,0],[105,0],[106,1],[110,0],[111,0],[116,0],[120,2],[121,0],[126,0],[127,0],[128,0],[129,0],[133,0],[135,0],[139,0],[140,0],[142,0],[143,1],[145,0],[151,0],[153,1],[155,0],[157,0],[164,0],[167,0],[170,0],[172,1]] },
        3: { fingerprint: 'dc1cf064', marks: [[3,0],[6,0],[7,0],[8,0],[10,0],[11,0],[14,0],[15,1],[16,0],[17,0],[18,0],[21,1],[23,0],[24,1],[26,0],[28,0],[30,0],[31,1],[34,0],[35,1],[36,2],[39,0],[41,1],[42,0],[46,0],[47,0],[48,0],[53,0],[54,0],[56,0],[58,0],[60,0],[65,0],[69,0],[72,1],[74,0],[76,0]] },
        4: { fingerprint: '3a593a96', marks: [[0,0],[2,1],[3,0],[11,0],[14,2],[15,0],[16,0],[17,0],[20,0],[20,3],[21,0],[22,0],[26,0],[28,1],[29,0],[30,0],[31,0],[34,0],[35,0],[36,1],[38,0],[39,0],[42,0],[44,0],[46,1],[47,1],[51,0],[55,0],[57,0],[63,0],[71,0],[72,1],[73,1],[75,0],[80,1],[82,0],[92,1],[94,0],[98,0],[99,1],[102,1],[105,0],[106,1],[108,1],[113,0],[114,0],[115,1],[120,1],[122,0],[122,2],[129,0],[130,0],[130,4],[135,0],[136,0],[138,0],[142,0],[143,0],[149,3],[152,0],[156,0],[161,0],[165,0],[166,0],[168,0],[171,0],[178,0],[185,1],[188,0],[194,0],[204,0],[205,0],[214,1],[215,1],[216,0],[219,1],[220,0],[222,0],[222,3],[232,0]] },
        5: { fingerprint: '98a9a69c', marks: [[5,0],[5,3],[7,0],[9,0],[11,0],[13,0],[19,0]] },
        6: { fingerprint: '766f29dd', marks: [[0,0],[0,3],[2,0],[3,1],[5,0],[7,0],[8,0],[10,0],[10,2],[11,0],[13,0],[13,2],[14,0],[16,0],[17,0],[19,0],[20,1]] },
        7: { fingerprint: 'dbfdd343', marks: [[0,0],[0,3],[3,0],[5,0],[6,0],[8,0],[10,0],[11,0],[13,0],[14,0],[18,0],[20,0]] },
        8: { fingerprint: 'cadb6646', marks: [[0,0],[0,3],[4,2],[6,0],[9,2],[10,1],[11,2],[12,0],[13,2],[16,0],[17,0]] },
        9: { fingerprint: '028c471f', marks: [[0,0],[0,3],[3,0],[4,0],[4,2],[6,4],[8,0],[10,0],[12,0],[21,0]] },
        10: { fingerprint: '56e6b2a5', marks: [[1,0],[3,0],[8,0],[9,0],[9,3],[12,1],[15,2],[16,0],[21,0],[24,0]] },
        11: { fingerprint: '01674410', marks: [[1,0],[2,0],[3,1],[7,0],[8,0],[8,4],[12,0],[21,0],[22,3],[28,1],[39,0],[44,0],[46,0],[49,0],[56,0],[60,2],[61,0],[62,0],[63,1],[65,1],[66,0]] },
        12: { fingerprint: '1ba817cf', marks: [[15,0],[17,1],[18,3],[20,0],[24,0],[26,0],[33,0],[34,1],[35,0],[38,0],[39,0],[40,1],[41,0],[45,0],[47,0],[55,0],[57,0]] },
        13: { fingerprint: '24f58d39', marks: [[1,0],[5,0],[6,0],[9,0],[12,0],[21,0],[22,0],[23,0],[25,1],[26,1]] },
        14: { fingerprint: '5bebb087', marks: [[3,0],[4,0],[5,0],[6,0]] },
        15: { fingerprint: 'ad125a19', marks: [[3,0],[4,0]] },
        16: { fingerprint: '9594a635', marks: [[3,0],[4,0],[5,0]] },
        17: { fingerprint: '8efff0f3', marks: [[3,0],[4,0],[5,0]] },
        18: { fingerprint: 'a3802a8b', marks: [[3,0],[4,0]] },
        19: { fingerprint: 'ff515cea', marks: [[3,0],[4,0]] },
        20: { fingerprint: '9733573b', marks: [[3,0],[4,0],[6,0]] },
        21: { fingerprint: '6da3ff57', marks: [[3,0],[4,0]] },
        22: { fingerprint: '48996dda', marks: [[3,0],[4,1]] },
        23: { fingerprint: '0e8f8a57', marks: [[2,0],[3,0]] },
        24: { fingerprint: '83dc0337', marks: [[1,0],[4,0]] },
        25: { fingerprint: '3c4f1873', marks: [[2,0],[3,1]] },
        26: { fingerprint: 'b35672b1', marks: [[3,1]] },
        27: { fingerprint: 'cdd3f4c3', marks: [[2,0],[4,0]] },
        29: { fingerprint: '2f2f0560', marks: [[1,0],[2,2],[3,0]] },
        34: { fingerprint: '4d2bc793', marks: [[1,4]] },
        35: { fingerprint: '767622ae', marks: [[6,0],[7,0]] },
        36: { fingerprint: 'b1e77a34', marks: [[2,0],[3,0]] },
        37: { fingerprint: '32603276', marks: [[2,0],[3,0]] },
        38: { fingerprint: 'bf088171', marks: [[2,0],[4,1]] },
        39: { fingerprint: 'ec43c080', marks: [[2,0],[3,0],[5,1]] },
        40: { fingerprint: 'cdbebbf3', marks: [[1,0],[3,0]] },
        41: { fingerprint: 'dde6fe7d', marks: [[3,0]] },
        42: { fingerprint: '83535e61', marks: [[1,0],[2,1],[3,0],[4,0]] },
        43: { fingerprint: '673b2831', marks: [[1,0]] },
        44: { fingerprint: '2d9db6f1', marks: [[1,0],[2,1]] },
        45: { fingerprint: 'd55f7b58', marks: [[4,0]] },
        46: { fingerprint: '8c2c3970', marks: [[1,0],[2,0],[3,1]] },
        47: { fingerprint: '2829fd25', marks: [[1,0],[3,0]] },
        48: { fingerprint: 'a27ba422', marks: [[2,0],[4,0]] },
        49: { fingerprint: 'f2ae574d', marks: [[3,1]] },
        52: { fingerprint: '56bd332f', marks: [[1,0]] },
        53: { fingerprint: '24f58d39', marks: [[1,0],[5,0],[6,0],[9,0],[12,0],[21,0],[22,0],[23,0],[25,1],[26,1]] },
        54: { fingerprint: '2c33950a', marks: [[4,0],[11,1],[14,0],[15,1],[16,0],[20,0],[23,0],[23,2],[25,0],[27,2],[29,1],[30,0],[32,0],[35,0],[45,1],[46,1],[50,2],[52,1],[53,0],[58,0],[59,0],[59,4],[62,0],[64,0],[67,1],[69,0],[71,0],[73,0],[74,0]] },
        55: { fingerprint: '1ba817cf', marks: [[15,0],[17,1],[18,3],[20,0],[24,0],[26,0],[33,0],[34,1],[35,0],[38,0],[39,0],[40,1],[41,0],[45,0],[47,0],[55,0],[57,0]] },
        56: { fingerprint: '24f58d39', marks: [[1,0],[5,0],[6,0],[9,0],[12,0],[21,0],[22,0],[23,0],[25,1],[26,1]] },
        57: { fingerprint: 'd0d1ab06', marks: [[7,1],[8,2],[15,0],[17,2],[20,0],[22,0],[23,0],[28,0],[29,1],[35,0],[39,0],[42,0],[43,0],[46,0],[48,2],[49,0],[49,3],[54,0],[57,0],[59,0],[60,0],[63,0],[63,2],[66,1],[67,0],[69,0],[71,0],[73,0],[75,1],[76,4]] },
        58: { fingerprint: '1ba817cf', marks: [[15,0],[17,1],[18,3],[20,0],[24,0],[26,0],[33,0],[34,1],[35,0],[38,0],[39,0],[40,1],[41,0],[45,0],[47,0],[55,0],[57,0]] },
        59: { fingerprint: '24f58d39', marks: [[1,0],[5,0],[6,0],[9,0],[12,0],[21,0],[22,0],[23,0],[25,1],[26,1]] },
        61: { fingerprint: '7a611bfc', marks: [[8,1],[10,0],[13,0],[14,3],[17,2],[21,0],[21,2],[25,0],[30,0],[33,0],[34,0],[35,0],[36,0],[39,0],[40,0],[43,0],[51,0],[53,2],[55,0],[68,0],[74,0],[77,0],[78,0]] },
        62: { fingerprint: '43588c01', marks: [[9,0],[13,0],[14,0],[22,0],[25,0],[29,1],[33,0],[37,0],[42,0],[48,0],[54,0],[55,0],[58,0],[64,1],[72,0],[75,1],[77,0],[78,0],[91,0],[92,0],[94,0],[95,1]] },
        63: { fingerprint: 'cb928747', marks: [[6,0],[7,0],[8,0],[11,1],[16,1],[19,0],[26,0],[34,0]] },
        64: { fingerprint: '39406c5f', marks: [[8,0],[11,0],[16,0],[17,0],[21,0],[22,0]] },
        65: { fingerprint: '084b3697', marks: [[12,0],[17,0],[29,0],[38,0],[60,0],[62,0],[65,0],[69,0],[71,1],[73,0],[73,2],[77,2],[78,0],[80,0],[91,0],[97,0],[107,0],[108,0],[122,0],[122,2],[129,0],[132,0],[134,1],[135,2],[139,0],[140,0],[143,0],[145,0],[155,0],[158,0],[164,0],[165,0],[169,0],[172,0]] },
        66: { fingerprint: '9da36f9d', marks: [[14,0],[15,0],[16,0],[22,0],[23,0],[25,0],[27,0],[28,0],[31,0],[48,0],[49,0],[59,0],[63,1]] },
        67: { fingerprint: 'a5df63a7', marks: [[3,0],[3,2]] },
        68: { fingerprint: 'f6c845a2', marks: [[3,0],[3,2]] },
        70: { fingerprint: 'f75c9101', marks: [[2,0],[4,2]] },
        71: { fingerprint: 'f3901ba6', marks: [[0,0]] },
        73: { fingerprint: '956195f2', marks: [[5,0],[6,0],[8,0],[8,3]] },
        74: { fingerprint: 'c3172fcc', marks: [[5,0],[6,0],[8,0],[8,3]] },
        75: { fingerprint: '3a163f35', marks: [[6,0],[7,1],[9,0],[9,3]] },
        76: { fingerprint: '100cc747', marks: [[6,0]] },
        77: { fingerprint: 'ae52256a', marks: [[0,0],[1,0]] },
        78: { fingerprint: '55583b03', marks: [[0,0],[2,0]] },
        79: { fingerprint: '04e87d4d', marks: [[0,0],[3,0],[4,0],[8,0]] },
        80: { fingerprint: '6b9f5924', marks: [[0,0],[4,0]] },
        81: { fingerprint: 'ed1eabb2', marks: [[1,0]] },
        82: { fingerprint: 'f2d4feb6', marks: [[0,0],[1,0],[2,0],[4,0],[7,0]] },
        83: { fingerprint: '1620854a', marks: [[0,0],[1,0],[6,0],[8,0],[12,1],[13,0],[17,0]] },
        84: { fingerprint: '0aab1f3b', marks: [[5,0],[6,0],[12,0],[13,0],[18,0],[22,0],[23,0],[24,2],[29,0],[30,0],[33,0]] },
        85: { fingerprint: 'f2065773', marks: [[3,0],[11,0],[11,2],[15,2],[19,2],[30,0],[34,0],[54,0]] },
        86: { fingerprint: '3b833618', marks: [[2,0],[4,0],[5,0],[6,0]] },
        87: { fingerprint: '8a307a36', marks: [[3,0],[3,2],[4,0]] },
        88: { fingerprint: 'df9685e7', marks: [[6,0]] },
        89: { fingerprint: 'a62c1cb3', marks: [[2,0],[2,3],[3,0],[4,0]] },
        90: { fingerprint: 'ade7a4bd', marks: [[4,1],[5,0]] },
        91: { fingerprint: '5caedefa', marks: [[3,0]] },
        92: { fingerprint: 'ac2b7df0', marks: [[5,0],[7,0]] },
        93: { fingerprint: 'b3d353b7', marks: [[2,0],[4,0]] },
        94: { fingerprint: 'e72cb741', marks: [[3,0],[4,4],[6,0]] },
        95: { fingerprint: 'ffbb1d28', marks: [[2,0]] },
        96: { fingerprint: '31d33bbe', marks: [[2,0]] },
        97: { fingerprint: 'db079f16', marks: [[5,1],[8,1]] },
        98: { fingerprint: '340790f5', marks: [[3,1],[4,0],[5,0]] },
        99: { fingerprint: '3747066c', marks: [[2,0],[3,0],[4,2]] },
        100: { fingerprint: '13f41392', marks: [[2,0],[3,0]] },
        101: { fingerprint: 'c5da3351', marks: [[2,1],[3,0],[3,2],[5,1]] },
        103: { fingerprint: 'a64732dd', marks: [[4,0],[6,0]] },
        104: { fingerprint: '8b9f7e50', marks: [[3,0]] },
        106: { fingerprint: '129bcbc0', marks: [[3,2]] },
        108: { fingerprint: '775c7378', marks: [[6,1],[7,0]] },
        109: { fingerprint: 'd9b14c56', marks: [[2,1],[3,0]] },
        110: { fingerprint: '80659a49', marks: [[2,1],[3,0],[4,0],[5,1]] },
        111: { fingerprint: '5d827986', marks: [[2,1],[3,0]] },
        112: { fingerprint: 'ec2579c0', marks: [[2,1],[3,0],[4,0]] },
        113: { fingerprint: '956d4aed', marks: [[2,1],[3,0],[4,0],[5,1],[6,0]] },
        114: { fingerprint: '609e415c', marks: [[2,1],[3,0],[4,0]] },
        115: { fingerprint: '37090726', marks: [[2,0],[4,2]] },
        117: { fingerprint: 'dbcfcbdb', marks: [[2,0],[6,0]] },
        118: { fingerprint: '1a856e46', marks: [[2,0]] },
        119: { fingerprint: 'ed5faae6', marks: [[2,0]] },
        120: { fingerprint: '01ac30da', marks: [[5,0]] },
        121: { fingerprint: 'be9e61db', marks: [[2,0]] },
        122: { fingerprint: '48921254', marks: [[2,0],[4,0]] },
        123: { fingerprint: 'e44c7269', marks: [[2,0]] },
        125: { fingerprint: 'ba0989a7', marks: [[3,0]] },
        126: { fingerprint: 'e083d7d2', marks: [[4,0]] },
        127: { fingerprint: 'c9923926', marks: [[2,0],[5,2]] },
        128: { fingerprint: '13fca402', marks: [[2,0],[4,1]] },
        130: { fingerprint: '44905d9a', marks: [[4,0]] },
        131: { fingerprint: 'b1751bb4', marks: [[2,1],[3,0]] },
        132: { fingerprint: 'a4134280', marks: [[5,1]] },
        133: { fingerprint: '71bf16ee', marks: [[5,1]] },
        134: { fingerprint: '9e3e038c', marks: [[2,1]] },
        135: { fingerprint: 'fb117be8', marks: [[4,1]] },
        136: { fingerprint: '1604f935', marks: [[2,0],[4,1]] },
        137: { fingerprint: '5f846f61', marks: [[2,0],[5,1]] },
        138: { fingerprint: 'd2031aef', marks: [[2,0],[3,0]] },
        139: { fingerprint: 'd804fc3c', marks: [[2,0],[4,1]] },
        141: { fingerprint: 'db076a45', marks: [[3,1],[4,0],[4,3]] },
        145: { fingerprint: 'f0407c18', marks: [[5,1],[6,0]] },
        146: { fingerprint: '3e3d7f32', marks: [[5,0]] },
        147: { fingerprint: 'e20a4ed3', marks: [[4,0]] },
        148: { fingerprint: '3149886c', marks: [[3,0],[4,0],[5,0]] },
        149: { fingerprint: '55d30e44', marks: [[5,0],[13,0],[14,1],[15,2],[16,0],[18,2],[19,0],[19,3],[24,0]] },
        150: { fingerprint: '77e858e0', marks: [[0,0],[3,0],[6,0],[9,0],[10,0],[13,1],[14,0],[16,0]] },
        151: { fingerprint: '57c60baa', marks: [[17,2],[23,2],[27,0],[31,0],[35,0],[39,0],[42,0],[57,0],[62,1],[66,0],[66,2],[70,2],[86,0],[87,2],[92,0],[96,0],[100,0]] },
        152: { fingerprint: '2826089c', marks: [[18,0],[23,0],[28,0],[37,0],[56,0]] },
        153: { fingerprint: '6578cb4e', marks: [[1,0],[3,0]] },
        154: { fingerprint: 'ae4676f9', marks: [[1,1],[3,0],[7,0],[9,0],[13,0],[13,2],[15,0],[17,0],[20,0],[27,1],[34,0],[42,0],[46,0],[53,0],[61,0],[62,0],[70,1],[73,1],[77,1],[80,1],[83,1],[86,0],[87,0]] },
        155: { fingerprint: '5c575639', marks: [[7,0],[10,0],[11,0]] },
        156: { fingerprint: 'fb25062d', marks: [[2,0],[5,0],[8,0],[11,0]] },
        157: { fingerprint: '2fbebfda', marks: [[2,0],[5,0],[8,0],[11,0]] },
        158: { fingerprint: 'f4b73f7f', marks: [[2,0],[5,0],[8,0],[11,0]] },
        159: { fingerprint: 'eb9cd124', marks: [[2,0],[5,0],[8,0],[11,0]] },
        160: { fingerprint: '6001d8ab', marks: [[2,0],[5,0],[8,0],[11,0]] },
        161: { fingerprint: 'e7200fe3', marks: [[2,0],[5,0],[8,0],[11,0]] },
        162: { fingerprint: 'ff079b49', marks: [[7,1],[9,1],[10,0],[10,2]] },
        163: { fingerprint: '21e88a5b', marks: [[1,0],[2,0],[3,1],[4,0]] },
        167: { fingerprint: '88a6772a', marks: [[3,1]] },
        168: { fingerprint: '6e7f4ed6', marks: [[3,1],[4,0]] },
        169: { fingerprint: '028ba069', marks: [[2,0],[3,0],[4,0]] },
        170: { fingerprint: '684488ea', marks: [[2,0],[5,0]] },
        171: { fingerprint: '8041398b', marks: [[2,0],[5,0]] },
        172: { fingerprint: '879296e2', marks: [[2,0],[5,0],[6,1]] },
        173: { fingerprint: '21b87e75', marks: [[2,0],[5,0]] },
        174: { fingerprint: '60deceeb', marks: [[2,0],[5,0],[6,0]] },
        175: { fingerprint: 'bbe700b1', marks: [[2,0],[3,0]] },
        176: { fingerprint: 'd06a143e', marks: [[2,0],[4,0],[5,0]] },
        177: { fingerprint: '5da916af', marks: [[2,0],[6,1]] },
        178: { fingerprint: 'd5904df5', marks: [[2,0],[4,0],[7,1]] },
        179: { fingerprint: '9a8a6fec', marks: [[2,0],[4,1],[7,0],[8,0]] },
        180: { fingerprint: '028ba069', marks: [[2,0],[3,0]] },
        181: { fingerprint: '493e7b88', marks: [[1,0],[2,0],[4,0],[7,0],[8,0],[10,0],[13,0],[16,0],[19,0],[22,0],[25,0],[28,0],[31,0],[34,0],[35,0],[37,0],[40,0],[43,0],[46,0],[49,0],[52,0],[53,0],[55,0],[58,0],[59,0],[61,0],[64,0],[65,0],[67,0]] },
        182: { fingerprint: 'd08c4975', marks: [[1,0],[4,0],[6,0],[8,0],[10,0],[13,1],[15,0],[16,0],[20,0],[23,0],[25,0],[29,0],[33,0],[37,0],[41,0],[44,0],[46,0],[47,0],[48,0],[50,0],[51,2],[54,0],[55,0],[58,0],[64,1]] },
        183: { fingerprint: 'ab6a598b', marks: [[1,0],[4,0],[6,0],[7,0],[11,1],[14,1],[16,0]] },
        184: { fingerprint: 'da122bbc', marks: [[0,0],[3,0],[6,0],[7,1],[10,0],[11,0],[11,2],[14,0],[15,0],[18,0],[19,0],[21,0],[24,0],[25,0],[28,2],[30,0],[31,0],[32,0],[35,0],[36,0],[37,0],[40,0],[41,0],[47,0],[48,0],[51,0],[52,0],[55,0],[59,0],[60,0],[63,0],[64,1],[67,0],[68,0],[69,0],[69,2],[70,0],[73,0],[74,0],[75,0],[78,0],[82,0],[83,0],[86,0],[87,0],[88,1],[91,0],[95,0],[100,0],[101,0],[102,0],[103,0],[105,0],[106,0],[106,3],[107,0],[108,0],[111,0],[112,0],[115,0],[116,0],[119,0],[120,0],[122,1],[124,0],[126,0],[131,0],[133,0],[135,0],[135,3],[139,0],[143,0],[148,1],[149,1],[150,0],[151,0]] },
        185: { fingerprint: '23bb6058', marks: [[6,0],[7,1],[8,1],[11,0]] },
        186: { fingerprint: 'e1db3922', marks: [[3,2],[5,0],[8,0],[11,1]] },
        187: { fingerprint: '4672a61c', marks: [[2,0],[3,0],[4,0],[5,0],[8,0],[11,0]] },
        188: { fingerprint: '6ed90b43', marks: [[0,1],[3,1],[4,0],[7,1],[10,0]] },
        189: { fingerprint: 'e8f09eb6', marks: [[1,0],[3,0],[6,0],[7,0],[9,1],[10,0]] },
        190: { fingerprint: '79254296', marks: [[1,0],[2,0],[3,0],[3,2],[5,0]] },
        191: { fingerprint: 'e5927712', marks: [[12,2],[23,0],[24,0],[30,0],[37,0],[38,0],[39,0],[40,0],[41,1],[43,0],[50,1],[52,0],[56,0],[58,1],[60,0],[63,1],[67,0],[71,0],[76,0],[76,4],[77,0],[79,0],[81,0],[83,0],[83,2],[84,1],[90,0],[95,0],[96,0],[97,1],[99,0],[106,0],[107,1],[114,0],[115,0],[118,0],[119,0],[126,0],[126,2],[130,0],[132,0],[135,0],[139,0],[146,0],[149,0],[150,0],[151,0],[152,0],[163,0],[166,0],[179,0],[180,1],[182,0],[187,0],[191,0],[192,0],[193,0],[195,0],[197,1]] },
        192: { fingerprint: '018ee7d9', marks: [[1,0],[6,0],[14,2],[17,0],[20,0],[20,3],[21,0],[23,0],[28,0],[28,4],[29,0],[31,0],[31,3],[35,0],[38,1],[39,0]] },
        193: { fingerprint: '1ba817cf', marks: [[15,0],[17,1],[18,3],[20,0],[24,0],[26,0],[33,0],[34,1],[35,0],[38,0],[39,0],[40,1],[41,0],[45,0],[47,0],[55,0],[57,0]] },
        194: { fingerprint: '24f58d39', marks: [[1,0],[5,0],[6,0],[9,0],[12,0],[21,0],[22,0],[23,0],[25,1],[26,1]] },
        195: { fingerprint: '20555b3c', marks: [[3,0],[3,2],[5,1],[6,0],[10,0],[16,0],[16,2],[18,0],[21,1],[23,0]] },
        196: { fingerprint: '30751ca7', marks: [[0,0],[4,0],[5,0],[6,0],[8,0],[10,0],[11,0],[15,0],[15,3],[18,0],[20,0],[24,0]] },
        197: { fingerprint: '13ea41af', marks: [[3,0],[3,2],[6,0],[9,1],[12,0],[13,1],[20,0],[21,0]] },
        198: { fingerprint: 'fcc4d326', marks: [[2,0],[4,0],[5,0],[6,0],[10,0],[11,0],[15,0],[19,0],[24,0],[25,0]] },
        199: { fingerprint: 'ef72aac9', marks: [[3,0],[5,0],[8,0],[9,0],[13,0],[15,0],[16,0],[20,0],[23,0],[27,1]] },
        200: { fingerprint: '0f02658c', marks: [[1,0],[3,0],[6,0]] },
        201: { fingerprint: 'cfb900dc', marks: [[0,0],[6,0],[12,2],[20,3],[22,0],[26,1],[29,0],[29,2],[38,0],[46,0],[47,1],[50,0],[50,3],[51,0],[54,0],[55,2],[58,0],[65,1],[76,0],[76,2],[77,0],[78,0],[79,0],[80,1],[82,0],[90,0],[93,0],[95,1],[96,0],[98,0],[98,2],[104,1],[105,0],[115,0],[117,0],[120,0],[123,0],[125,1],[127,0],[128,1],[130,0],[131,0],[133,0],[134,1],[137,0],[139,0],[140,1],[142,0],[150,1],[153,0],[159,0],[171,0],[174,0]] },
        202: { fingerprint: 'ac118bb0', marks: [[1,0],[6,0],[6,2],[10,0],[13,0],[15,1],[16,0],[18,1],[20,0],[21,0],[22,1]] },
        203: { fingerprint: '090e2133', marks: [[1,0],[2,1],[5,0],[7,0],[9,0],[10,0],[11,1],[11,3],[13,0],[15,1],[17,0],[18,0],[19,1]] },
        204: { fingerprint: '207d2fdb', marks: [[1,0],[1,2],[3,3],[4,0],[5,0],[6,0],[10,0],[11,0],[17,0],[17,2],[19,3],[20,0],[22,0],[23,0],[24,1],[25,0],[27,0],[28,3],[29,0],[32,1],[33,1],[35,0],[36,0],[39,0],[42,0],[43,2],[44,0],[46,0],[46,2],[47,0],[49,1],[49,3],[50,0],[51,0],[51,3],[52,0],[53,0],[53,2],[54,0],[57,0],[58,0],[61,0]] },
        205: { fingerprint: 'f89b1bd3', marks: [[6,0],[7,0],[9,0],[15,0],[17,0],[19,0],[20,0],[21,0],[22,0],[29,0],[32,1],[34,0],[35,1],[39,1],[39,3],[42,0],[43,0],[44,0],[45,0],[46,0],[48,0],[50,0],[51,1],[53,0],[54,0],[54,2],[57,0],[59,0],[60,0],[60,2],[67,0],[68,0]] },
        206: { fingerprint: 'b6b7612d', marks: [[1,0],[2,2],[13,0],[16,0],[20,0],[21,0],[30,1],[33,0],[37,0],[38,0],[39,0],[40,1],[44,0],[45,0],[47,0],[49,0]] },
        207: { fingerprint: '42832c01', marks: [[4,0],[7,0],[9,0],[9,2],[11,0],[13,0],[17,1],[18,0],[19,2],[25,0],[25,2],[30,0],[31,1],[37,0],[38,0],[42,0],[43,1],[46,0],[47,0],[48,0],[51,0],[52,1],[53,1],[58,0],[58,2],[59,0],[61,1],[62,2],[63,2],[64,0],[64,3],[68,0],[69,0],[70,1],[74,1],[78,0],[79,0],[81,0],[82,0],[84,0],[85,0],[89,0],[89,3],[92,0],[94,0],[95,0],[95,3],[97,0],[98,1],[99,0],[100,0],[105,0],[106,0],[107,0],[108,1],[111,1],[115,0],[117,0],[118,0],[119,0],[121,0],[123,0],[126,0],[127,2],[130,2],[132,0],[133,0],[133,3],[134,0],[135,1],[136,0],[138,0],[142,0],[144,0],[145,0],[147,0],[150,0],[152,0],[154,1],[156,0],[159,1],[160,0],[162,0],[163,0],[164,2],[166,0],[167,1],[168,0],[171,0],[172,0],[172,2],[174,0],[175,0],[177,1],[181,0],[181,2],[182,0],[187,0],[188,0],[191,3],[192,0],[198,0],[200,0],[203,1],[204,0],[206,0],[210,0],[210,2],[212,1],[213,1],[220,0]] },
        208: { fingerprint: '1020111d', marks: [[3,0],[5,0],[6,0]] },
        210: { fingerprint: 'a7f30cbd', marks: [[2,0]] },
        212: { fingerprint: '5a15ba81', marks: [[0,0]] },
        214: { fingerprint: 'b4960055', marks: [[0,0],[1,0]] },
        215: { fingerprint: '821e6e42', marks: [[1,0]] },
        216: { fingerprint: 'b35738b1', marks: [[1,0]] },
        219: { fingerprint: '65717d17', marks: [[3,0],[8,0]] },
        220: { fingerprint: '8fe5ba5b', marks: [[21,0],[53,0],[66,0],[71,0],[81,0],[97,0],[114,0],[118,0]] },
        221: { fingerprint: '9a8330bb', marks: [[25,0],[27,0],[30,0],[39,0],[46,0],[63,0],[65,0],[77,0],[86,0],[93,0],[107,0],[108,0],[109,0],[110,0],[111,0],[114,0],[115,0]] },
        222: { fingerprint: '00757909', marks: [[1,1],[2,0],[3,0],[4,1],[5,0],[7,1],[9,0],[11,0],[12,1]] },
        223: { fingerprint: 'df938343', marks: [[3,0],[4,0],[7,0],[12,0],[14,0],[15,1]] },
        224: { fingerprint: 'ccaa9569', marks: [[3,0],[4,0],[7,0],[12,0]] },
        225: { fingerprint: '02158929', marks: [[3,0],[4,0],[7,0],[12,0],[15,0],[16,0]] },
        226: { fingerprint: 'd831c621', marks: [[5,0],[6,0],[9,0],[11,0],[15,0],[18,0],[20,0],[21,1],[22,1],[23,0],[25,1],[29,0],[32,0],[33,0],[35,0],[36,0],[40,0],[41,0],[42,0],[43,0],[44,0],[45,0],[46,0],[47,0],[49,0],[52,0],[58,0],[60,0],[61,0],[66,0],[72,0],[73,0],[74,0],[88,0],[99,0],[102,0],[103,0],[105,0],[109,0],[112,0],[114,0],[116,1],[124,0],[125,0],[128,0],[130,0],[132,0],[133,0],[134,1],[135,1],[136,1],[137,0],[138,0],[139,0],[143,1],[144,0],[151,0],[155,0],[158,1],[159,0]] },
        227: { fingerprint: '3ce8aec8', marks: [[3,0],[7,0],[11,0],[21,1],[22,1],[23,0],[29,0],[38,1],[45,0],[47,0],[48,0],[51,1]] },
    },
    // Maguen Avot 4.24, benediction-lune/005 + omer/000-003 + petihat-eliyahou/000-004.
    'omer': {
        1: { fingerprint: '122b605d', marks: [[0,0],[5,1],[7,1],[8,1],[9,1],[10,0],[26,0],[32,0],[34,0],[36,0],[39,0],[44,0],[44,3],[45,0],[46,0],[47,2],[59,2],[60,0],[63,0],[65,0],[80,1],[84,0],[90,1],[93,0],[94,0],[97,0],[99,0]] },
        2: { fingerprint: '5a4d44c9', marks: [[3,1]] },
        3: { fingerprint: '823c353d', marks: [[2,0],[7,1]] },
        151: { fingerprint: '3c5fc394', marks: [[6,1],[7,1]] },
        160: { fingerprint: '0d04eb43', marks: [[4,0],[6,0]] },
    },
    // Maguen Avot 4.24, priere-coucher/002-007 + benediction-lune/001-004.
    'birkat-halevana': {
        3: { fingerprint: 'b0b5288c', marks: [[0,1],[1,1],[3,0],[6,1],[7,1],[8,1],[11,1],[13,0],[14,1],[16,0],[17,1],[19,2],[21,1],[22,0],[24,0],[28,0],[31,0],[35,0],[38,0],[41,0]] },
        5: { fingerprint: '5035c2c9', marks: [[4,2],[6,0],[9,0],[14,0]] },
        7: { fingerprint: '82f37891', marks: [[0,0],[3,0],[5,1],[7,1],[8,1],[9,1],[25,0],[32,0],[34,1],[44,1],[46,0],[49,0],[54,0],[54,3],[55,0],[56,0],[57,2],[69,2]] },
        8: { fingerprint: 'ebea09d5', marks: [[2,0],[7,0],[9,0],[13,0],[15,1],[19,0],[23,1],[25,0],[29,1],[31,0],[43,1],[44,0],[44,3],[47,0],[51,0],[52,0]] },
        9: { fingerprint: '24221bfe', marks: [[2,0],[4,1]] },
        10: { fingerprint: '24221bfe', marks: [[2,0],[4,1]] },
        11: { fingerprint: '24221bfe', marks: [[2,0],[4,1]] },
        12: { fingerprint: 'e36b709a', marks: [[1,2],[8,0],[14,0],[14,2],[15,0],[17,0],[22,0],[22,2],[24,0],[24,2],[25,0],[27,2],[30,0],[31,2],[33,0],[38,0],[60,1],[61,0],[62,1],[65,1],[66,0],[67,1]] },
        15: { fingerprint: '8be1cf29', marks: [[2,0],[5,0],[8,0]] },
        18: { fingerprint: 'ded65362', marks: [[1,0],[7,0],[10,0],[11,0],[21,2],[21,5]] },
    },
    // Maguen Avot 4.24, ticha-beav/127-134 + priere-coucher/000-001.
    'chema-coucher': {
        4: { fingerprint: 'd2307e46', marks: [[5,0],[6,0],[9,0],[13,0],[15,0],[17,0],[19,1],[21,0],[25,0],[27,0],[29,0],[31,0],[33,0],[35,0],[37,0],[37,2],[40,0],[40,2],[42,0],[45,0],[49,0],[50,0],[52,1],[53,0],[62,0],[63,0],[64,0],[69,0],[74,0],[77,0],[79,0],[80,0],[82,0]] },
        6: { fingerprint: '1a99529a', marks: [[75,0],[84,1],[88,0],[91,0],[93,1],[94,0],[99,0],[100,0],[101,0],[103,1],[104,0],[106,0],[107,0],[109,1],[110,0],[114,0],[115,0],[118,0],[121,0],[124,0],[128,0],[133,0],[138,0],[142,0],[144,1],[146,0],[147,0],[148,0],[155,0],[159,1]] },
        14: { fingerprint: 'f84d4197', marks: [[0,2],[2,0],[3,0],[3,2],[5,2],[6,2],[9,0],[11,0]] },
        15: { fingerprint: 'fc3575d7', marks: [[19,0],[19,2],[24,0]] },
        16: { fingerprint: '1707ac5b', marks: [[0,0],[0,3],[1,0],[2,0],[2,3],[4,0],[9,0],[12,0],[13,0]] },
        17: { fingerprint: '2541068a', marks: [[38,0],[40,0],[46,1],[52,3],[57,0],[60,0],[61,0],[64,0],[80,2],[82,1],[88,0],[90,0],[91,0],[95,0]] },
        21: { fingerprint: 'd726ae8c', marks: [[3,0],[4,0],[5,0],[5,3],[7,0]] },
        22: { fingerprint: '8ca1ead2', marks: [[4,1],[5,1]] },
        23: { fingerprint: '572d26b2', marks: [[6,0]] },
        24: { fingerprint: '5fdc4a3d', marks: [[2,1],[5,3],[7,1]] },
        25: { fingerprint: '48cff929', marks: [[4,0],[5,2]] },
        26: { fingerprint: '92375ace', marks: [[4,0],[4,2],[5,0],[7,0]] },
        27: { fingerprint: '987e7618', marks: [[4,1]] },
        29: { fingerprint: '95fc2cbd', marks: [[2,0],[6,0],[6,2],[10,0],[10,2],[15,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/127-134 + priere-coucher/000-001.
    'tichabav-minha-na-hamou': {
        0: { fingerprint: 'eacd9ccd', marks: [[6,0],[15,0],[19,1],[25,0],[28,0],[29,1],[33,1],[34,1],[39,0],[40,0]] },
        2: { fingerprint: '6a0f67c8', marks: [[0,1],[4,0],[6,0],[11,0],[14,0],[16,0],[20,1]] },
        4: { fingerprint: '92db9ccc', marks: [[3,0],[6,0],[10,0],[12,0],[13,1],[16,0],[18,0],[19,1],[20,1]] },
        5: { fingerprint: 'eb1d9b6c', marks: [[6,0],[14,0]] },
        6: { fingerprint: '48e4eb08', marks: [[3,0],[3,3],[4,0],[6,0],[16,0]] },
        8: { fingerprint: '998a79be', marks: [[4,3],[7,1],[11,0],[13,0],[14,0],[16,0],[18,2],[22,0]] },
        10: { fingerprint: 'a2ad1742', marks: [[0,0],[1,1],[2,0],[3,0],[4,0],[6,1],[7,0],[9,0],[10,2],[15,0],[20,0],[21,0]] },
        12: { fingerprint: '789833be', marks: [[5,1],[8,0],[10,0],[14,0],[21,0],[23,0],[28,0],[40,0],[47,0],[48,0],[49,0],[50,0],[52,0],[56,0],[60,0],[62,2],[67,0],[70,0],[73,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/117-126.
    'tichabav-chacharit-haftara': {
        1: { fingerprint: '412eda40', marks: [[2,0],[3,0],[7,0],[8,0],[9,1],[10,0],[18,1],[19,2],[20,0],[24,0],[24,2],[27,0],[37,0],[38,0],[40,0],[42,0],[43,0],[49,1],[55,3],[57,1],[59,0],[59,2],[62,1],[63,0],[65,0],[71,0],[71,2],[73,0],[74,0],[90,0],[97,1],[98,0],[111,1],[114,4],[117,0],[133,0],[134,0],[136,0],[145,2],[146,0],[148,0],[151,0],[155,0],[157,1],[158,3],[160,0],[163,0],[165,1],[172,0],[175,0],[176,0],[180,0],[190,0],[194,0],[195,0],[196,0],[199,0],[200,1],[201,0],[206,2],[207,0],[209,0],[213,0],[214,0],[218,0],[219,0],[222,1],[226,1],[232,0],[235,0],[239,0],[240,1],[248,0],[249,0],[251,0],[260,0],[262,0],[263,0],[267,1],[268,1],[271,0],[272,1],[277,0],[278,0],[279,1],[285,0],[286,0],[288,0],[290,0],[292,0],[293,1],[298,0],[304,0],[306,0],[313,1],[316,0],[324,0],[325,1],[326,0],[327,0],[328,1],[330,2],[332,0],[334,0],[335,1],[337,1],[342,0],[343,0],[346,1],[352,0],[359,1],[362,0],[371,0],[372,0],[373,4],[374,0],[375,4],[376,1],[377,0],[380,0],[381,1],[382,0],[385,0],[388,0],[389,1],[393,0],[399,0],[404,1],[405,2],[407,0],[409,0],[410,0],[411,0],[412,2],[413,0],[415,0],[416,0],[418,0],[424,0],[426,0],[426,3],[427,0],[431,1],[434,0],[435,0],[436,0],[439,0],[441,0],[443,1],[446,0],[447,0],[450,0],[454,0],[454,2],[455,0],[458,1],[462,0],[465,0],[469,0],[473,0],[477,1],[480,0],[482,0],[483,0]] },
        2: { fingerprint: '680e6309', marks: [[1,0],[2,0],[3,0],[4,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/117-126.
    'tichabav-chacharit-lecture-torah': {
        7: { fingerprint: '3875b020', marks: [[3,1],[5,0],[7,0],[10,0],[14,0],[15,0],[17,0],[23,0],[33,1],[37,0],[45,0],[46,0],[49,0],[50,0],[54,0],[55,0],[69,0],[70,2],[71,0],[72,2],[73,0],[74,0],[78,0],[82,2],[83,0],[84,0],[84,2],[85,1],[86,1],[88,0],[89,1],[91,1],[93,0],[95,0],[97,0],[99,0],[100,0],[104,0],[107,2],[108,0],[110,0],[113,0],[119,0],[121,0],[125,0],[126,0],[134,1],[136,0],[137,0],[150,0],[166,0],[167,0],[168,1],[168,4],[169,1],[170,1],[172,2],[173,0],[174,1],[175,0],[176,0],[180,0],[182,0],[183,0],[188,0],[199,0],[199,2],[200,0],[205,1],[206,1],[210,0],[216,0],[219,0],[220,0],[223,0],[225,0],[227,1],[231,0],[237,0],[241,0],[243,0],[248,0],[253,0],[256,0],[260,0],[260,2],[265,1],[273,0],[276,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/117-126.
    'tichabav-chacharit-bimkom': {
        0: { fingerprint: '5d1161a8', marks: [[7,1],[15,0],[21,0],[23,2],[25,0],[25,3],[27,1],[33,0]] },
        1: { fingerprint: '450ae0f8', marks: [[1,2],[8,0],[19,0],[21,0],[25,2],[26,0],[27,0],[30,0],[30,2],[30,5],[40,1],[43,0],[45,1],[48,0],[51,0],[55,1],[60,0],[62,1],[64,1],[67,0],[68,0],[69,0],[70,0],[82,0],[83,0],[85,0],[86,1],[89,0],[91,0],[93,0],[95,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/117-126.
    'tichabav-chacharit-koumi-vesifdi': {
        0: { fingerprint: 'dfe74eef', marks: [[1,0],[5,0],[6,0],[7,0],[10,1],[11,0],[13,0],[17,0],[20,0],[21,0],[28,0],[29,0],[32,0],[34,0],[35,0],[36,0],[39,0],[47,0],[48,0],[50,0],[54,0],[57,0],[66,0],[67,0],[69,0],[71,0],[72,0],[75,0],[77,0],[78,0],[80,0],[81,0],[82,0],[82,2],[84,0],[86,0],[89,0],[90,0],[100,0],[101,0],[103,0],[104,0],[106,0],[107,0],[113,0],[116,0],[117,0],[117,2],[118,0],[121,1],[122,1]] },
    },
    // Maguen Avot 4.24, ticha-beav/107-116.
    'tichabav-chacharit-sifdi': {
        0: { fingerprint: 'c239e5e5', marks: [[0,1],[1,0],[3,0],[4,0],[6,0],[10,1],[11,0],[14,0],[15,0],[23,1],[25,0],[28,0],[30,1],[31,0],[33,0],[35,0],[38,0],[39,0],[43,0],[43,2],[46,1],[48,0],[51,0],[53,1],[60,1],[62,0],[65,0],[68,0],[68,2],[70,0],[72,1],[74,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/107-116.
    'tichabav-chacharit-al-hekhali': {
        0: { fingerprint: 'ad193d84', marks: [[5,1],[9,0],[16,0],[17,0],[18,0],[19,0],[32,0],[35,0],[36,0],[41,0],[42,0],[50,1],[57,1],[61,0],[66,1],[69,1],[70,0],[73,0],[75,0],[75,3],[79,0],[79,2],[84,1]] },
    },
    // Maguen Avot 4.24, ticha-beav/107-116.
    'tichabav-chacharit-alelai': {
        0: { fingerprint: '645e7734', marks: [[0,1],[2,1],[6,1],[8,1],[10,0],[11,2],[14,0],[16,0],[17,0],[22,0],[23,0],[24,2],[25,0],[32,0],[33,0],[34,0],[36,0],[42,0],[45,0]] },
        2: { fingerprint: '392dc041', marks: [[3,0],[5,1],[12,1],[22,0]] },
        4: { fingerprint: '0df68658', marks: [[2,0],[2,2],[3,1],[4,0],[9,0],[10,0],[19,0],[24,1]] },
        6: { fingerprint: '296193e7', marks: [[1,0],[8,0],[12,0],[13,0],[16,1],[21,1],[25,0],[27,0],[27,3]] },
        8: { fingerprint: '8bf720f8', marks: [[3,1],[5,0],[7,0],[8,0],[9,0],[11,0],[17,0],[19,0],[22,0],[24,0],[27,0]] },
        9: { fingerprint: 'a7b38627', marks: [[2,1],[3,0],[7,0],[11,0],[15,0],[19,0],[23,0],[24,1],[25,0],[26,0],[29,0],[30,0],[35,0],[37,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/107-116.
    'tichabav-chacharit-amera-tsion': {
        0: { fingerprint: 'ff0b1b83', marks: [[2,0],[4,0],[6,0],[8,0],[9,1],[10,0],[11,0],[12,0],[18,0],[21,0],[22,0],[28,0],[29,0],[41,0],[42,0],[44,0],[46,0],[48,0],[54,0],[58,0],[61,3],[62,0],[66,2],[69,2],[73,0],[77,0],[79,0],[81,0],[81,2],[84,0],[87,0],[89,0],[97,0],[99,0],[101,3],[102,0],[103,1],[107,0],[108,0],[111,0],[124,0],[127,0],[129,0],[130,1],[133,0],[136,0],[141,0],[146,0],[147,2],[151,0],[154,1],[166,1],[171,0],[173,1],[177,0],[179,0],[180,0],[181,0],[183,0],[184,0],[185,2],[186,0],[188,0],[189,0],[191,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/097-106.
    'tichabav-chacharit-ele-ezkera': {
        0: { fingerprint: 'bb9e5d10', marks: [[1,2],[2,0],[4,2],[6,0],[7,0],[8,0],[9,0],[19,0],[20,0],[23,0],[25,0],[26,0],[27,0],[28,0],[30,0],[32,0],[33,0],[34,0],[36,1],[37,0],[38,0],[43,0],[46,0],[47,0],[48,0],[53,0],[54,0],[56,1],[57,0],[62,0],[63,0],[63,2],[66,0],[71,0],[78,1],[80,0],[82,1],[93,0],[94,0],[95,2],[96,0],[97,1],[98,0],[99,0],[100,0],[101,1],[108,2],[110,0],[116,0],[117,1],[120,0],[121,0],[123,0],[130,1],[131,0],[135,0],[136,0],[140,0],[141,0],[150,1],[152,0],[160,1],[168,0],[171,0],[172,0],[175,0],[177,0],[178,1],[187,0],[193,0],[197,0],[198,0],[199,0],[200,0],[202,1],[207,0],[215,0],[219,0],[226,0],[227,0],[228,0],[230,0],[234,0],[242,0],[244,0],[248,0],[252,1],[253,0],[261,0],[266,0],[267,0],[268,1],[274,0],[278,0],[280,0],[284,0],[297,0],[300,0],[302,0],[303,1],[307,0],[310,0],[311,0],[313,2],[316,0],[320,0],[321,1],[322,1],[336,0],[337,0],[341,0],[343,1],[344,1],[345,0],[345,2],[348,0],[349,2],[354,0],[357,0],[357,3],[358,0],[360,0],[361,0],[367,0],[367,2],[369,0],[370,0],[374,0],[378,0],[382,0],[383,1],[384,1],[385,1],[391,0],[395,0],[398,2],[405,0],[407,0],[409,1],[414,4],[415,0],[418,2],[420,0],[425,0],[426,0],[436,0],[439,0],[442,1],[444,0],[444,2],[447,0],[450,0],[453,1],[456,0],[460,0],[467,0],[471,0],[472,2],[473,1],[474,2],[475,0],[477,0],[480,0],[504,0],[507,0],[512,0],[514,0],[520,0],[520,3],[529,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/097-106.
    'tichabav-chacharit-chomrone': {
        0: { fingerprint: '7d5df27a', marks: [[3,0],[5,0],[7,0],[9,0],[10,1],[11,2],[16,0],[21,1],[22,0],[22,2],[25,0],[25,2],[26,1],[26,3],[31,0],[31,2],[32,0],[35,0],[37,1],[38,1],[42,0],[46,1],[49,0],[51,1],[53,1],[56,1],[59,0],[61,0],[61,2],[64,0],[65,0],[68,0],[70,0]] },
        2: { fingerprint: '82270859', marks: [[0,0],[5,1],[6,0],[7,0],[12,0],[17,0],[20,0],[24,0],[29,1],[31,0],[33,0],[34,0],[36,0],[38,0],[41,0],[45,0],[47,0],[47,2],[49,0]] },
        4: { fingerprint: '0ae0c3c1', marks: [[6,1],[7,2],[8,0],[10,0],[13,0],[14,0],[16,0],[20,0],[25,0],[30,0],[36,0],[40,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/087-096.
    'tichabav-chacharit-tsiyon-halo': {
        0: { fingerprint: '9c842b39', marks: [[5,0],[7,0],[12,0],[12,4],[16,2],[17,1],[18,0],[21,0],[25,1],[26,0],[27,0],[27,4],[29,0],[33,0],[35,0],[35,4],[37,0],[37,4],[40,3],[41,0],[43,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/087-096.
    'tichabav-chacharit-yehouda-veisrael': {
        0: { fingerprint: '2b42b78a', marks: [[0,0],[1,0],[2,0],[5,0],[7,0],[10,0],[12,0],[16,0],[17,0],[22,0],[25,0],[27,0],[30,0],[32,0],[33,0],[33,2],[35,0],[38,0],[40,0],[42,0],[44,0],[49,0],[50,0],[51,0],[53,0],[58,0],[60,0],[60,3],[65,0],[67,0],[68,0],[70,0],[72,0],[75,0],[76,0],[76,3],[79,0],[80,0],[81,1],[83,0],[92,0],[94,0],[95,0],[101,0],[102,2],[105,0],[107,0],[109,0],[111,0],[113,0],[115,0],[117,0],[119,0],[122,0],[124,0],[126,0],[128,0],[130,0],[132,0],[139,0],[143,0],[144,0],[148,0],[151,2],[152,0],[154,0],[155,2],[156,0],[156,3],[162,0],[166,0],[168,0],[169,1],[171,0],[172,1],[174,0],[176,0],[177,0],[182,0],[183,0],[186,0],[189,0],[191,0],[192,0],[194,0],[196,0],[196,2],[197,1],[199,0],[200,1],[202,0],[204,0],[205,0],[207,0],[214,0],[216,1],[218,0],[220,0],[221,0],[225,0],[227,0],[229,0],[231,0],[235,0],[237,0],[239,0],[243,0],[245,0],[255,0],[258,0],[260,0],[262,0],[264,0],[266,0],[268,0],[276,0],[278,0],[280,0],[282,0],[284,0],[286,0],[288,0],[290,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/087-096.
    'tichabav-chacharit-bat-ami': {
        0: { fingerprint: 'd211fe52', marks: [[2,0],[6,0],[14,0]] },
        1: { fingerprint: '0a37be66', marks: [[0,2],[3,0],[5,0],[11,0],[14,0],[16,2]] },
        2: { fingerprint: '7a48eb3e', marks: [[0,0]] },
        3: { fingerprint: '84d9e36b', marks: [[6,0],[7,0],[9,3],[10,2],[11,0],[16,1],[18,0],[21,0],[22,0],[24,1]] },
        5: { fingerprint: '24b73ef9', marks: [[0,0],[2,0],[5,0],[9,0],[14,0],[16,1],[19,0]] },
        7: { fingerprint: '9a4882d4', marks: [[0,0],[0,2],[6,0],[8,0],[11,0],[12,2],[13,0],[16,0],[17,0]] },
        9: { fingerprint: 'e47d805b', marks: [[3,1],[5,3],[8,3],[9,0],[16,0],[17,0],[18,0]] },
        10: { fingerprint: '8253df50', marks: [[0,0],[1,0],[2,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/077-086.
    'tichabav-chacharit-ekh-yedidout': {
        0: { fingerprint: '5efb09ea', marks: [[1,0],[7,0],[10,0],[11,0],[12,0],[13,0],[17,0],[19,0],[21,0]] },
        1: { fingerprint: 'ff358cae', marks: [[9,0],[11,0],[14,0],[16,1],[19,0],[21,0],[21,2],[26,0],[41,0],[43,0],[45,0],[46,0],[55,2],[57,2],[71,0],[74,0],[75,0],[80,0],[83,1],[87,0],[88,0],[89,0],[90,0],[95,0],[96,0],[100,0],[127,0],[141,0],[156,0],[158,0],[173,0],[174,0],[178,0],[179,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/077-086.
    'tichabav-chacharit-eli-adati': {
        0: { fingerprint: '17985e4a', marks: [[2,0],[6,0],[8,0]] },
        1: { fingerprint: '6e40a296', marks: [[0,0]] },
        2: { fingerprint: '2af6cf93', marks: [[0,0],[6,0],[7,0],[10,0],[12,0]] },
        4: { fingerprint: '61a23899', marks: [[0,0],[2,0],[3,0],[4,0],[5,0],[6,0],[9,0],[12,0],[13,0],[15,0],[16,0],[19,0],[22,0]] },
        6: { fingerprint: '8e18f132', marks: [[4,0],[5,0],[7,0],[10,1],[13,1],[14,0],[16,3],[17,0],[19,0]] },
        8: { fingerprint: '6009abad', marks: [[1,1],[2,2],[7,1],[9,0],[12,0],[14,0],[15,2],[16,0]] },
        10: { fingerprint: '6fbf2292', marks: [[0,0],[2,0],[5,0],[7,0],[9,0],[18,0],[20,0],[21,0],[23,0],[25,0],[26,0]] },
        12: { fingerprint: '3cebfdb3', marks: [[0,0],[1,0],[5,0],[8,0],[11,0],[13,0],[14,1],[15,0],[16,0]] },
        14: { fingerprint: '6359dfb7', marks: [[1,0],[3,0],[4,0],[6,1],[14,0],[17,0],[18,0],[19,0],[24,0],[26,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/077-086.
    'tichabav-chacharit-ech-toukad-bekirbi': {
        0: { fingerprint: 'ee1e95f3', marks: [[2,0],[3,0],[5,0],[6,0],[8,0],[13,0],[21,0],[24,2],[25,0],[26,0],[28,0],[32,0],[34,0],[41,0],[46,0],[48,0],[55,0],[59,0],[62,0],[65,0],[68,0],[71,0],[72,0],[75,0],[83,0],[86,0],[88,0],[90,0],[91,0],[93,0],[94,0],[96,0],[97,0],[101,0],[103,0],[105,0],[106,0],[108,0],[109,0],[112,0],[114,0],[115,0],[118,0],[119,1],[121,0],[125,0],[126,1],[127,0],[130,2],[134,0],[137,1],[138,0],[140,0],[144,0],[146,0],[149,0],[150,0],[152,0],[154,0],[156,1],[158,0],[160,0],[161,0],[162,0],[163,0],[164,0],[166,2],[169,0],[170,0],[176,0],[179,0],[181,0],[187,0],[191,0],[193,0],[197,0],[199,0],[201,0],[205,0],[208,1],[209,0],[211,0],[214,0],[215,0],[217,1],[218,0],[222,0],[224,0],[226,0],[227,1],[228,0],[229,1],[230,0],[234,0],[236,0],[240,0],[240,2],[242,0],[245,1],[246,1],[248,0],[250,0],[254,0],[259,0],[260,0],[262,0],[267,0],[270,1],[271,0],[273,0],[276,0],[279,0],[283,0],[285,0],[287,0],[291,0],[295,1],[298,0],[300,0],[301,0],[307,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/077-086.
    'tichabav-chacharit-alekhem-eda-neemana': {
        0: { fingerprint: '4f4d3623', marks: [[13,0],[15,3],[16,0],[21,0],[22,0],[31,0]] },
        2: { fingerprint: '9907e313', marks: [[1,0],[5,0],[9,0],[19,0],[21,0]] },
        4: { fingerprint: '7deff7c6', marks: [[4,0],[8,0],[9,0],[11,1],[13,0],[14,0],[15,1],[18,0],[20,0],[21,0]] },
        6: { fingerprint: 'c44e0e89', marks: [[5,0],[11,0],[18,0],[22,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/067-076.
    'tichabav-chacharit-ekh-navi-choudad': {
        0: { fingerprint: '57c42031', marks: [[3,0],[5,0],[13,0]] },
        1: { fingerprint: '468d17c8', marks: [[3,0],[5,0]] },
        2: { fingerprint: 'f96af599', marks: [[3,0],[7,0],[10,0]] },
        4: { fingerprint: '7c963323', marks: [[0,2],[2,0],[14,0]] },
        6: { fingerprint: 'd4897025', marks: [[6,0]] },
        8: { fingerprint: '8fa8f989', marks: [[0,0],[2,0],[8,0],[9,0],[11,0],[14,0]] },
        10: { fingerprint: '3bf97659', marks: [[6,0],[7,2],[9,0],[10,0],[11,0],[12,0],[13,0],[14,0]] },
        12: { fingerprint: 'c15ea501', marks: [[3,0],[4,0],[5,1],[7,1],[14,0]] },
        14: { fingerprint: 'c32e7028', marks: [[2,0],[5,2],[7,0],[11,0]] },
        16: { fingerprint: '1fb11ae6', marks: [[3,0],[10,0],[16,0],[19,0],[21,0]] },
        17: { fingerprint: '41633028', marks: [[1,1],[2,0],[3,0],[6,0],[7,0],[12,0],[14,0],[22,0],[23,0],[24,0],[28,0],[29,0],[31,0],[32,0],[38,0],[39,0],[40,0],[43,0],[45,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/067-076.
    'tichabav-chacharit-guerouchim': {
        0: { fingerprint: '07d2d8b2', marks: [[0,0]] },
        1: { fingerprint: 'e7be1348', marks: [[3,1]] },
        2: { fingerprint: '9836e054', marks: [[2,0],[4,0],[5,0],[8,0],[9,0],[10,2],[12,1],[20,0],[22,0]] },
        4: { fingerprint: '686f99aa', marks: [[2,0],[4,0],[14,1],[17,0],[19,0],[21,0],[22,0],[23,0]] },
        6: { fingerprint: '2c013ed3', marks: [[1,2],[3,1],[4,0],[4,3],[5,0],[6,0],[7,3],[8,0],[15,0],[16,1],[19,0],[21,2],[22,0],[24,0]] },
        8: { fingerprint: 'ea5bc4f6', marks: [[0,0],[5,0],[13,2],[14,0],[24,0]] },
        10: { fingerprint: 'd8e9a6e9', marks: [[2,0],[6,0],[11,0],[16,0],[20,0],[21,0],[22,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/067-076.
    'tichabav-chacharit-se-i-kina': {
        0: { fingerprint: '9d06db31', marks: [[0,0],[5,0],[6,0],[13,0],[14,0],[16,0],[19,1]] },
        1: { fingerprint: '385a5821', marks: [[3,2],[4,0],[6,0]] },
        2: { fingerprint: '9046d4a6', marks: [[2,0],[7,0],[9,0],[11,0],[13,0],[14,1],[15,0],[19,0],[22,0],[25,0],[27,0]] },
        4: { fingerprint: 'aaa6cdd0', marks: [[0,0],[7,0],[13,0],[15,0],[16,0],[27,0]] },
        6: { fingerprint: '5f359565', marks: [[2,0],[4,0],[7,0],[9,3],[10,1],[14,0],[16,0],[19,0],[21,0],[23,0]] },
        8: { fingerprint: 'cc8e3c48', marks: [[0,0],[2,0],[9,0],[12,0],[16,0],[16,3],[19,0],[21,0],[22,0],[24,0]] },
        10: { fingerprint: '201c2ef5', marks: [[4,0],[10,0],[24,0],[25,0],[28,0]] },
        12: { fingerprint: '9ba8e6ea', marks: [[1,0],[3,0],[4,0],[6,0],[8,0],[10,0],[11,0],[16,0],[18,0],[19,0],[20,0],[21,0],[22,0],[23,0],[24,0],[25,1]] },
        14: { fingerprint: '81a841d1', marks: [[0,0],[1,0],[4,0],[6,0],[7,0],[9,0],[11,1],[14,0],[14,2],[19,0],[21,0],[25,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/067-076.
    'tichabav-chacharit-ekha-tson': {
        0: { fingerprint: '01ea753a', marks: [[4,0],[5,0],[8,0],[8,5],[10,1],[13,3],[16,1],[19,1]] },
        2: { fingerprint: '9a610cae', marks: [[4,0],[6,1],[7,0],[9,0],[10,1],[15,0],[16,0],[22,0],[25,2],[26,0]] },
        4: { fingerprint: '1134baad', marks: [[5,2],[6,0],[9,2],[10,0],[14,0],[17,0],[25,0],[29,0]] },
        6: { fingerprint: 'a3596f0d', marks: [[3,0],[4,0],[7,0],[9,3],[10,3],[11,0],[15,0],[19,0],[25,0]] },
        8: { fingerprint: '717876bb', marks: [[6,0],[12,1],[16,0],[18,0],[23,1],[28,0]] },
        10: { fingerprint: 'd51a6124', marks: [[6,0],[11,0],[14,0],[16,1],[17,0],[18,0],[28,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/067-076.
    'tichabav-chacharit-ad-matai': {
        0: { fingerprint: '6d4ab706', marks: [[2,0],[5,0],[6,0],[7,0],[11,0],[13,1],[15,0],[16,0],[17,0]] },
        1: { fingerprint: '5002dc86', marks: [[3,0]] },
        2: { fingerprint: 'b8ee4ed6', marks: [[2,0],[4,0],[6,0],[6,2],[8,1],[9,0],[10,1],[14,0],[22,0]] },
        4: { fingerprint: '43c1762b', marks: [[2,0],[9,1],[15,0],[16,0],[17,2],[18,0],[19,0],[21,0],[22,0],[27,0],[28,0],[33,2],[34,2]] },
        6: { fingerprint: '9e952524', marks: [[2,0],[5,0],[8,0],[17,0],[27,0],[29,0],[34,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/057-066.
    'tichabav-chacharit-mizmor-leassaf': {
        0: { fingerprint: '62d487a7', marks: [[1,0],[5,0],[6,1],[12,0],[13,0],[14,1],[19,0],[21,0],[23,0],[25,1],[28,0],[29,0],[30,0],[34,1],[37,1],[44,0],[47,0],[53,0],[54,0],[57,0],[64,0],[73,0],[73,2],[77,0],[82,0],[83,0],[84,0],[85,0],[86,0],[89,0],[90,0],[92,2],[98,0],[104,0],[107,0],[108,0],[110,0],[112,0],[113,1],[123,0],[126,0],[127,0],[128,0],[130,0],[131,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/057-066.
    'tichabav-chacharit-ba-hodech-ha-hamichi-2': {
        1: { fingerprint: '61a54163', marks: [[3,0],[5,0],[6,0],[10,0],[11,0],[15,0],[17,0],[20,0],[24,0],[26,0],[29,1],[34,0],[35,0],[39,0]] },
        2: { fingerprint: 'd4be160d', marks: [[4,0],[7,0],[14,0],[17,0],[31,0],[33,1],[35,0],[38,3],[41,0],[42,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/057-066.
    'tichabav-chacharit-damemou': {
        0: { fingerprint: 'f06064d2', marks: [[0,1],[1,0],[2,1],[3,0],[4,0],[8,0],[11,0],[16,0],[16,2],[18,0],[19,1],[23,0],[24,0],[27,0],[28,0],[34,0],[37,2],[38,0],[39,0],[42,1],[48,0],[49,0],[50,0],[55,0],[55,2],[56,0],[59,0],[61,0],[62,1],[63,0],[64,0],[65,0],[66,1],[71,0],[72,0],[74,0],[78,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/057-066.
    'tichabav-chacharit-bat-tsion': {
        0: { fingerprint: 'd3cac5ec', marks: [[3,0],[10,0]] },
        1: { fingerprint: '069ce71b', marks: [[6,0],[12,0]] },
        2: { fingerprint: '76d057cc', marks: [[0,0],[2,0],[6,0],[13,0],[18,0],[19,0]] },
        4: { fingerprint: '12d37db1', marks: [[12,0],[14,0]] },
        6: { fingerprint: 'de6bdc01', marks: [[0,0],[1,0],[3,0],[5,0],[10,0],[15,1],[18,0]] },
        8: { fingerprint: 'be1013b6', marks: [[0,0],[5,0],[6,0],[7,0],[8,0],[12,0],[16,0],[17,0]] },
        10: { fingerprint: '3d571082', marks: [[6,1],[11,0],[23,0]] },
        12: { fingerprint: '2084007a', marks: [[2,0],[5,1],[7,0],[8,0],[9,0],[11,0],[13,0],[15,0],[17,2],[22,0],[24,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/057-066.
    'tichabav-chacharit-chekhina': {
        0: { fingerprint: 'ac2bbe12', marks: [[0,0],[2,0],[11,0],[12,0],[16,0],[19,0],[21,0],[25,2],[26,2],[30,0],[31,1],[33,0],[35,0],[37,0],[38,0],[41,0],[42,0],[45,2],[47,0],[50,1],[52,1],[54,0],[55,0],[56,0],[58,0],[61,1],[65,0],[68,1],[72,0],[76,0],[77,0],[79,0],[83,0],[84,0],[86,0],[87,0],[92,0],[93,2],[96,1],[97,0],[104,2]] },
        1: { fingerprint: '112095c7', marks: [[5,0],[10,0],[12,0],[13,0],[20,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/057-066.
    'tichabav-chacharit-dok-ve-houg': {
        0: { fingerprint: '9a2fbb72', marks: [[1,0],[6,0],[7,0],[10,0],[16,0]] },
        1: { fingerprint: '8308abfb', marks: [[0,0],[0,2],[2,0],[7,0],[8,0],[10,0],[11,0],[15,0]] },
        2: { fingerprint: '27e4101b', marks: [[0,0],[2,0],[10,0],[11,1],[12,0]] },
        3: { fingerprint: '7c36931f', marks: [[2,1],[13,0],[15,1]] },
    },
    // Maguen Avot 4.24, ticha-beav/057-066.
    'tichabav-chacharit-ba-hodech-ha-hamichi': {
        0: { fingerprint: '5391b72a', marks: [[5,0],[6,0],[9,0],[12,0],[16,0],[17,0],[21,2],[22,2],[24,0],[29,0],[30,0],[34,0],[35,0],[38,1],[40,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/057-066.
    'tichabav-chacharit-yaradti-letah-tiyot': {
        0: { fingerprint: '37b9788f', marks: [[1,0],[2,0],[5,0],[7,0],[11,0],[12,0],[12,2],[15,0],[17,0],[18,0],[21,0],[22,0],[25,1],[33,0],[37,0],[38,0],[39,0],[42,0],[47,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/047-056.
    'tichabav-chacharit-vaarets-chafal': {
        0: { fingerprint: 'ec50b54b', marks: [[3,0],[4,0],[8,0],[12,0],[16,0],[16,3],[17,0],[18,0],[22,0],[24,0],[25,0]] },
        1: { fingerprint: '59919e8a', marks: [[10,0],[12,0],[20,0]] },
        2: { fingerprint: '6566afa0', marks: [[3,0],[5,0],[6,0],[9,0],[11,0],[15,0],[15,2],[22,0]] },
        3: { fingerprint: '84bb0e9b', marks: [[0,0],[4,0],[5,0],[6,0],[10,0],[13,1],[14,0],[17,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/047-056.
    'tichabav-chacharit-psouke-dezimra': {
        11: { fingerprint: 'b52c91ad', marks: [[3,0],[13,1],[16,0],[31,0],[35,0],[38,0],[47,1],[50,2],[54,0],[62,3],[63,0],[64,0],[67,0],[70,0],[72,0],[73,0],[74,0],[74,3],[76,0],[79,0],[80,0],[83,0],[85,0],[86,0],[87,1],[96,0],[98,1],[99,0],[100,0],[101,0],[101,2],[101,4],[102,0],[102,3],[103,1],[103,3],[104,0],[106,0],[111,0],[113,0],[121,0],[130,0],[133,0],[135,0],[145,0],[146,0],[148,0],[153,0],[158,0],[166,1],[168,0],[170,0],[171,0],[173,2],[179,0],[184,0],[187,0],[191,0],[191,2],[197,1],[215,0],[218,0],[218,2],[221,0],[223,0],[229,0],[232,0],[237,1],[246,0],[248,1],[250,0],[251,0],[252,0],[253,0],[261,0],[268,0],[275,1],[283,0],[283,2],[286,2],[289,0],[290,0],[299,0],[301,0],[307,0],[312,1],[314,0],[319,0],[324,0],[326,0],[326,2],[327,0],[330,0],[335,1],[337,2],[338,0],[343,0],[344,0],[351,0],[351,3],[354,0],[355,0],[362,0],[369,0],[377,0],[379,0],[380,0],[388,0],[392,0],[394,0],[394,3],[395,0],[398,0],[404,0],[413,0],[421,0],[424,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/047-056.
    'tichabav-chacharit-kaddich-dehou-atid': {
        0: { fingerprint: 'e0ad8dde', marks: [[1,0],[2,0]] },
        1: { fingerprint: '6c52519c', marks: [[0,0],[2,0],[4,1],[6,1],[6,3],[8,1],[10,1],[10,3],[13,1],[17,1],[22,0]] },
        2: { fingerprint: 'f41243d8', marks: [[0,0],[1,1],[2,1],[3,0],[5,1],[9,0]] },
        3: { fingerprint: '3279329f', marks: [[0,0],[1,0],[3,0],[4,0],[5,1],[8,0],[9,0],[10,0],[11,0],[12,0],[13,0],[14,0],[15,0],[16,0],[17,0]] },
        4: { fingerprint: '621114ff', marks: [[0,0],[5,2],[6,0],[8,0],[9,0]] },
        5: { fingerprint: 'cc4905d3', marks: [[0,2],[2,0],[8,2],[12,1],[13,0]] },
        6: { fingerprint: '768d5e69', marks: [[0,0],[1,0],[4,0],[6,0],[8,0],[9,0],[10,1],[11,1],[12,1],[13,0],[15,0],[17,1],[19,1],[20,0]] },
        7: { fingerprint: '1d801620', marks: [[2,1],[4,0],[8,0],[11,1],[12,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/047-056.
    'tichabav-arvit-2-al-hekhali': {
        0: { fingerprint: '4060f5cc', marks: [[5,1],[9,0],[15,0],[16,0],[18,0],[28,1],[31,0],[34,0],[35,0],[40,0],[41,0],[49,1],[50,1],[56,1],[60,0],[69,0],[69,3],[72,0],[74,0],[74,3],[78,0],[83,1]] },
    },
    // Maguen Avot 4.24, ticha-beav/047-056.
    'tichabav-arvit-a-henou': {
        0: { fingerprint: '306ba255', marks: [[3,0],[13,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/047-056.
    'tichabav-arvit-oura-na': {
        0: { fingerprint: '04a7721e', marks: [[2,0],[4,0],[5,0],[7,0],[8,0],[16,0],[17,0],[21,0],[22,0],[29,0],[31,1],[32,0],[35,0],[36,0],[38,0],[41,0],[45,0],[47,0],[48,0],[50,0],[51,0],[54,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/037-046.
    'tichabav-arvit-alekhem-eda-kedocha': {
        0: { fingerprint: 'cc35ef5e', marks: [[2,0],[5,0],[13,0],[15,2],[17,1],[23,1],[26,1],[27,0],[29,0],[36,0],[44,0],[48,0],[51,0],[59,0],[61,0],[69,0],[77,0],[81,1],[84,0],[87,0],[90,0],[94,0],[101,0],[109,0],[116,0],[118,0],[120,1],[127,0],[132,0],[134,0],[142,0],[149,0],[151,0],[159,0],[164,0],[174,0],[176,2],[177,0],[178,0],[180,0]] },
        1: { fingerprint: '8f2105d6', marks: [[1,0],[3,2],[4,0],[11,0],[14,2],[15,0]] },
        2: { fingerprint: 'fa699dd1', marks: [[7,0]] },
        3: { fingerprint: '573b74c3', marks: [[3,0],[7,0],[11,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/037-046.
    'tichabav-arvit-zekhor-ado-nai': {
        0: { fingerprint: 'ea26ebbf', marks: [[0,0],[1,0],[3,0]] },
        1: { fingerprint: 'bf7a3172', marks: [[0,0],[3,0]] },
        2: { fingerprint: '0ca0512a', marks: [[0,0],[1,0],[9,0],[19,0],[21,0]] },
        4: { fingerprint: '493c274c', marks: [[0,0],[1,0],[7,0],[9,0],[16,1],[17,1],[20,1]] },
        6: { fingerprint: '5ed83bf7', marks: [[0,0],[1,0],[2,0],[3,1],[9,0],[12,1],[13,0],[15,0],[18,0]] },
        8: { fingerprint: 'b7c66177', marks: [[0,0],[1,0],[2,0],[3,1],[9,0],[14,0],[17,0],[19,0]] },
        10: { fingerprint: '37c31d5a', marks: [[0,0],[1,0],[3,1],[10,1],[12,0],[13,0],[14,1],[16,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/037-046.
    'tichabav-arvit-belel-ze-yivkayoun': {
        0: { fingerprint: 'f935a537', marks: [[0,0],[3,0],[8,0],[8,3],[10,0],[12,1]] },
        1: { fingerprint: '1a453fd2', marks: [[1,1],[4,0]] },
        2: { fingerprint: 'c2d13eb9', marks: [[0,0],[5,0],[10,0],[12,0],[14,0],[16,0],[17,0],[19,0],[25,0],[28,0],[29,2],[31,0],[32,0],[34,0],[40,0]] },
        4: { fingerprint: '5e44af8c', marks: [[0,0],[2,0],[8,0],[10,0],[12,0],[13,0],[17,0],[19,0],[19,2],[21,0],[23,0]] },
        6: { fingerprint: '4924f130', marks: [[0,0],[3,0],[6,0],[8,0],[14,0],[15,0],[17,0],[18,0],[23,0],[25,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/017-026.
    'tichabav-arvit-meguilat-eikha': {
        0: { fingerprint: '3f7d95c2', marks: [[11,1],[17,0],[22,0],[31,0],[44,1],[47,1],[48,1],[51,1],[55,0],[59,0],[61,0],[66,0],[74,0],[77,0],[87,0],[92,0],[97,0],[98,0],[100,1],[109,0],[111,0],[121,0],[124,0],[127,0],[138,0],[143,0],[145,0],[147,0],[174,0],[178,0],[179,0],[181,0],[183,0],[193,1],[197,0],[204,0],[210,0],[217,0],[224,0],[225,0],[226,3],[232,0],[242,0],[253,0],[260,1],[265,0],[274,1],[276,0],[278,0],[282,0],[283,0],[286,0],[287,0],[291,0],[299,1],[301,0],[310,1],[314,1],[317,0],[320,0],[321,0],[329,0],[334,1],[343,0],[346,1],[356,0],[361,0],[362,0],[369,0],[373,0]] },
        1: { fingerprint: 'c0e06cb4', marks: [[2,0],[12,0],[16,0],[20,0],[24,0],[27,0],[28,2],[30,0],[35,0],[44,0],[45,1],[48,0],[49,0],[55,0],[57,0],[58,0],[63,0],[71,0],[76,2],[80,0],[81,0],[90,0],[91,0],[93,0],[95,0],[98,0],[101,2],[105,0],[108,2],[110,1],[111,0],[112,0],[113,0],[116,0],[117,0],[129,0],[134,0],[136,0],[137,0],[139,0],[144,0],[151,1],[152,1],[164,0],[165,0],[167,1],[169,3],[173,0],[180,0],[183,0],[184,2],[188,0],[192,0],[203,0],[208,0],[218,0],[222,0],[223,0],[227,0],[228,0],[240,1],[245,0],[248,3],[249,0],[252,0],[258,1],[281,0],[283,1],[312,0],[318,0],[320,0],[327,0],[328,0],[331,0],[333,0],[334,0],[341,1],[345,0],[348,0],[353,0],[354,0],[359,0],[367,0],[369,0],[371,0],[375,0],[378,0],[379,1]] },
        2: { fingerprint: '46c3dd61', marks: [[4,0],[10,0],[20,0],[21,0],[29,0],[31,0],[35,0],[38,0],[44,0],[46,0],[47,0],[48,0],[55,0],[56,0],[58,1],[58,3],[67,0],[68,0],[72,0],[74,0],[78,1],[94,0],[98,1],[103,0],[123,1],[136,0],[137,0],[140,0],[141,0],[142,1],[149,1],[152,0],[163,0],[166,0],[170,0],[175,0],[176,0],[183,0],[185,0],[191,0],[195,0],[197,0],[199,0],[215,0],[224,0],[225,0],[226,0],[230,0],[244,3],[252,0],[255,0],[256,0],[262,1],[268,0],[279,0],[285,0],[290,0],[292,0],[297,1],[321,0],[322,0],[324,0],[342,1],[344,2],[350,2],[354,0],[359,0],[365,0],[367,0],[368,0],[371,0],[376,0],[377,0],[379,0]] },
        3: { fingerprint: '7c178caa', marks: [[9,0],[12,0],[19,0],[22,0],[32,0],[36,0],[47,2],[48,0],[54,1],[56,2],[61,0],[63,0],[65,0],[70,0],[76,1],[80,1],[83,1],[96,2],[100,0],[101,1],[103,0],[106,1],[109,0],[111,0],[123,0],[125,0],[137,0],[138,0],[140,0],[143,2],[144,0],[150,0],[152,0],[153,2],[173,0],[175,1],[178,0],[179,0],[183,1],[192,0],[199,0],[204,1],[211,1],[216,0],[222,0],[228,0],[232,0],[236,0],[242,2],[243,0],[250,0]] },
        4: { fingerprint: '52d22f5c', marks: [[0,0],[6,1],[11,0],[13,0],[14,0],[16,0],[21,0],[24,1],[30,0],[37,1],[41,0],[46,1],[51,0],[54,1],[58,0],[60,1],[64,0],[66,0],[67,0],[68,0],[70,0],[72,0],[73,0],[79,1],[82,0],[86,1],[88,0],[91,0],[92,0]] },
        5: { fingerprint: 'ca98dddf', marks: [[22,1]] },
        6: { fingerprint: 'f8643a56', marks: [[1,0],[2,0],[5,0],[11,0],[14,0],[16,0],[19,0],[23,0],[27,0]] },
        7: { fingerprint: 'a2fc18c1', marks: [[1,0],[3,0],[6,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/017-026.
    'tichabav-arvit-lemi-evke': {
        0: { fingerprint: '87519d3f', marks: [[0,0],[2,0]] },
        1: { fingerprint: 'e807fb96', marks: [[1,0],[3,0],[6,0],[8,0]] },
        2: { fingerprint: 'a3a14ff1', marks: [[0,0],[4,0],[5,0],[6,0],[8,0]] },
        3: { fingerprint: 'e4afabde', marks: [[4,0],[9,0]] },
        4: { fingerprint: '817f2274', marks: [[0,0],[7,0],[9,0]] },
        5: { fingerprint: 'b5341805', marks: [[0,0],[4,0],[5,0]] },
        6: { fingerprint: '06f2f73b', marks: [[0,0],[4,0],[10,0]] },
        7: { fingerprint: '7621f808', marks: [[2,2],[3,0],[4,0],[6,0],[8,0]] },
        8: { fingerprint: 'a21cef32', marks: [[0,0],[3,0],[6,0],[8,0],[10,0]] },
        9: { fingerprint: '0394caab', marks: [[2,0],[4,0],[5,2]] },
        10: { fingerprint: '9638ef8d', marks: [[0,0],[1,1],[3,0],[4,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/017-026.
    'tichabav-arvit-al-naharot-bavel': {
        0: { fingerprint: 'c3930735', marks: [[7,0],[7,2],[12,0],[17,0],[19,1],[21,0],[37,0],[39,0],[41,0],[42,0],[45,2],[50,0],[54,0],[56,1],[60,0],[61,2],[69,1],[74,0],[79,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/017-026.
    'tichabav-arvit-bore-ad-ana': {
        0: { fingerprint: '3772c22f', marks: [[4,1],[9,1],[10,1]] },
        1: { fingerprint: 'e83ba7a6', marks: [[5,1],[6,0]] },
        2: { fingerprint: '0df645ee', marks: [[4,0],[18,2]] },
        3: { fingerprint: 'a7a13e20', marks: [[4,1],[7,1]] },
        4: { fingerprint: '627c9416', marks: [[9,0],[11,0]] },
        5: { fingerprint: '24771e6f', marks: [[5,1],[13,0],[15,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/007-016.
    'tichabav-arvit-kol-ahola': {
        0: { fingerprint: '9a67227c', marks: [[4,1],[11,0]] },
        1: { fingerprint: '6dad7dca', marks: [[1,0],[5,0],[8,0],[12,0],[15,0]] },
        2: { fingerprint: '84526f2c', marks: [[1,0],[7,1],[8,0],[12,0],[16,1]] },
        3: { fingerprint: '2262597b', marks: [[1,0],[5,0],[15,0]] },
        4: { fingerprint: '5487c204', marks: [[5,0],[9,0],[12,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/007-016.
    'tichabav-arvit-yom-nil-hamou': {
        0: { fingerprint: '1de89a48', marks: [[4,0],[10,0],[15,0],[15,2],[16,1],[19,0],[21,1],[26,1],[27,0],[30,0]] },
        1: { fingerprint: '1b8925d9', marks: [[1,0],[2,0],[4,1],[8,1],[9,0],[11,2],[16,0],[21,0]] },
        2: { fingerprint: '539cb3e9', marks: [[1,0],[4,0],[6,0],[8,0],[10,0],[12,0],[14,0],[16,0]] },
        3: { fingerprint: '74bc2dc2', marks: [[1,0],[2,0],[5,0],[11,0],[12,3],[15,0],[17,0]] },
        4: { fingerprint: 'f7d622eb', marks: [[3,0],[9,0],[10,1],[13,0],[15,0],[16,0],[17,0],[19,0]] },
    },
    // Maguen Avot 4.24, ticha-beav/007-016.
    'tichabav-arvit-hekhal-ado-nai': {
        0: { fingerprint: 'b08c8491', marks: [[7,0],[9,0],[11,1],[13,0],[17,0],[20,0],[22,0],[24,0],[31,0],[32,0]] },
        1: { fingerprint: '2a2d9739', marks: [[1,0],[7,0],[9,0],[11,0],[14,0],[18,0],[20,0]] },
        2: { fingerprint: '855c2f28', marks: [[1,0],[5,0],[7,0],[9,0],[14,0],[15,0],[20,0]] },
        3: { fingerprint: 'b6329109', marks: [[1,0],[5,0],[6,0],[9,0],[11,1],[13,0],[14,2]] },
    },
    // Maguen Avot 4.24, ticha-beav/007-016.
    'tichabav-arvit-halanofelim-tekouma': {
        0: { fingerprint: 'c06ab590', marks: [[0,3],[1,0],[4,2],[6,0],[9,0],[11,0],[14,0],[19,0],[24,0],[25,0],[27,0],[33,0],[35,0],[37,0],[37,3],[39,0],[41,0],[45,0],[47,0],[51,0],[53,1],[55,0],[56,0],[59,0],[62,0],[65,2],[67,0],[69,0],[70,0],[71,0],[76,0],[78,0],[79,1],[80,0],[81,0],[84,0],[91,0],[92,0],[94,1],[95,0],[97,0],[99,0],[101,0],[105,0],[107,0],[111,0],[117,0],[118,1],[121,2],[124,0],[127,0],[130,0],[132,0],[134,0],[135,0],[138,0],[139,0],[141,0],[142,0],[143,0],[144,1],[145,0],[148,0],[149,2],[150,0],[152,0],[153,0],[155,0]] },
    },
    // Maguen Avot 4.24, jeunes-publics/035-037, ticha-beav/000-006.
    'tichabav-arvit-acha-her-adati': {
        0: { fingerprint: 'e5fcf4ed', marks: [[2,0],[4,0],[5,0],[6,0],[7,0],[8,0],[9,0],[10,0],[11,0],[12,0],[13,0],[14,0],[15,0]] },
        1: { fingerprint: '7f218149', marks: [[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[8,0],[9,0],[10,0],[11,0],[12,2],[13,0],[14,0]] },
        2: { fingerprint: '4e872c17', marks: [[0,0],[1,0],[3,1],[5,0],[8,0],[10,0],[11,0],[12,0],[14,0],[15,0]] },
        3: { fingerprint: '1c2e30f3', marks: [[0,0],[1,0],[4,0],[6,0],[8,0],[10,0],[11,0],[12,0],[14,0],[15,0]] },
        4: { fingerprint: '311ee4bf', marks: [[0,0],[2,0],[3,0],[4,0],[5,0],[6,0],[7,0],[8,0],[10,0],[11,0],[12,0],[13,0],[14,0],[15,0]] },
        5: { fingerprint: '23056d2a', marks: [[0,0],[1,0],[2,0],[4,0],[6,0],[7,0],[8,0],[14,0],[15,0],[16,0]] },
        6: { fingerprint: '4d550794', marks: [[0,0],[2,0],[3,2],[4,0],[6,0],[7,0],[8,0],[9,0],[10,0],[11,0],[12,0],[15,0]] },
        7: { fingerprint: '996d5a65', marks: [[2,0],[3,0],[4,0],[5,0],[6,0],[7,0],[8,0],[9,0],[11,0],[13,0],[14,0],[15,0],[16,0],[17,0]] },
        8: { fingerprint: 'a5a2476e', marks: [[0,0],[1,1],[4,0],[6,0],[7,0],[8,0],[10,0],[12,0],[13,0],[15,0],[16,0]] },
        9: { fingerprint: '16b6698e', marks: [[0,0],[2,0],[3,0],[4,0],[5,0],[6,0],[7,0],[8,0],[9,0],[10,0],[11,0],[12,0],[13,0],[15,0]] },
        10: { fingerprint: 'fbd9c52a', marks: [[2,0],[6,0],[9,0],[10,0],[11,0],[12,0],[13,0]] },
        11: { fingerprint: 'e61e4887', marks: [[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[7,0],[10,0],[11,0],[12,0],[14,0],[15,0],[16,0]] },
        12: { fingerprint: 'c3d9f528', marks: [[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[7,0],[8,0],[11,0],[13,0],[14,0],[15,1]] },
        13: { fingerprint: '3cf34138', marks: [[0,0],[2,0],[3,0],[4,0],[5,0]] },
    },
    // Maguen Avot 4.24, jeunes-publics/035-037, ticha-beav/000-006.
    'tichabav-arvit-ad-ane-tsvi-mouda-h': {
        0: { fingerprint: 'a21ac5b8', marks: [[2,0],[4,0],[5,0],[8,0],[11,0],[13,1],[16,0],[20,1],[21,1],[22,3],[28,0],[30,0]] },
        1: { fingerprint: '74696004', marks: [[3,0],[5,0],[8,0],[11,0],[18,0],[20,0],[22,0],[25,1],[27,0],[29,0],[32,0],[37,2],[39,0],[40,0],[47,0],[50,1],[53,0],[56,0],[58,0],[61,0],[64,0],[66,0],[73,0],[76,0],[80,0]] },
    },
    // Maguen Avot 4.24, jeunes-publics/035-037, ticha-beav/000-006.
    'tichabav-arvit-yom-kemo-ned': {
        0: { fingerprint: 'db198e48', marks: [[1,0],[4,0],[5,0],[7,0],[9,0],[12,0],[14,0],[16,0],[18,0],[20,0],[22,1],[24,0],[25,0],[27,0],[29,1],[32,0],[34,0],[37,0],[41,2],[43,0],[44,1]] },
    },
    // Maguen Avot 4.24, jeunes-publics/035-037, ticha-beav/000-006.
    'tichabav-arvit-et-oyevekha-el': {
        0: { fingerprint: '26a86321', marks: [[1,2],[4,0],[6,2]] },
        1: { fingerprint: '4584e5ca', marks: [[1,0],[2,0],[5,0],[9,1],[13,0],[16,0]] },
        2: { fingerprint: '251da5a8', marks: [[1,2]] },
        3: { fingerprint: '7cab3228', marks: [[1,0],[9,0],[12,1],[15,0]] },
        4: { fingerprint: '251da5a8', marks: [[1,2]] },
        5: { fingerprint: 'cf3f28c6', marks: [[7,0],[8,0]] },
        6: { fingerprint: '251da5a8', marks: [[1,2]] },
    },
    // Maguen Avot 4.24, jeunes-publics/035-037, ticha-beav/000-006.
    'tichabav-arvit-chim-ou-vehaazinou': {
        0: { fingerprint: '7203599c', marks: [[1,0],[2,3],[4,2],[5,0],[8,0],[16,1],[17,0],[19,0],[20,1],[24,0],[26,0],[28,0],[30,1],[33,0],[35,0],[38,0],[38,2],[40,0],[43,0],[46,0],[49,0],[51,0],[54,0],[57,1],[59,0]] },
    },
    // Maguen Avot 4.24, jeunes-publics/035-037, ticha-beav/000-006.
    'tichabav-arvit-yona-nikhava': {
        0: { fingerprint: 'dfd13fa5', marks: [[9,2],[11,0],[13,0],[15,0],[17,1],[19,3],[23,0],[31,0],[34,0],[37,1],[42,0],[46,0],[49,0],[51,2],[52,0]] },
    },
    // Maguen Avot 4.24, jeunes-publics/035-037, ticha-beav/000-006.
    'tichabav-arvit-chana-bechana': {
        0: { fingerprint: 'cd26515b', marks: [[1,0],[3,0],[8,0],[10,0],[12,0],[14,0],[14,2],[16,0],[18,0],[20,0],[22,0],[23,1],[24,0],[25,1],[26,0],[28,0]] },
        1: { fingerprint: '64e9be8e', marks: [[1,0],[2,2],[3,0],[7,2],[8,0],[10,0],[11,0],[12,0],[13,1],[14,0],[16,0],[20,0]] },
        2: { fingerprint: '7f398ef1', marks: [[0,0],[1,0],[3,0],[6,0],[7,2],[8,0],[10,0],[12,0],[14,0],[16,0],[20,1]] },
    },
    // Maguen Avot 4.24, jeunes-publics/035-037, ticha-beav/000-006.
    'tichabav-arvit-lifdot-am': {
        0: { fingerprint: '0a9958e6', marks: [[3,0],[6,1],[12,0],[16,0],[21,0],[30,1],[40,0],[41,2],[43,0],[45,0],[45,3],[46,0],[47,0],[49,1],[52,1]] },
    },
    // Maguen Avot 4.24, jeunes-publics/035-037, ticha-beav/000-006.
    'tichabav-arvit-lou-yichkelou': {
        0: { fingerprint: 'b172630e', marks: [[1,2],[3,0],[4,1],[5,0],[8,0],[11,0],[14,0],[16,0],[20,1],[29,0],[32,0],[36,0],[37,2],[38,0]] },
    },
    // Maguen Avot 4.24, jeunes-publics/035-037, ticha-beav/000-006.
    'tichabav-arvit-divre-neviim': {
        0: { fingerprint: 'f6d8a838', marks: [[0,1],[1,0],[5,0],[8,2],[10,0],[11,1],[16,0],[20,2],[21,0],[30,0],[31,1],[32,0],[36,0],[38,0],[41,0],[44,2],[46,0],[48,0],[49,0],[51,1],[53,0],[58,0],[61,1],[63,0],[63,3],[64,2],[66,0],[68,0],[69,0],[71,0],[73,2]] },
    },
    // Maguen Avot 4.24, jeunes-publics/035-037, ticha-beav/000-006.
    'tichabav-minha-haftara': {
        1: { fingerprint: '190ab21b', marks: [[9,0],[11,0],[12,0],[21,0],[23,1],[23,3],[25,0],[33,0],[37,0],[40,0],[41,0],[44,0],[46,0],[53,0],[56,0],[60,1],[64,0],[69,0],[70,0],[72,0],[72,3],[75,0],[76,0],[89,2],[93,0],[96,0],[98,0],[99,1],[101,0]] },
        2: { fingerprint: '30ddf74c', marks: [[6,0],[20,0],[24,0],[31,0],[33,0]] },
    },
    // Maguen Avot 4.24, jeunes-publics/025-034.
    'jeune-tora': {
        1: { fingerprint: '47aa47ac', marks: [[0,1],[3,0],[11,0],[16,0],[18,1],[24,0],[29,1],[31,0],[36,0],[39,0],[40,0],[41,0],[42,0],[43,1],[49,1],[54,0],[56,0],[62,0],[63,0],[64,0],[72,0],[78,0],[79,0],[80,0],[84,0],[88,1],[96,1],[99,0],[104,0],[110,0],[114,0],[118,0],[122,0],[131,0],[148,0],[154,2],[158,0],[169,0],[172,0],[181,0],[182,0],[190,0],[191,0],[195,0],[197,1],[207,0],[212,0],[215,0],[218,0],[220,1],[221,1],[226,0],[229,1],[234,2],[235,0],[237,1],[239,0],[244,0]] },
    },
    // Maguen Avot 4.24, jeunes-publics/015-024.
    'jeune-tamouz': {
        3: { fingerprint: 'f7aa0690', marks: [[6,0],[7,0],[10,0],[14,0],[15,0],[18,0],[19,0],[25,1]] },
        4: { fingerprint: 'f9621e69', marks: [[1,1],[2,1],[6,0],[6,2],[9,0],[11,0],[13,0],[17,0],[20,0],[20,1],[22,0],[24,1],[27,0],[28,0],[30,0],[31,0],[31,2],[34,0],[35,0],[39,0],[40,0],[42,0],[47,0]] },
        5: { fingerprint: 'ab56dfa8', marks: [[1,1],[6,0],[8,0],[8,2],[12,0],[13,0],[14,1],[15,0],[19,1],[28,1],[29,1],[30,0],[30,2],[32,3],[34,0],[39,0],[40,0],[44,0]] },
        6: { fingerprint: 'e1b11a11', marks: [[1,1],[8,0],[8,2],[13,0],[20,0],[28,2],[29,0],[32,0],[34,0],[39,0],[40,0],[42,0],[44,0],[46,0]] },
        7: { fingerprint: '0b5811d2', marks: [[1,1],[7,0],[8,0],[8,2],[11,0],[13,0],[15,0],[20,0],[21,1],[30,1],[34,0],[34,2],[37,0],[38,1],[41,0],[42,0],[42,2],[47,0]] },
        8: { fingerprint: 'd5ab3720', marks: [[1,1],[2,0],[8,0],[8,2],[14,0],[17,0],[19,0],[20,0],[33,0],[35,1],[37,0],[41,0],[42,0],[43,1],[44,0],[45,0],[49,0]] },
        9: { fingerprint: 'a16e7f52', marks: [[1,0],[4,0],[8,0],[11,0],[21,0],[22,0],[25,0],[30,0],[31,0],[34,0],[40,0],[42,0],[43,0],[48,1],[50,0],[51,0],[51,4],[53,1],[54,0],[56,0],[57,0],[64,0],[66,0],[67,2],[72,0],[73,0],[75,0],[77,0],[79,0]] },
        12: { fingerprint: 'edaddbc7', marks: [[4,0],[5,0],[13,0],[14,0],[18,0],[29,0],[30,0],[34,0],[37,1],[39,0],[42,0],[45,0],[48,1],[49,0],[53,0],[55,1],[60,0],[61,0],[65,0],[67,0],[71,0],[72,0],[74,0],[76,1],[85,0],[86,0],[91,0],[93,0],[105,1],[108,2],[109,0],[126,1],[131,0],[132,0],[134,0],[138,0],[139,0],[142,0]] },
        13: { fingerprint: 'c8353980', marks: [[2,0],[3,0],[11,0],[14,0],[18,1],[22,0],[24,2],[28,0],[32,0],[32,2],[35,2],[42,1]] },
        14: { fingerprint: 'e4e23c94', marks: [[4,0],[6,0],[8,0],[12,0],[13,0],[15,2],[17,0],[27,0],[29,0],[31,0],[33,0],[34,0],[38,0],[39,0],[42,1],[44,0],[48,0],[49,0],[51,0],[53,0],[57,0],[60,0],[63,0],[63,2],[65,0],[66,0],[67,0],[68,0],[70,0],[71,0],[73,0],[76,0],[78,0],[80,0],[83,0],[91,1],[93,0],[95,0],[98,0],[101,0],[102,0],[104,0],[106,1],[107,0],[109,0],[110,0],[111,0],[113,0],[114,0],[116,0],[117,0],[119,0]] },
        15: { fingerprint: '698612fa', marks: [[1,0],[2,0],[4,1],[6,0],[10,0],[11,0],[11,2],[13,0],[15,0],[25,0],[28,0],[29,0],[33,0],[37,0],[40,3],[45,0],[46,0],[48,0],[49,0],[52,0],[54,0],[58,0],[59,0],[60,1],[63,0],[64,0],[79,0],[85,0],[90,0],[91,1],[96,0],[97,0],[101,0],[103,0],[110,1],[112,1],[121,0],[126,0],[128,0],[138,0],[141,0],[145,0],[147,0],[151,0],[155,0],[157,0],[160,0],[161,0],[173,0],[175,1],[177,0],[182,0],[184,0],[187,1],[188,0],[193,0],[194,0],[195,1],[197,0]] },
    },
    // Maguen Avot 4.24, jeunes-publics/005-014.
    'jeune-esther': {
        2: { fingerprint: '4e874c39', marks: [[1,0],[4,0],[8,0],[21,0],[25,0],[30,0],[31,0],[34,0],[40,0],[42,0],[43,0],[48,1],[50,0],[51,0],[51,4],[53,1],[54,0],[56,0],[57,0],[64,0],[66,0],[67,2],[72,0],[73,0],[75,0],[77,0],[79,0]] },
        4: { fingerprint: '084b4105', marks: [[1,0],[3,0],[8,0],[9,1],[10,0],[12,0],[13,0],[15,0],[24,0],[25,0],[27,1],[32,0],[34,0],[35,0],[36,0],[38,0],[41,0],[44,0],[46,0],[48,0],[54,0],[56,0],[57,0],[60,0],[64,0],[65,0],[78,0],[81,0],[84,0],[86,0],[87,0],[91,0],[97,0],[98,0],[99,0],[100,0],[105,1],[114,0],[115,0],[118,0],[120,0],[121,0],[126,0],[129,0],[130,0],[134,0],[136,0],[153,0],[155,0],[156,0],[157,0],[159,0],[160,0],[164,0],[173,0],[175,0],[176,0],[180,0],[183,0],[185,0],[189,0],[197,0],[213,0],[217,0],[218,1],[219,1],[223,1],[228,0],[231,0],[236,0],[240,0],[243,0],[247,0],[251,0],[255,0],[257,0],[258,1],[259,0],[263,0]] },
        5: { fingerprint: '81e69028', marks: [[0,0],[4,0],[7,0],[8,0],[9,0],[10,0],[11,0],[12,0],[18,0],[20,0],[22,0],[24,0],[26,0],[28,0],[31,0],[50,0],[53,0],[57,1],[62,1],[67,0],[72,0]] },
        6: { fingerprint: '7951cc97', marks: [[2,0],[4,0],[5,0],[8,0],[9,0],[16,0],[17,0],[19,0],[24,0],[32,0],[33,0],[34,0],[37,0],[49,0],[53,0],[57,0],[58,0],[61,0],[63,0],[68,0],[70,0],[71,0],[74,0],[84,0],[93,0],[96,1],[102,0]] },
        7: { fingerprint: 'd7ecc7c6', marks: [[1,0],[6,0],[14,0],[16,0],[20,0],[23,0],[35,1],[37,0],[39,0],[40,1],[57,1]] },
        8: { fingerprint: '9b790e74', marks: [[3,1],[4,0],[5,0],[7,0],[8,1],[9,0],[11,0],[12,0],[16,0],[25,0],[29,0],[32,0],[33,0],[38,0],[40,0],[41,0],[42,0],[46,0],[48,0],[55,0],[58,0],[61,0],[62,0],[64,0],[68,0],[69,0],[71,0],[73,0],[75,0],[76,0],[77,0],[83,0],[85,0],[88,0],[90,0],[92,0],[95,0],[97,0],[102,0]] },
        9: { fingerprint: '56bf1ec3', marks: [[11,0],[16,0],[22,0],[36,0],[38,0],[40,0],[49,0]] },
        10: { fingerprint: 'a031b28e', marks: [[1,0],[3,0],[8,0],[9,0],[16,0],[21,0],[24,0]] },
    },
    // Maguen Avot 4.24, havdala/008-012, jeunes-publics/000-004.
    'jeune-tevet': {
        2: { fingerprint: '803610e3', marks: [[3,0],[5,0],[11,0],[18,0],[25,0],[33,0],[36,0],[37,0],[45,0],[54,0]] },
        3: { fingerprint: '101277ae', marks: [[2,0],[10,0],[13,0],[26,0],[33,1],[34,0],[37,0],[39,0],[41,0],[42,0],[44,0],[46,1],[48,0]] },
        4: { fingerprint: '354fbde3', marks: [[2,0],[10,0],[25,0],[28,0],[35,0],[37,0],[40,0]] },
        5: { fingerprint: 'ed606a34', marks: [[2,0],[6,0],[9,0],[15,0],[22,0],[23,1],[25,0],[29,1],[30,0],[32,0],[33,0],[34,1],[42,0],[44,0],[45,0],[48,0],[48,2]] },
        6: { fingerprint: 'c03a39f6', marks: [[11,0],[13,0],[23,0],[24,0],[25,0],[32,0],[35,0],[36,1],[38,0],[42,0]] },
        7: { fingerprint: '68924c0a', marks: [[1,0],[4,0],[8,0],[11,0],[21,0],[22,0],[25,0],[30,0],[31,0],[40,0],[42,0],[43,0],[48,1],[50,0],[51,0],[51,4],[53,1],[54,0],[56,0],[57,0],[64,0],[66,0],[67,2],[73,0],[75,0],[77,0],[79,0]] },
        10: { fingerprint: '1f8d8844', marks: [[3,0],[9,0],[12,0],[16,0],[17,0],[26,0],[29,0],[33,0],[34,0],[36,0],[37,0],[38,0],[39,0],[40,0],[42,0],[46,0],[54,0],[57,0],[59,0],[61,0],[62,2],[64,2],[68,1],[71,0],[84,0],[89,0],[98,0],[103,0],[106,0],[112,0],[116,0],[120,0],[125,0],[126,0],[134,0],[137,0],[138,0],[140,0],[144,0],[147,0],[149,0],[151,1],[157,0],[159,0],[160,0],[161,0],[163,0],[164,0],[168,0]] },
        11: { fingerprint: '894c22c1', marks: [[0,0],[2,0],[4,0],[7,0],[9,0],[11,0],[14,0],[15,0],[24,0],[25,0],[26,0],[32,0],[33,0],[37,0],[46,0],[47,0],[50,0],[60,0],[61,0],[63,0],[66,0],[68,0],[70,0],[72,0],[75,0],[77,0],[79,0],[81,0],[83,0],[84,1],[85,0],[86,0],[89,0],[96,0],[98,0],[103,0],[105,0],[112,0],[114,0],[119,1],[123,0],[124,0],[129,0],[132,0],[133,1],[135,0],[136,0],[137,0],[139,0],[141,0],[143,0],[146,0],[148,0],[150,0]] },
        12: { fingerprint: '682c69f8', marks: [[2,0],[6,0],[11,0],[13,0],[17,0],[23,0],[30,0],[38,0],[41,0],[42,0],[54,0],[56,0],[62,0],[67,0],[69,0],[75,0],[76,0],[81,0],[86,0]] },
    },
    // Maguen Avot 4.24, havdala/008-012, jeunes-publics/000-004.
    'jeune-guedalia': {
        3: { fingerprint: 'a9c02e88', marks: [[1,0],[4,0],[8,0],[21,0],[22,0],[25,0],[30,0],[31,0],[34,0],[40,0],[42,0],[43,0],[48,1],[50,0],[51,0],[51,4],[53,1],[54,0],[56,0],[57,0],[64,0],[66,0],[67,2],[72,0],[73,0],[75,0],[77,0],[79,0]] },
        5: { fingerprint: '3571fda8', marks: [[2,0],[7,0],[10,0],[13,0],[17,0],[20,0],[21,0],[27,1],[28,0],[31,0],[33,1],[36,0],[47,0],[49,0],[52,0],[54,1],[56,0],[61,0],[65,0],[71,0],[75,0],[80,0],[89,0],[93,0],[98,0],[100,0],[101,0],[105,0],[107,0],[113,0],[115,0],[116,1],[118,0],[119,0],[124,0],[126,0],[127,0],[128,0],[131,0],[134,0]] },
        6: { fingerprint: '5192c124', marks: [[15,0],[17,1],[18,3],[20,0],[24,0],[26,0],[33,0],[35,0],[38,0],[39,0],[41,0],[45,0],[47,0],[51,2],[55,0],[57,0]] },
        9: { fingerprint: '8c31b67b', marks: [[4,0],[14,0],[15,1],[16,0],[20,0],[23,0],[25,0],[29,1],[30,0],[32,0],[35,0],[50,2],[52,1],[53,0],[58,0],[59,0],[62,0],[64,0],[73,0]] },
        10: { fingerprint: '5192c124', marks: [[15,0],[17,1],[18,3],[20,0],[24,0],[26,0],[33,0],[35,0],[38,0],[39,0],[41,0],[45,0],[47,0],[51,2],[55,0],[57,0]] },
        13: { fingerprint: 'c11bf640', marks: [[7,1],[15,0],[20,0],[22,0],[23,0],[28,0],[29,1],[35,0],[39,0],[42,0],[43,0],[46,0],[48,2],[49,0],[49,3],[54,0],[57,0],[60,0],[63,0],[67,0],[69,0],[71,0],[73,0]] },
        14: { fingerprint: '5192c124', marks: [[15,0],[17,1],[18,3],[20,0],[24,0],[26,0],[33,0],[35,0],[38,0],[39,0],[41,0],[45,0],[47,0],[51,2],[55,0],[57,0]] },
        16: { fingerprint: '6bddaedc', marks: [[0,1],[6,0],[12,0],[15,0],[20,0],[22,0],[27,0],[33,0],[34,2],[37,0]] },
        17: { fingerprint: '7044cc24', marks: [[4,0],[7,2],[9,0],[11,1],[12,1],[13,0],[25,0],[31,0],[33,0],[38,0],[39,0],[46,0],[48,0],[62,0],[67,0],[68,0],[70,0]] },
        19: { fingerprint: 'd921a7cb', marks: [[10,0],[13,0],[17,1],[21,0],[21,2],[25,0],[30,0],[33,0],[34,0],[35,0],[36,0],[39,0],[40,0],[43,0],[51,0],[55,0],[68,0],[74,0],[77,0],[78,0]] },
        20: { fingerprint: '3dead3e0', marks: [[14,0],[15,0],[16,0],[22,0],[23,0],[25,0],[27,0],[28,0],[29,1],[31,0],[34,1],[41,1],[48,0],[49,0],[59,0],[59,3],[63,1],[64,0],[67,0],[70,0],[77,0]] },
        21: { fingerprint: '933d1527', marks: [[3,0],[6,0],[7,0],[14,0],[16,0],[17,1],[20,0],[22,0],[27,0],[29,0],[35,1],[37,0],[40,0],[44,0],[45,0],[53,0],[54,2],[61,0],[67,0],[68,0],[71,0],[77,0],[82,0],[84,0],[85,1],[86,1],[87,0]] },
        24: { fingerprint: 'f2110e6b', marks: [[0,0],[2,0],[4,0],[6,0],[7,0],[9,0],[19,2],[20,3],[22,1],[26,0],[29,0],[30,0],[32,0],[43,1],[44,0],[50,0],[60,0],[61,0],[62,0],[71,0],[73,0],[97,0],[98,0]] },
        25: { fingerprint: '84ef839a', marks: [[0,0],[9,0],[12,0],[23,1],[26,0],[33,0],[34,0],[35,0],[36,0],[37,0],[38,0],[39,0],[42,0],[43,2],[44,0],[46,0],[51,0],[55,2],[57,0],[59,1],[60,1],[61,0],[73,0],[79,0],[81,0],[86,0],[87,0],[94,0],[126,0],[131,0],[134,0],[147,0],[156,0],[158,1],[167,0],[172,0],[177,0],[179,1],[187,0],[196,0],[199,0],[204,0]] },
        26: { fingerprint: '7c7355f9', marks: [[4,0],[5,0],[6,1],[8,1],[9,0],[10,0],[13,1],[19,0],[20,1],[22,0],[25,0],[34,0]] },
        27: { fingerprint: 'f7823085', marks: [[3,0],[10,0],[14,0],[18,0],[20,0],[21,0],[22,1],[26,0],[29,0],[31,0],[36,0],[39,0],[40,0],[69,0],[72,0],[75,0],[77,0],[80,1],[84,1],[88,0],[90,0],[92,0]] },
        28: { fingerprint: '4bc1a87d', marks: [[3,0],[4,2],[14,0],[20,1],[22,0],[23,0],[27,0],[29,0],[30,0],[34,1],[36,0],[37,0],[41,0],[42,0],[45,0],[46,0],[47,0],[48,0],[51,0],[52,0],[54,0],[54,2],[56,0],[59,0],[61,0],[62,0],[63,0],[67,0],[69,0],[70,0],[76,0],[78,1],[80,0],[85,0],[86,0]] },
    },
    // Maguen Avot 4.24, havdala/008-012, jeunes-publics/000-004.
    'zem-amar-adonai-leyaakov': {
        1: { fingerprint: '2b850419', marks: [[2,0]] },
        2: { fingerprint: 'f6ad5074', marks: [[2,0]] },
        3: { fingerprint: '9291fe07', marks: [[1,1],[3,0],[5,0]] },
        4: { fingerprint: '84c572b3', marks: [[1,0],[8,0]] },
        5: { fingerprint: '488ce1ff', marks: [[3,0],[7,0]] },
        6: { fingerprint: '6fa14567', marks: [[2,0],[3,0],[9,0]] },
        7: { fingerprint: 'bb1b4fc9', marks: [[5,0]] },
    },
    // Maguen Avot 4.24, havdala/008-012, jeunes-publics/000-004.
    'zem-hamavdil': {
        1: { fingerprint: '685d09f2', marks: [[3,0],[7,0],[10,0]] },
        2: { fingerprint: 'ca56cae1', marks: [[2,0],[14,0]] },
        3: { fingerprint: '0d35e60f', marks: [[0,3],[1,0],[4,0],[7,0],[11,0]] },
        4: { fingerprint: '3bbc4a4a', marks: [[5,0],[7,0],[9,0]] },
        5: { fingerprint: '75c7d2ab', marks: [[4,0],[7,1],[11,0],[12,0]] },
        6: { fingerprint: '4a023424', marks: [[2,0],[4,0],[6,0],[7,0],[9,0]] },
        7: { fingerprint: 'df96fc00', marks: [[0,0],[7,0],[7,2]] },
        8: { fingerprint: '0aa3db76', marks: [[10,0]] },
        9: { fingerprint: 'b27c4c77', marks: [[1,0],[1,2],[3,0],[9,0],[12,0],[13,0]] },
        10: { fingerprint: 'f88fe8e4', marks: [[4,0],[7,1],[12,0]] },
        11: { fingerprint: '28c8ca30', marks: [[4,0]] },
        12: { fingerprint: '41f7fb0f', marks: [[2,2],[4,0],[6,0],[8,0],[10,1]] },
        13: { fingerprint: 'ac21942a', marks: [[0,0],[5,0],[12,0]] },
        14: { fingerprint: '44b033f9', marks: [[0,0],[5,0],[9,0],[12,0],[12,2]] },
        15: { fingerprint: 'de8dc5cd', marks: [[3,0],[4,0],[7,0],[8,0],[9,0]] },
    },
    // Maguen Avot 4.24, havdala/006-007.
    'chabbat-veyiten-lekha': {
        2: { fingerprint: 'd463b37a', marks: [[0,0],[1,0],[7,0],[12,0],[13,0],[14,0],[16,0],[17,0],[18,0],[19,0],[20,0],[24,1],[24,3],[26,0],[28,0],[30,0],[31,0],[32,0],[35,0],[36,0],[40,0],[41,1],[43,0],[46,0],[50,0],[53,0],[61,0],[78,0],[80,1],[81,0],[87,0],[89,1],[92,0],[93,0],[94,0],[115,0],[120,0],[127,0],[129,1],[130,0],[139,0],[141,1],[143,1],[145,0],[157,0],[158,0],[162,1],[164,1],[176,0],[183,0],[185,0],[186,1],[194,0],[212,0]] },
        3: { fingerprint: 'f38abc9c', marks: [[3,0],[8,0],[14,0],[24,0],[27,0],[30,0],[36,0],[38,0],[41,0],[42,1],[46,0],[49,0],[50,0],[55,0],[57,0],[61,0],[63,1],[66,0],[70,0],[77,0],[79,0],[83,0],[89,1],[91,0],[107,0],[108,1],[123,0],[124,0],[126,0],[134,0],[140,0],[144,0],[148,0],[151,1],[152,0],[158,0],[160,2],[165,0],[174,0],[175,1],[179,0],[183,0],[185,0],[203,0]] },
    },
    // Maguen Avot 4.24, benedictions-avant-repas, capture 000.
    'chabbat-seouda-1': {
        4: { fingerprint: '4be9ea9d', marks: [[7,1],[11,0]] },
    },
    // Maguen Avot 4.24, benedictions-apres-repas, captures 009-018.
    'deuil': {
        17: { fingerprint: 'd79ec537', marks: [[6,0],[9,0],[11,4],[16,0],[16,2],[19,0],[22,0],[27,0],[31,0],[33,0],[40,0]] },
        18: { fingerprint: '2e0b8887', marks: [[12,0],[13,0],[18,0],[22,0],[24,0],[26,0],[32,0],[36,0],[38,1],[38,3],[40,0],[50,0],[55,0],[59,0],[63,0]] },
        4: { fingerprint: 'a86ef4fd', marks: [[3,0],[7,0],[8,0],[9,0],[10,0],[12,3],[14,0],[15,0],[15,4],[17,2],[20,1],[23,0],[31,0],[32,0],[34,0],[35,0],[36,1],[64,0],[68,0],[71,0]] },
        5: { fingerprint: 'ee271320', marks: [[12,0],[23,0],[24,0],[26,0],[26,2],[27,1],[34,0],[36,0],[38,0],[40,0],[42,0],[42,2],[43,0],[45,0],[53,0],[57,0]] },
        7: { fingerprint: '95f0ddf8', marks: [[11,0],[13,0],[13,2],[14,0],[15,1],[16,1],[17,0],[20,0],[23,3],[25,0]] },
        20: { fingerprint: 'd1077be6', marks: [[3,0],[6,0],[6,2],[11,1],[13,2],[14,0],[23,0],[24,0],[27,0],[28,0],[30,3],[35,0],[36,0],[38,0]] },
        22: { fingerprint: '995dd963', marks: [[0,0],[3,0],[5,0],[10,1],[11,0],[13,0],[24,0],[28,2],[30,1],[32,0],[33,0],[35,2],[38,0],[45,0],[55,0],[56,0],[58,0],[63,2],[65,0],[66,0],[66,2],[68,2]] },
        23: { fingerprint: '1dbc20ab', marks: [[4,0],[5,0],[6,1],[7,0],[9,0],[11,0],[13,0],[15,0],[17,0],[19,0],[24,0],[26,0],[30,0],[31,0],[32,1],[37,1],[42,0],[45,3],[52,0],[53,0],[56,1],[57,0],[58,0],[60,0],[61,0],[61,2],[66,0],[68,0],[69,0],[70,1],[73,0],[75,1],[76,0],[77,1],[84,1],[87,0],[89,0],[93,0],[96,0],[100,0],[105,2],[107,0],[109,0],[110,0],[112,3],[117,0],[118,0],[120,0]] },
        26: { fingerprint: '27ec8f7f', marks: [[4,0],[5,1],[9,0],[16,0],[18,1],[20,3],[21,1]] },
        27: { fingerprint: '6552a531', marks: [[3,0],[6,0],[6,2],[11,1],[13,2],[14,0],[23,0],[24,0],[27,0],[28,0],[30,3],[34,0],[34,2],[35,0],[36,0],[38,0]] },
        29: { fingerprint: '0b35584e', marks: [[4,0],[5,1],[9,0],[16,0],[18,1],[20,3],[21,1]] },
        30: { fingerprint: '4d984d34', marks: [[1,0],[5,1],[6,2],[7,1],[8,1],[10,0],[11,0],[12,1],[15,0],[16,0],[17,0],[18,1],[20,1],[22,0],[27,1],[28,0],[28,2],[29,0],[35,0],[36,0],[38,3],[40,1],[45,0],[46,0],[48,0],[50,0],[50,2],[52,0],[55,0],[59,0],[64,2],[66,0],[68,0],[69,0],[71,3],[76,0],[77,0],[79,0]] },
        32: { fingerprint: '0cd63d5b', marks: [[9,0],[13,0],[15,0],[16,0],[18,0],[19,0],[21,0],[22,0],[24,0],[25,0],[28,1],[29,0],[36,0],[37,0],[40,0],[44,0]] },
    },
    // Maguen Avot 4.24, benedictions-apres-repas, captures 009-018.
    'birkat-hamazon': {
        42: { fingerprint: '456cd1f5', marks: [[5,0],[15,0],[20,0],[27,0],[30,0],[30,3],[31,0],[32,0],[33,0],[34,0],[35,0],[36,0],[37,0],[38,0],[39,0],[48,0],[49,0],[50,0],[51,0],[58,0],[64,0],[70,0],[76,0],[77,0],[78,0],[80,1],[91,0],[94,0],[98,0],[103,0],[108,0],[111,0],[112,0],[113,0],[116,0],[123,0]] },
        55: { fingerprint: '6c51f303', marks: [[4,0],[5,0],[6,0],[10,0],[12,0],[15,0]] },
        57: { fingerprint: '865b88c3', marks: [[2,0],[4,3],[7,1],[10,1]] },
        58: { fingerprint: '86ccb412', marks: [[9,0],[11,0],[14,0],[15,1],[18,0],[20,0],[21,0],[31,0],[35,0],[36,0],[42,0],[47,0],[56,0],[63,0],[74,0],[79,0],[82,0],[90,0],[94,0],[98,0]] },
        6: { fingerprint: '23e5038e', marks: [[5,0],[6,0]] },
        12: { fingerprint: '631ea3f1', marks: [[6,1]] },
        15: { fingerprint: '0dc3c288', marks: [[9,0],[12,0],[13,0],[14,0],[16,1],[20,0],[23,0],[25,1],[31,0],[36,0],[42,1],[44,0],[47,0],[50,0],[51,0],[54,0],[55,1],[65,0]] },
        16: { fingerprint: 'e6843958', marks: [[1,0],[11,0],[12,0],[19,1],[22,0],[23,0],[26,0],[29,0],[31,0],[33,0],[38,1]] },
        21: { fingerprint: 'f81e2f9b', marks: [[7,1],[7,3],[9,0],[11,0],[12,0],[28,0]] },
        22: { fingerprint: '992161a5', marks: [[4,0],[7,0],[10,0],[14,0],[15,0],[17,0],[18,0],[19,0],[20,0],[21,0],[24,0],[29,0],[36,0],[39,0],[45,1],[48,0],[52,0],[53,1],[54,0],[56,0],[63,0],[65,0],[70,0],[74,0]] },
        24: { fingerprint: '781042d2', marks: [[0,0],[1,0],[4,0],[5,1],[7,1],[10,0],[15,0],[17,1],[20,0],[22,0],[24,0],[26,0],[27,0],[28,0],[30,0],[31,0],[32,0],[33,0],[34,0],[37,0],[45,0],[49,0],[55,0],[62,0]] },
        26: { fingerprint: '0162f23a', marks: [[4,0],[5,0],[6,0],[7,0],[10,0],[12,0],[15,0],[17,0],[22,0],[27,0],[29,0],[30,0],[31,0],[32,1],[33,0],[35,1],[36,0]] },
        33: { fingerprint: '00fa6798', marks: [[0,0],[3,1],[8,0],[12,0],[14,0],[17,0],[18,0],[20,0],[22,0],[24,0],[32,0]] },
        34: { fingerprint: 'cfff1e74', marks: [[0,0],[0,2],[4,0]] },
        36: { fingerprint: 'f3f3693a', marks: [[9,0],[12,0],[17,0]] },
        38: { fingerprint: 'df34092a', marks: [[4,0],[6,0]] },
        41: { fingerprint: 'c385f361', marks: [[11,2],[13,0],[14,0],[21,0],[23,1],[36,0],[38,2],[40,2],[44,0],[45,0],[46,0],[47,0]] },
    },
    // Maguen Avot 4.24, benedictions-apres-repas, captures 009-018.
    'birkhot-hanehenin': {
        12: { fingerprint: 'e5c15bee', marks: [[9,0],[14,0]] },
        2: { fingerprint: 'fd522c48', marks: [[8,0]] },
        4: { fingerprint: 'c73e94f2', marks: [[7,0]] },
        6: { fingerprint: 'f68931e0', marks: [[7,0]] },
        8: { fingerprint: 'e8f06bc9', marks: [[7,0]] },
    },
    // Maguen Avot 4.24, Havdala-0005–0007 : signes distinctifs vérifiés.
    // L’ordre des extraits d’entrée et la vocalisation de « la’amim » diffèrent.
    'chabbat-havdala': {
        9: { fingerprint: 'c73e94f2', marks: [[7,0]] },
        11: { fingerprint: '2407709c', marks: [[10,0]] },
        13: { fingerprint: 'a7d5a846', marks: [[7,0]] },
        14: { fingerprint: 'd8ee8ab7', marks: [[9,0],[12,0],[19,0],[20,0],[28,0]] },
        4: { fingerprint: 'd4ab24cc', marks: [[3,1]] },
        2: { fingerprint: '27c3f8ec', marks: [[1,0],[4,0],[5,0]] },
        3: { fingerprint: 'a6c551a6', marks: [[0,1],[1,1],[3,0],[4,0]] },
        7: { fingerprint: '46594342', marks: [[2,0],[8,0],[11,0],[12,0],[16,0],[17,0],[18,0],[19,0],[19,1],[24,0],[33,0],[33,1],[34,0],[50,0],[54,0],[57,0],[58,0],[64,0],[66,0]] },
    },

    // Maguen Avot 4.24, Havdala-0001–0002 : piyout avant la Havdala.
    // Les variantes de voyelles et les points trop fins ne sont pas projetés.
    'chabbat-avant-havdala': {
        3: { fingerprint: '45103b52', marks: [[3,0],[10,0],[15,0]] },
        4: { fingerprint: '2f2081a2', marks: [[2,0],[10,0],[12,0],[15,0]] },
        5: { fingerprint: '9f709a9e', marks: [[7,0]] },
        6: { fingerprint: '98d6efd5', marks: [[3,0],[8,0],[12,0],[15,0]] },
        7: { fingerprint: 'a869df07', marks: [[3,0],[8,0]] },
        8: { fingerprint: 'f7d36bdf', marks: [[2,0],[9,0],[14,0]] },
        9: { fingerprint: '40211683', marks: [[5,0],[11,0],[12,1]] },
        10: { fingerprint: '717ddc9a', marks: [[4,0],[4,2],[5,0],[7,0],[9,0],[9,2]] },
        11: { fingerprint: '64caf1a8', marks: [[3,0],[11,0],[16,0]] },
        12: { fingerprint: '7902e7c9', marks: [[10,0],[14,0]] },
        13: { fingerprint: '091db8a1', marks: [[13,0],[14,0],[19,0]] },
        // Havdala-0003–0004 : Cha’aré et les versets qui suivent.
        16: { fingerprint: '301b4941', marks: [[3,0],[12,0],[31,0],[43,0],[47,0],[51,0],[56,0],[62,0],[63,0],[71,0],[73,0],[75,0]] },
        17: { fingerprint: 'a5e0969f', marks: [[0,0],[5,0],[10,0],[10,2],[11,1],[12,0],[16,0],[20,0],[22,0],[25,0],[30,0],[32,0],[38,0],[41,0],[43,0],[46,0],[57,0],[60,0],[63,0],[65,0]] },
        15: { fingerprint: '8b072b3c', marks: [[3,0],[5,1],[11,0],[15,0],[20,1],[23,0],[25,1],[26,0],[35,0],[38,0],[39,0],[45,0],[54,0],[55,0],[56,0],[57,0],[60,0],[63,0],[82,0],[85,0],[86,0],[90,0],[91,0],[94,0],[97,0],[122,0],[125,0],[128,0],[133,1],[137,0],[139,1],[141,0]] },
        19: { fingerprint: '4b5366d5', marks: [[6,0],[7,0],[9,1],[12,1],[14,0],[22,0],[26,0],[29,0],[35,0],[40,2],[41,0],[43,0]] },
        20: { fingerprint: 'f3ab0114', marks: [[4,1],[11,1],[14,0],[15,0],[16,0],[17,0],[19,0],[20,0],[25,0],[31,0],[38,0],[39,0],[42,2]] },
        22: { fingerprint: 'f3ba0be0', marks: [[5,0],[7,0]] },
        23: { fingerprint: '67be2c61', marks: [[1,0],[4,1],[5,0],[7,0],[8,0],[20,0],[25,0]] },
        24: { fingerprint: 'fa974683', marks: [[12,0],[15,0],[16,0]] },
    },

    'hanouka-allumage': {
        2: { fingerprint: 'f87c8b5d', marks: [[0,0],[3,0],[10,0],[24,0],[25,0],[26,0],[32,0],[37,0],[38,2],[46,1],[48,0],[51,0],[56,0],[56,3],[57,0],[58,0],[59,2],[60,0],[61,0],[63,0],[68,0],[69,0]] },
        3: { fingerprint: '6372c330', marks: [[7,1],[8,0],[9,0],[10,0]] },
        4: { fingerprint: '2fbcb2db', marks: [[11,1]] },
        6: { fingerprint: '9b05b732', marks: [[7,0],[7,2],[8,0],[9,1]] },
        8: { fingerprint: 'ed96c1cb', marks: [[6,0],[8,0],[9,1],[10,0],[11,1],[12,0],[14,0],[20,1],[23,0],[25,1],[26,0],[27,0],[28,0],[34,0],[36,0],[37,0],[42,0],[43,0],[47,0],[48,2],[49,0],[50,0]] },
        9: { fingerprint: '078548fb', marks: [[4,0],[9,0],[11,1],[21,0],[24,2],[26,1],[29,0],[30,0],[34,0],[40,0],[44,0],[47,0],[49,4],[51,0],[51,2],[60,0],[65,0],[66,0],[69,3],[73,0],[75,0],[81,2],[82,0],[86,1],[86,3],[88,0],[89,0],[91,0],[95,0]] }
    },
    'hanouka-maoz-tsour': {
        1: { fingerprint: 'a7592a44', marks: [[2,0],[3,0],[5,0],[8,0],[9,0],[11,0],[12,0],[16,1],[19,0]] },
        2: { fingerprint: 'b669fa8c', marks: [[1,1],[3,0],[7,1],[8,0],[9,0],[13,1],[16,1],[19,0],[21,1],[22,0]] },
        3: { fingerprint: '3c0e2cb5', marks: [[0,0],[3,0],[9,0],[13,0],[20,0],[21,0]] },
        4: { fingerprint: '8cdeacb0', marks: [[0,0],[2,0],[6,1],[7,0],[9,0],[11,0],[14,0],[16,0],[17,0],[21,0]] },
        5: { fingerprint: '38a3f760', marks: [[0,0],[1,2],[6,2],[9,0],[9,2],[11,1],[17,0],[19,0],[20,0],[21,1]] },
        6: { fingerprint: '07e486e4', marks: [[1,0],[3,0],[6,0],[11,1],[13,1],[16,0],[20,0],[22,0]] }
    },
    // Maguen Avot 4.24, Roch ‘Hodech → Moussaf, vues 000 à 013 ; variantes et insertion saisonnière non reportées si doute. Le texte en place
    // et ses variantes restent inchangés; les signes ambigus sont omis.
    'rh-hallel': SD_MAGUEN_HALLEL_MARKS,
    'hm-hallel': SD_MAGUEN_HALLEL_MARKS, // texte vocalisé et ponctuation rigoureusement identiques
    'rh-moussaf': {
        3: { fingerprint: '2a9b72fc', marks: [[15,0],[23,0],[29,0],[30,0],[31,0],[32,0]] },
        5: { fingerprint: 'd9a4f6a3', marks: [] },
        6: { fingerprint: 'a39d2f8c', marks: [[0,0],[2,0],[3,0],[5,0],[8,2],[9,0],[20,0],[28,0],[29,0],[31,0],[36,0]] },
        8: { fingerprint: 'c45da952', marks: [[2,0],[8,0],[8,2],[14,0],[16,0],[22,0],[26,0],[31,0],[32,0],[35,0],[36,0],[37,0],[38,0],[40,0],[42,1],[44,0],[44,2],[49,0],[52,0]] },
        9: { fingerprint: '382c8e24', marks: [[2,0],[5,0],[5,1],[7,0],[7,2]] },
        10: { fingerprint: '9023c4cc', marks: [[2,0],[4,0],[6,0],[6,1],[7,2],[10,0],[15,0],[18,0],[20,0],[26,0],[28,0],[36,0],[42,0],[46,0]] },
        11: { fingerprint: 'bea3f2ea', marks: [[0,0],[2,1],[8,0],[9,0],[10,0],[12,0],[16,0],[16,2],[19,0],[21,0],[29,0],[30,0],[31,0],[32,0],[33,0],[34,0],[37,0],[39,0]] },
        12: { fingerprint: '34b2397f', marks: [[0,1],[6,0],[8,0],[9,0],[11,0],[12,0],[15,0],[17,0],[19,0],[25,0],[27,0],[28,0],[30,0],[32,0]] },
        13: { fingerprint: '1a647069', marks: [[8,0],[9,0],[10,0],[14,0],[16,0],[21,0],[28,0],[34,1],[36,0],[38,0],[41,0],[41,2],[43,1],[46,0],[54,0],[56,0]] },
        14: { fingerprint: 'daf447bc', marks: [[0,0],[3,0],[3,2],[6,0],[7,0],[11,0],[14,0],[15,0],[16,0],[17,0],[19,0],[24,0],[25,0],[29,0],[30,0],[32,0],[32,3],[33,0],[34,0],[39,0],[40,0]] },
        // Bimé Mattityahou : même prière et ponctuation que le relevé Maguen Avot de Chaharit, sans les deux mots de rubrique.
        20: { fingerprint: '29a5a3a8', marks: SD_WEEKDAY_MARKS['chacharit-amida'][48].marks.map(([word, letter]) => [word - 2, letter]) },
        21: { fingerprint: '86cf3d68', marks: [[0,0],[3,0],[4,0],[8,0],[10,0],[10,1],[14,3],[15,3],[20,0],[24,0],[25,0],[40,0]] },
        23: { fingerprint: '1cbe6e79', marks: [] },
        28: { fingerprint: 'de898965', marks: [] },
        33: { fingerprint: 'ae846463', marks: [] },
        35: { fingerprint: '361704d0', marks: [[7,0],[8,0],[10,0],[11,0],[14,2],[17,0],[18,0],[21,0],[28,0],[32,0],[33,0],[34,0],[35,0],[36,0],[37,0],[37,2],[41,1],[43,0],[45,0],[49,1]] },
        40: { fingerprint: '7825d269', marks: [[4,0],[8,0],[9,0],[12,0]] },
        // Yéhi chem : les 29 mots de prière sont identiques au relevé de Minha
        // (Maguen Avot 4.24, Minha-0038). Seule la consigne finale est absente.
        43: { fingerprint: '80373228', marks: SD_SERVICE_DIRECT_MARKS['minha-amida'][106].marks.filter(([word]) => word < 29) },
    }
};

const SD_EXACT_SIDDUR_REPEAT_MARKS = sdBuildExactSiddurRepeatMarks();

// =========================================================================
// === CHOVAVIM : LA LIGNE DE L'ACCUEIL ET SA FICHE ===
// =========================================================================
// Pendant les Chovavim, l'onglet Aujourd'hui montre une ligne fine qui ouvre une fiche : le nom, le sens, les choses bien à faire et le jeûne.
// La période vient de js/chovavimCore.js ; le panneau est celui des lecteurs (js/app/reader-sheet.js, #chov-sheet dans index.html).
// À RELIRE PAR UN RAV : les textes du bloc "chov" de ui/fr.json.

const CHOV_DEEDS = ['study', 'tsedaka', 'speech', 'resolve', 'tehilim'];

// La période au jour de l'accueil, ou null.
function chovToday(day) {
    try {
        const date = new Date(day.civil.year, day.civil.month - 1, day.civil.day);
        const indices = TorahCore.parashaForDate(null, date, day.israel);
        if (!indices || !indices.length) return null;
        return ChovavimCore.state({ parasha: indices[0], leap: HebrewCalendarCore.hebrewFromFixed(day.fixed).leap, fixed: day.fixed, weekday: date.getDay() });
    } catch (e) { return null; }
}

function homeChovavim(content, day) {
    const s = chovToday(day);
    if (!s) return;
    const par = homeParashaName(day);
    const row = hButton('home-chov', () => openChovavim(day, s, row));
    const arrow = hEl('span', 'home-chov-arrow', '›');
    arrow.setAttribute('aria-hidden', 'true');
    row.append(hEl('strong', '', t('chov.title')), hEl('span', 'home-chov-week', par ? t('chov.week', { name: par.name }) : ''), arrow);
    content.appendChild(row);
}

function openChovavim(day, s, opener) {
    const body = document.getElementById('chov-sheet-body');
    if (!body) return;
    body.textContent = '';
    document.getElementById('chov-sheet-title').textContent = t('chov.sheet_title');
    const he = hEl('p', 'chov-he', 'שׁוֹבָבִי״ם');
    he.lang = 'he';
    he.dir = 'rtl';
    // Le dernier Chabbat de la période, au calendrier civil.
    const civil = new Date(day.civil.year, day.civil.month - 1, day.civil.day + (s.end - day.fixed));
    const date = new Intl.DateTimeFormat(uiLocale(), { day: 'numeric', month: 'long' }).format(civil);
    body.append(he, hEl('p', 'chov-until', t(s.last > 17 ? 'chov.until_leap' : 'chov.until', { date: date })));
    const part = (label, text) => body.append(hEl('h4', 'reader-sheet-label', t(label)), hEl('p', '', t(text)));
    part('chov.name_label', s.last > 17 ? 'chov.name_leap' : 'chov.name_text');
    part('chov.sense_label', 'chov.sense_text');
    body.appendChild(hEl('h4', 'reader-sheet-label', t('chov.deeds_label')));
    const list = hEl('ul', 'chov-deeds');
    CHOV_DEEDS.forEach(id => list.appendChild(hEl('li', '', t('chov.deed_' + id))));
    body.appendChild(list);
    part('chov.fast_label', 'chov.fast_text');
    const psalms = hButton('action-btn-wide', () => { readerSheetClose('chov-sheet', true); openTehilim('screen-main'); });
    psalms.textContent = t('chov.tehilim');
    body.appendChild(psalms);
    readerSheetOpen('chov-sheet', opener);
}

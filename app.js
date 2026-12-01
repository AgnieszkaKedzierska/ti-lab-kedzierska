const przycisk = document.querySelector('.menu-toggle');
const menu = document.querySelector('.menu');

przycisk.addEventListener('click', function () {
    const otwarte = menu.classList.toggle('menu--open');
    przycisk.setAttribute('aria-expanded', String(otwarte));
});

const statusInfo = document.getElementById('status');
const cennikTbody = document.getElementById('cennik-tbody');

function pokazTabele(uslugi) {
    const fragment = document.createDocumentFragment();

    uslugi.forEach(function (usluga) {
        const tr = document.createElement('tr');

        const tdNazwa = document.createElement('td');
        tdNazwa.textContent = usluga.nazwa;

        const tdCena = document.createElement('td');
        tdCena.className = 'num';
        tdCena.textContent = usluga.cena + ' zł';

        tr.append(tdNazwa, tdCena);
        fragment.append(tr);
    });

    cennikTbody.replaceChildren(fragment);
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const poleMax = document.getElementById('max');
const wykres = document.getElementById('wykres');

function rysujWykres(uslugi) {
    wykres.replaceChildren();

    const wysokosc = Math.max(50, uslugi.length * 45 + 20);
    wykres.setAttribute('viewBox', `0 0 650 ${wysokosc}`);

    const najwieksza = Math.max(
        1,
        ...uslugi.map(u => Number(u.popularnosc))
    );

    uslugi.forEach(function (usluga, i) {
        const y = i * 45;

        const nazwa = document.createElementNS(SVG_NS, 'text');
        nazwa.setAttribute('x', 10);
        nazwa.setAttribute('y', y + 30);
        nazwa.textContent = usluga.nazwa;

        const pasek = document.createElementNS(SVG_NS, 'rect');
        pasek.setAttribute('x', 260);
        pasek.setAttribute('y', y + 10);
        pasek.setAttribute(
            'width',
            Number(usluga.popularnosc) / najwieksza * 260
        );
        pasek.setAttribute('height', 30);
        pasek.setAttribute('rx', 4);
        pasek.setAttribute('fill', '#1a0c53');

        const wartosc = document.createElementNS(SVG_NS, 'text');
        wartosc.setAttribute(
            'x',
            270 + Number(usluga.popularnosc) / najwieksza * 260
        );
        wartosc.setAttribute('y', y + 30);
        wartosc.textContent = usluga.popularnosc;

        wykres.append(nazwa, pasek, wartosc);
    });
}

async function wczytajUslugi(max = '') {
    try {
        const adres = max === ''
            ? 'api.php'
            : 'api.php?max=' + encodeURIComponent(max);

        const odpowiedz = await fetch(adres);

        if (!odpowiedz.ok) {
            throw new Error('HTTP ' + odpowiedz.status);
        }

        const uslugi = await odpowiedz.json();

        pokazTabele(uslugi);
        rysujWykres(uslugi);

        statusInfo.textContent = '';

    } catch (blad) {
        statusInfo.textContent = 'Nie udało się wczytać cennika.';
        console.error(blad);
    }
}

if (statusInfo && cennikTbody && poleMax && wykres) {
    let opoznienie;

    poleMax.addEventListener('input', function () {
        clearTimeout(opoznienie);

        opoznienie = setTimeout(function () {
            wczytajUslugi(poleMax.value.trim());
        }, 300);
    });

    wczytajUslugi();
}
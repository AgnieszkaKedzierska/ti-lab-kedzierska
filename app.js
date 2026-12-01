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

async function wczytajUslugi() {
    try {
        const odpowiedz = await fetch('api.php');

        if (!odpowiedz.ok) {
            throw new Error('HTTP ' + odpowiedz.status);
        }

        const uslugi = await odpowiedz.json();

        pokazTabele(uslugi);
        statusInfo.textContent = '';

    } catch (blad) {
        statusInfo.textContent = 'Nie udało się wczytać cennika.';
        console.error(blad);
    }
}

if (statusInfo && cennikTbody) {
    wczytajUslugi();
}
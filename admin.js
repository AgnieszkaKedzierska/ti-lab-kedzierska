const formularzDodaj = document.getElementById('formularz-dodaj');
const listaUslug = document.getElementById('lista-uslug');
const statusAdmin = document.getElementById('status-admin');

function pokazKomunikat(tresc, typ) {
    statusAdmin.className = 'alert alert-' + typ;
    statusAdmin.textContent = tresc;
}

function dodajWiersz(usluga) {
    const tr = document.createElement('tr');

    const tdNazwa = document.createElement('td');
    tdNazwa.textContent = usluga.nazwa;

    const tdCena = document.createElement('td');
    tdCena.textContent = usluga.cena + ' zł';

    const tdAkcje = document.createElement('td');

    const formularzUsun = document.createElement('form');
    formularzUsun.method = 'post';
    formularzUsun.className = 'd-inline';

    const akcja = document.createElement('input');
    akcja.type = 'hidden';
    akcja.name = 'akcja';
    akcja.value = 'usun';

    const id = document.createElement('input');
    id.type = 'hidden';
    id.name = 'id';
    id.value = usluga.id;

    const przycisk = document.createElement('button');
    przycisk.type = 'submit';
    przycisk.className = 'btn btn-sm btn-outline-danger';
    przycisk.textContent = 'Usuń';

    formularzUsun.append(akcja, id, przycisk);
    tdAkcje.append(formularzUsun);

    tr.append(tdNazwa, tdCena, tdAkcje);

    listaUslug.append(tr);
}

if (formularzDodaj && listaUslug && statusAdmin) {
    formularzDodaj.addEventListener('submit', async function (event) {
        event.preventDefault();

        const nazwa = formularzDodaj.elements['nazwa'].value.trim();
        const cena = Number(formularzDodaj.elements['cena'].value);

        try {
            const odpowiedz = await fetch('api.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ nazwa, cena })
            });

            const dane = await odpowiedz.json();

            if (odpowiedz.status !== 201) {
                throw new Error(dane.blad || 'Nie udało się dodać usługi.');
            }

            dodajWiersz(dane);
            formularzDodaj.reset();

            pokazKomunikat('Usługa dodana.', 'success');

        } catch (blad) {
            pokazKomunikat(blad.message, 'danger');
        }
    });
}


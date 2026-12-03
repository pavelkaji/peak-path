'use strict';

/* =====================================================
   PeakPath – hlavní skript
   Načítá se na všech stránkách. Každá část nejdřív zkontroluje,
   jestli na stránce existuje příslušný prvek, a jen pak se spustí.
   ===================================================== */


/* -----------------------------------------------------
   1) Galerie – jeden společný Modal pro všechny fotky
   ----------------------------------------------------- */

const galleryModal = document.getElementById('galleryModal');

if (galleryModal) {
    // Bootstrap spustí událost "show.bs.modal" těsně před otevřením modalu.
    // event.relatedTarget je dlaždice (tlačítko), na kterou uživatel klikl.
    galleryModal.addEventListener('show.bs.modal', function (event) {
        const tile = event.relatedTarget;
        if (!tile) {
            return;
        }

        const tileImage = tile.querySelector('img');
        const modalImage = document.getElementById('galleryModalImage');

        // údaje bereme z data-* atributů dlaždice
        modalImage.src = tile.dataset.img;
        modalImage.alt = tileImage.alt;
        document.getElementById('galleryModalTitle').textContent = tile.dataset.title;
        document.getElementById('galleryModalDescription').textContent = tile.dataset.description;
        document.getElementById('galleryModalCredit').textContent = tile.dataset.credit;
    });
}


/* -----------------------------------------------------
   2) Výbava – tlačítko pro zrušení zaškrtnutí checklistu
   ----------------------------------------------------- */

const resetChecklistButton = document.getElementById('resetChecklist');

if (resetChecklistButton) {
    resetChecklistButton.addEventListener('click', function () {
        const checkboxes = document.querySelectorAll('.checklist-item input[type="checkbox"]');

        checkboxes.forEach(function (checkbox) {
            checkbox.checked = false;
        });
    });
}


/* -----------------------------------------------------
   3) Kontakt – plánovač výletu
      kontrola formuláře + ukládání do localStorage
   ----------------------------------------------------- */

const form = document.getElementById('tripPlanForm');

if (form) {
    // pod tímto klíčem jsou plány uložené v prohlížeči
    const STORAGE_KEY = 'peakpath_trip_plans_v1';

    const distanceInput = document.getElementById('tripDistance');
    const distanceOutput = document.getElementById('distanceValue');
    const savedPlansBox = document.getElementById('savedPlans');
    const saveToast = document.getElementById('saveToast');


    // Načte uložené plány. localStorage umí ukládat jen text,
    // proto je pole plánů uložené jako JSON a tady ho převedeme zpět.
    // Když prohlížeč ukládání nepovolí, funkce vrátí null.
    function loadPlans() {
        try {
            const savedText = localStorage.getItem(STORAGE_KEY);

            if (savedText === null) {
                return [];
            }
            return JSON.parse(savedText);
        } catch (error) {
            return null;
        }
    }


    // Uloží celé pole plánů jako JSON text. Vrací true, když se uložení povedlo.
    function savePlans(plans) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
            return true;
        } catch (error) {
            return false;
        }
    }


    // Vytvoří jeden řádek v seznamu uložených plánů (text + tlačítko Smazat).
    function createPlanItem(plan) {
        const item = document.createElement('div');
        item.className = 'saved-plan-item d-flex justify-content-between align-items-start gap-2';

        const info = document.createElement('div');

        const title = document.createElement('strong');
        title.textContent = plan.country + ' · ' + plan.date;

        const details = document.createElement('small');
        details.textContent = plan.difficulty + ' · ' + plan.people + ' os. · ' + plan.distance + ' km';

        info.append(title, details);

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'btn btn-sm btn-outline-danger';
        deleteButton.textContent = 'Smazat';
        deleteButton.setAttribute('aria-label', 'Smazat plán: ' + plan.country + ' ' + plan.date);
        deleteButton.addEventListener('click', function () {
            deletePlan(plan.id);
        });

        item.append(info, deleteButton);
        return item;
    }


    // Vypíše všechny uložené plány do panelu "Moje uložené plány".
    function showSavedPlans() {
        const savedPlans = loadPlans();

        savedPlansBox.replaceChildren(); // smaže starý obsah panelu

        if (savedPlans === null) {
            savedPlansBox.textContent = 'Prohlížeč nedovoluje místní ukládání. Zkus stránku otevřít přes běžné webové hostování.';
            return;
        }

        if (savedPlans.length === 0) {
            savedPlansBox.textContent = 'Zatím tu nemáš žádný uložený plán.';
            return;
        }

        // nejnovější plán chceme mít nahoře
        const newestFirst = savedPlans.slice().reverse();

        newestFirst.forEach(function (plan) {
            savedPlansBox.append(createPlanItem(plan));
        });
    }


    // Smaže plán podle jeho id a seznam znovu vykreslí.
    function deletePlan(planId) {
        const savedPlans = loadPlans() || [];

        const remainingPlans = savedPlans.filter(function (plan) {
            return plan.id !== planId;
        });

        savePlans(remainingPlans);
        showSavedPlans();
    }


    // Posuvník délky trasy – vedle něj se ukazuje aktuální hodnota v km.
    function updateDistanceLabel() {
        distanceOutput.textContent = distanceInput.value + ' km';
    }

    distanceInput.addEventListener('input', updateDistanceLabel);


    // Tlačítko "Vymazat formulář" (type="reset")
    form.addEventListener('reset', function () {
        form.classList.remove('was-validated');

        // prohlížeč vrátí výchozí hodnoty až po této události, proto setTimeout
        setTimeout(updateDistanceLabel, 0);
    });


    // Tlačítko "Uložit plán" (type="submit")
    form.addEventListener('submit', function (event) {
        event.preventDefault(); // formulář se nikam neodesílá, stránka se nenačte znovu

        // třída was-validated zapne Bootstrap styly (červená / zelená pole)
        form.classList.add('was-validated');

        // checkValidity() zkontroluje required, type="email", min, max...
        if (!form.checkValidity()) {
            return;
        }

        const formData = new FormData(form);

        const tripData = {
            id: Date.now(), // unikátní číslo podle aktuálního času
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            date: formData.get('date'),
            people: formData.get('people'),
            country: formData.get('country'),
            difficulty: formData.get('difficulty'),
            budget: formData.get('budget'),
            transport: formData.get('transport'),
            interests: formData.getAll('interests'), // checkboxů může být víc
            distance: formData.get('distance'),
            notes: formData.get('notes')
        };

        const savedPlans = loadPlans() || [];
        savedPlans.push(tripData);

        if (savePlans(savedPlans)) {
            showSavedPlans();
            bootstrap.Toast.getOrCreateInstance(saveToast, { delay: 4000 }).show();
            form.reset();
        } else {
            savedPlansBox.textContent = 'Plán se nepodařilo uložit. Zkontroluj nastavení úložiště prohlížeče.';
        }
    });


    // po načtení stránky hned ukážeme dříve uložené plány
    showSavedPlans();
}

'use strict';

/* =====================================================
   Tabulka tras – DataTables 2 s Bootstrap 5 vzhledem
   Skript se načítá jen na stránce trasy.html,
   až po jQuery, dataTables.js a dataTables.bootstrap5.js.
   ===================================================== */

document.addEventListener('DOMContentLoaded', function () {
    const tableElement = document.getElementById('routesTable');

    if (!tableElement) {
        return;
    }

    // Z obyčejné HTML tabulky udělá interaktivní tabulku
    // s vyhledáváním, řazením a stránkováním.
    const routesTable = new DataTable('#routesTable', {
        pageLength: 10,           // kolik řádků se ukáže na jedné stránce
        lengthMenu: [10, 25, 50], // nabídka "Zobrazit X tras"
        order: [[0, 'asc']],      // výchozí řazení: 1. sloupec (název) od A do Z

        // české texty ovládacích prvků
        language: {
            emptyTable: 'Tabulka neobsahuje žádné trasy.',
            info: 'Zobrazeno _START_ až _END_ z _TOTAL_ tras',
            infoEmpty: 'Žádné trasy k zobrazení',
            infoFiltered: '(filtrováno z celkem _MAX_ tras)',
            lengthMenu: 'Zobrazit _MENU_ tras',
            loadingRecords: 'Načítání…',
            processing: 'Zpracování…',
            search: 'Vyhledat:',
            zeroRecords: 'Žádná trasa neodpovídá hledání.',
            paginate: {
                first: 'První',
                last: 'Poslední',
                next: 'Další',
                previous: 'Předchozí'
            },
            aria: {
                orderable: 'Seřadit podle tohoto sloupce',
                orderableReverse: 'Opačné řazení'
            }
        }
    });

    // Odkaz typu trasy.html?trasa=Kľak rovnou vyplní vyhledávání v tabulce.
    const urlParams = new URLSearchParams(window.location.search);
    const searchedRoute = urlParams.get('trasa');

    if (searchedRoute) {
        routesTable.search(searchedRoute).draw();
    }
});

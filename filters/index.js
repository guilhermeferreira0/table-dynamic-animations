/**
 * FilterManager: Gerencia a criação, exibição e comportamento dos filtros da tabela
 */
class FilterManager {
    constructor(tableSelector, containerSelector, toggleBtnSelector) {
        this.table = document.querySelector(tableSelector);
        this.container = document.querySelector(containerSelector);
        this.toggleBtn = document.querySelector(toggleBtnSelector);

        if (!this.table || !this.container || !this.toggleBtn) {
            console.warn('FilterManager: Elementos necessários não encontrados.');
            return;
        }

        this.firstTheadTr = this.table.querySelectorAll('thead tr')[0];
        this.secondTheadTr = this.table.querySelectorAll('thead tr')[1];
        this.groups = {};
        this.init();
    }

    /** Inicializa os filtros e eventos */
    init() {
        this.initFilterHeads();
        this.initFilterContent();
        this.initToggleButton();
    }

    /** Cria as abas de grupos de filtro */
    initFilterHeads() {
        const filterHead = document.createElement('div');
        filterHead.classList.add('filter-head');
        filterHead.innerHTML = `<ul class="tabs"></ul>`;
        const tabs = filterHead.querySelector('.tabs');

        this.firstTheadTr.querySelectorAll('th').forEach(th => {
            if (!th.classList.contains('filter-hidden')) {
                const li = this.createFilterItem(th, tabs);
                if (li) tabs.appendChild(li);
            }
        });

        this.container.appendChild(filterHead);
    }

    /** Cria cada item de filtro como <li> clicável */
    createFilterItem(th, tabs) {
        const li = document.createElement('li');
        const groupClass = [...th.classList].find(c => c.startsWith('filter-group'));
        if (!groupClass) return null;

        li.classList.add(groupClass);
        li.style.cursor = 'pointer';
        li.textContent = th.textContent.trim();

        li.addEventListener('click', () => this.onClickGroup(li, groupClass, tabs));
        return li;
    }

    /** Evento de clique em uma aba de filtro */
    onClickGroup(li, groupClass, tabs) {
        tabs.querySelectorAll('li').forEach(item => item.classList.remove('active'));
        li.classList.add('active');
        this.showFilterContent(groupClass);
    }

    /** Inicializa o conteúdo dos filtros (checkboxes por coluna) */
    initFilterContent() {
        const filterContent = document.createElement('div');
        filterContent.classList.add('filter-content');
        this.container.appendChild(filterContent);

        const headThs = [...this.secondTheadTr.querySelectorAll("th")]
            .filter(th => !th.classList.contains("filter-hidden"));

        headThs.forEach((th, idx) => {
            const groupClass = [...th.classList].find(c => c.startsWith('filter-group'));
            if (!groupClass) return;

            const colId = `col-${groupClass}-${idx}`;
            th.dataset.colId = colId;

            if (groupClass === "filter-group-3") th.classList.add('hidden');

            if (!this.groups[groupClass]) this.groups[groupClass] = [];
            this.groups[groupClass].push({ th, colId });
        });

        this.propagateColIdToBody(headThs);
        this.createFilterUI(filterContent);
    }

    /** Propaga o colId para as células do corpo da tabela */
    propagateColIdToBody(headThs) {
        this.table.querySelectorAll("tbody tr").forEach(row => {
            const visibleCells = [...row.querySelectorAll("td")]
                .filter(td => !td.classList.contains("filter-hidden"));

            visibleCells.forEach((td, idx) => {
                const headTh = headThs[idx];
                if (headTh?.dataset.colId) {
                    td.dataset.colId = headTh.dataset.colId;
                    if ([...headTh.classList].includes('filter-group-3')) td.classList.add('hidden');
                }
            });
        });
    }

    /** Cria a interface visual dos filtros com checkboxes */
    createFilterUI(filterContent) {
        Object.entries(this.groups).forEach(([groupClass, cols]) => {
            const groupDiv = document.createElement('div');
            groupDiv.classList.add('group-panel', groupClass, 'hidden');

            const title = document.createElement('h4');
            title.textContent = `Filtros: ${groupClass}`;
            groupDiv.appendChild(title);

            cols.forEach(({ th, colId }) => {
                const wrapper = document.createElement('label');
                const checkbox = document.createElement('input');
                
                checkbox.id = 'input-' + th.textContent.replace(' ', '-').toLowerCase()
                checkbox.type = "checkbox";
                checkbox.checked = !th.classList.contains('hidden');
                checkbox.dataset.colId = colId;

                wrapper.appendChild(checkbox);
                wrapper.append(` ${th.textContent.trim()}`);
                groupDiv.appendChild(wrapper);

                checkbox.addEventListener('change', e => this.toggleColumnVisibility(colId, e.target.checked));
            });

            filterContent.appendChild(groupDiv);
        });
    }

    /** Mostra o grupo de filtros selecionado */
    showFilterContent(groupClass) {
        this.container.querySelectorAll('.filter-content .group-panel').forEach(panel => {
            panel.classList.toggle('hidden', !panel.classList.contains(groupClass));
        });
    }

    /** Alterna a visibilidade de uma coluna */
    toggleColumnVisibility(colId, visible) {
        this.table.querySelectorAll(`[data-col-id="${colId}"]`)
            .forEach(cell => cell.classList.toggle('hidden', !visible));
        this.updateColspan();
    }

    /** Atualiza o colspan das colunas do cabeçalho */
    updateColspan() {
        this.firstTheadTr.querySelectorAll('th').forEach(groupTh => {
            const groupClass = [...groupTh.classList].find(c => c.startsWith('filter-group'));
            if (!groupClass) return;

            const visibleCols = [...this.secondTheadTr.querySelectorAll('th')]
                .filter(th => th.classList.contains(groupClass) && !th.classList.contains('hidden'));

            if (visibleCols.length === 0) {
                groupTh.classList.add('hidden');
            } else {
                groupTh.classList.remove('hidden');
                groupTh.colSpan = visibleCols.length;
            }
        });
    }

    initToggleButton() {
        this.toggleBtn.addEventListener('click', () => {
            this.container.classList.toggle('hidden');
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new FilterManager('table', '#filter-container', '#filter-btn');
});
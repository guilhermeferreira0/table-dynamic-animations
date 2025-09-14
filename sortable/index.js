class SortableTable {
  constructor(tableElement) {
    this.table = tableElement;
    this.tbody = this.table.querySelector('tbody');
    this.thead = this.table.querySelector('thead');
    this.rows = Array.from(this.tbody.querySelectorAll('tr'));
    this.headers = Array.from(this.thead.querySelectorAll('tr:nth-child(2) th'));
    this.rowHeight = this.rows[0]?.offsetHeight || 0;

    this.init();
  }

  init() {
    this.headers.forEach((th, index) => {
      let targetTh = th;
      let realIndex = index;

      if (getComputedStyle(th).display === "none" && th.classList.length > 0) {
        const filterClass = [...th.classList].find(c => c.startsWith('filter-group'));
        const visibleTh = this.thead.querySelector(
          `tr:nth-child(1) th.${filterClass}:not([style*="display: none"])`
        );

        if (visibleTh) {
          targetTh = visibleTh;
          realIndex = this.headers.findIndex(h => h.classList.contains(filterClass));
        }
      }

      targetTh.dataset.column = realIndex;

      const btns = document.createElement('div');
      btns.className = 'btns';

      btns.append(
        this.createButton('asc', '', () => this.sortColumn(realIndex, true)),
        this.createButton('desc', '', () => this.sortColumn(realIndex, false))
      );

      targetTh.appendChild(btns);
    });

    this.setupInitialPositions();
  }

  createButton(type, text, onClick) {
    const btn = document.createElement('button');
    btn.className = `btn ${type}`;
    btn.textContent = text;
    btn.addEventListener('click', onClick);
    return btn;
  }

  setupInitialPositions() {
    this.rows.forEach((row, index) => {
      row.style.position = 'absolute';
      row.style.top = `${index * this.rowHeight}px`;
      row.dataset.index = index;
    });

    this.tbody.style.position = 'relative';
    this.tbody.style.height = `${this.rows.length * this.rowHeight}px`;
  }

  sortColumn(columnIndex, ascending) {
    this.table.querySelectorAll('.btn').forEach(btn => btn.classList.remove('active'));

    const th = this.table.querySelector(`th[data-column="${columnIndex}"]`);
    th?.querySelector(ascending ? '.asc' : '.desc')?.classList.add('active');

    const sortedRows = [...this.rows].sort((rowA, rowB) => {
      const cellA = rowA.cells[columnIndex].textContent.trim();
      const cellB = rowB.cells[columnIndex].textContent.trim();

      if (cellA.includes('/') && cellB.includes('/')) {
        const numA = parseInt(cellA.split('/')[0]);
        const numB = parseInt(cellB.split('/')[0]);
        return ascending ? numA - numB : numB - numA;
      }

      const isNumericA = !isNaN(cellA.replace(',', '.'));
      const isNumericB = !isNaN(cellB.replace(',', '.'));

      if (isNumericA && isNumericB) {
        const numA = parseFloat(cellA.replace(',', '.'));
        const numB = parseFloat(cellB.replace(',', '.'));
        return ascending ? numA - numB : numB - numA;
      }

      return ascending ? cellA.localeCompare(cellB) : cellB.localeCompare(cellA);
    });

    this.animateRows(sortedRows);
  }

  animateRows(sortedRows) {
    sortedRows.forEach((row, newIndex) => {
      const currentIndex = parseInt(row.dataset.index);
      const translateY = (newIndex - currentIndex) * this.rowHeight;

      row.style.transition = 'transform 0.6s ease-in-out';
      row.style.transform = `translateY(${translateY}px)`;
      row.dataset.index = newIndex;
    });

    setTimeout(() => {
      sortedRows.forEach(row => {
        row.style.transition = '';
        row.style.transform = '';
        row.style.top = `${row.dataset.index * this.rowHeight}px`;
        this.tbody.appendChild(row);
      });
    }, 600);
  }

  static hiddenButtons() {
    document.querySelectorAll('.btn').forEach(el => (el.style.display = 'none'));
  }

  static showButtons() {
    document.querySelectorAll('.btn').forEach(el => (el.style.display = 'inline-block'));
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new SortableTable(document.querySelector('.sort-table'));

  SortableTable.hiddenButtons();

  setTimeout(() => {
    SortableTable.showButtons()
  }, 1000)
});

export default async function decorate(block) {
  const link = block.querySelector('a');
  const jsonUrl = link ? link.href : block.textContent.trim();

  if (!jsonUrl) {
    block.textContent = 'No spreadsheet URL provided.';
    return;
  }

  try {
    const response = await fetch(jsonUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch sheet data: ${response.status}`);
    }

    const json = await response.json();
    const rows = json.data;

    if (!Array.isArray(rows)) {
      throw new Error('Sheet data does not contain a data array');
    }

    if (!rows.length) {
      block.textContent = 'No sheet items found.';
      return;
    }

    const pageSize = 20;
    const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];
    const pageCount = Math.ceil(rows.length / pageSize);
    let currentPage = 1;

    const tableWrapper = document.createElement('div');
    tableWrapper.className = 'custom-sheet-table-wrapper';

    const table = document.createElement('table');
    table.className = 'custom-sheet-table';

    const caption = document.createElement('caption');
    caption.textContent = 'Sheet data';
    table.append(caption);

    const tableHead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    columns.forEach((column) => {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = column;
      headerRow.append(th);
    });
    tableHead.append(headerRow);

    const tableBody = document.createElement('tbody');
    table.append(tableHead, tableBody);
    tableWrapper.append(table);

    const pagination = document.createElement('nav');
    pagination.className = 'custom-sheet-pagination';
    pagination.setAttribute('aria-label', 'Sheet pagination');

    const previousButton = document.createElement('button');
    previousButton.type = 'button';
    previousButton.textContent = 'Previous';

    const pageStatus = document.createElement('p');
    pageStatus.className = 'custom-sheet-page-status';
    pageStatus.setAttribute('aria-live', 'polite');

    const nextButton = document.createElement('button');
    nextButton.type = 'button';
    nextButton.textContent = 'Next';

    const renderPage = () => {
      const start = (currentPage - 1) * pageSize;
      const end = Math.min(start + pageSize, rows.length);
      const fragment = document.createDocumentFragment();

      rows.slice(start, end).forEach((row) => {
        const tr = document.createElement('tr');
        columns.forEach((column) => {
          const td = document.createElement('td');
          td.textContent = row[column] ?? '';
          tr.append(td);
        });
        fragment.append(tr);
      });

      tableBody.replaceChildren(fragment);
      pageStatus.textContent = `Showing ${start + 1}-${end} of ${rows.length} (Page ${currentPage} of ${pageCount})`;
      previousButton.disabled = currentPage === 1;
      nextButton.disabled = currentPage === pageCount;
    };

    previousButton.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage -= 1;
        renderPage();
      }
    });

    nextButton.addEventListener('click', () => {
      if (currentPage < pageCount) {
        currentPage += 1;
        renderPage();
      }
    });

    pagination.append(previousButton, pageStatus, nextButton);
    block.replaceChildren(tableWrapper, pagination);
    renderPage();
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error loading custom-sheet block:', error);
    block.textContent = 'Unable to load sheet items.';
  }
}

const amountEl = document.getElementById('amount');
const baseEl = document.getElementById('base');
const targetEl = document.getElementById('target');
const convertBtn = document.getElementById('convertBtn');

const resultEl = document.getElementById('result');
const ratesAsOfEl = document.getElementById('ratesAsOf');
const tableContainerEl = document.getElementById('tableContainer');

function fetchRates(baseCurrency) {
  return fetch(`https://api.frankfurter.app/latest?from=${encodeURIComponent(baseCurrency)}`)
    .then((response) => response.json());
}

function renderSingleConversion({ amount, base, target, rate }) {
  const converted = amount * rate;
  resultEl.textContent = `${amount} ${base} = ${converted} ${target}`;
}

function renderRatesTable(ratesData) {
  const { base, rates } = ratesData;

  const table = document.createElement('table');
  table.border = '1';

  const thead = document.createElement('thead');
  thead.innerHTML = `
    <tr>
      <th>Currency</th>
      <th>Rate vs ${base}</th>
    </tr>
  `;

  const tbody = document.createElement('tbody');

  Object.entries(rates).forEach(([code, rate]) => {
    const tr = document.createElement('tr');

    const tdCode = document.createElement('td');
    tdCode.textContent = code;

    const tdRate = document.createElement('td');
    tdRate.textContent = rate;

    tr.appendChild(tdCode);
    tr.appendChild(tdRate);
    tbody.appendChild(tr);
  });

  table.appendChild(thead);
  table.appendChild(tbody);

  tableContainerEl.replaceChildren(table);
}

convertBtn.addEventListener('click', () => {
  const amount = Number(amountEl.value);
  const base = baseEl.value;
  const target = targetEl.value.trim().toUpperCase();

  resultEl.textContent = '';

  fetchRates(base)
    .then((data) => {
      console.log(data);

      // 2. Inspect the JSON: exact path used for the rate.
      //    data.rates[targetCurrencyCode]

      ratesAsOfEl.textContent = `Rates as of ${data.date}`;

      const rate = data.rates[target];

      // 3. Handle a bad currency.
      if (rate === undefined) {
        resultEl.textContent = 'Invalid currency';

        // Explain why .catch alone would not catch it:
        // Frankfurter returns HTTP 200 with JSON even when the currency code is unknown.
        // Unknown currency results in data.rates[target] === undefined (no network error),
        // so .catch would not run.
        return;
      }

      // 1. Fetch & display conversion.
      renderSingleConversion({ amount, base, target, rate });

      // 5. Rates table for the same base.
      renderRatesTable({ base, rates: data.rates });
    })
    .catch((err) => {
      // .catch only handles network/HTTP failures, not an unknown currency in valid JSON.
      console.error(err);
      resultEl.textContent = `Request failed: ${err?.message ?? err}`;
    });
});


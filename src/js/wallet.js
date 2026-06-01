/**
 * Wallet module — manages in-app balance display and simulated payouts
 */
const Wallet = (() => {

  // Mock data — in production fetched from /api/wallet
  let state = {
    balance: 47.85,
    currency: 'EUR',
    movements: [
      { id: 1, type: 'sale',       amount: +12.74, desc: 'Vendita: Gatto sul Divano',       date: '2024-01-15' },
      { id: 2, type: 'sale',       amount: +8.49,  desc: 'Vendita: Giardino in Fiore',      date: '2024-01-14' },
      { id: 3, type: 'sale',       amount: +21.24, desc: 'Vendita: Stampa su Tela 30×40',   date: '2024-01-12' },
      { id: 4, type: 'purchase',   amount: -6.99,  desc: 'Acquisto: Skyline al Tramonto',   date: '2024-01-10' },
      { id: 5, type: 'withdrawal', amount: -50.00, desc: 'Prelievo su conto bancario',       date: '2024-01-08' },
      { id: 6, type: 'sale',       amount: +62.37, desc: 'Vendita: Ritratto Espressivo',    date: '2024-01-05' },
    ]
  };

  function getBalance() { return state.balance; }
  function getMovements() { return state.movements; }

  function formatCurrency(amount, currency = 'EUR') {
    return new Intl.NumberFormat('it-IT', {
      style: 'currency', currency, minimumFractionDigits: 2
    }).format(amount);
  }

  async function requestWithdrawal(amount) {
    if (amount > state.balance) throw new Error('Saldo insufficiente');
    if (amount < 5) throw new Error('Importo minimo: €5,00');

    // In production: POST /api/wallet/withdraw → Stripe Payout
    await new Promise(r => setTimeout(r, 1500));

    state.balance -= amount;
    state.movements.unshift({
      id: Date.now(),
      type: 'withdrawal',
      amount: -amount,
      desc: 'Prelievo su conto bancario',
      date: new Date().toISOString().slice(0, 10)
    });
    return { success: true, newBalance: state.balance };
  }

  function getStats() {
    const sales = state.movements.filter(m => m.type === 'sale');
    const totalEarned = sales.reduce((s, m) => s + m.amount, 0);
    const totalSales  = sales.length;
    return { totalEarned, totalSales, balance: state.balance };
  }

  return { getBalance, getMovements, formatCurrency, requestWithdrawal, getStats };
})();

// ============================
// ДАННЫЕ
// ============================
// Расширил каждую монету полями для таблицы активов
const availableAssets = [
  {
    id: 'btc', name: 'Bitcoin', icon: './icons/assets/bitcoin.png', currency: 'BTC',
    balanceFiat: '$45.81', balanceCrypto: '0.0006036 BTC', price: '$75,895', change: 3.7,
    arcColor: '#f7931a', arcShape: 2,
  },
  {
    id: 'eth', name: 'Ethereum', icon: './icons/assets/ethereum.png', currency: 'ETH',
    balanceFiat: '$36.11', balanceCrypto: '0.01528094... ETH', price: '$2,360.77', change: 4.5,
    arcColor: '#627eea', arcShape: 1,
  },
  {
    id: 'pol', name: 'Polygon PoS', icon: './icons/assets/polygon.png', currency: 'POL',
    balanceFiat: '$0.00', balanceCrypto: '', price: '$0.0897', change: 5.1,
    arcColor: '#8247e5', arcShape: 4,
  },
  {
    id: 'base', name: 'Base', icon: './icons/assets/base.png', currency: 'ETH',
    balanceFiat: '$0.00', balanceCrypto: '', price: '$2,361.92', change: 4.5,
    arcColor: '#0052ff', arcShape: 6,
  },
  {
    id: 'arb', name: 'Arbitrum One', icon: './icons/assets/arbitrum.png', currency: 'ETH',
    balanceFiat: '$0.00', balanceCrypto: '', price: '$2,360.62', change: 4.5,
    arcColor: '#28a0f0', arcShape: 5,
  },
  {
    id: 'op', name: 'Optimism', icon: './icons/assets/optimism.png', currency: 'ETH',
    balanceFiat: '$0.00', balanceCrypto: '', price: '$2,362.40', change: 4.5,
    arcColor: '#ff0420', arcShape: 1,
  },
  {
    id: 'avax', name: 'Avalanche C-Chain', icon: './icons/assets/aval.png', currency: 'AVAX',
    balanceFiat: '$0.00', balanceCrypto: '', price: '$25.40', change: 2.1,
    arcColor: '#e84142', arcShape: 2,
  },
  {
    id: 'bnb', name: 'BNB Smart Chain', icon: './icons/assets/bnb.png', currency: 'BNB',
    balanceFiat: '$0.00', balanceCrypto: '', price: '$612.30', change: 1.4,
    arcColor: '#f3ba2f', arcShape: 4,
  },
  {
    id: 'sol', name: 'Solana', icon: './icons/assets/solana.png', currency: 'SOL',
    balanceFiat: '$0.00', balanceCrypto: '', price: '$148.20', change: 6.2,
    arcColor: '#14f195', arcShape: 5,
  },
  {
    id: 'ada', name: 'Cardano', icon: './icons/assets/cardano.png', currency: 'ADA',
    balanceFiat: '$0.00', balanceCrypto: '', price: '$0.42', change: 0.8,
    arcColor: '#0033ad', arcShape: 6,
  },
  {
    id: 'etc', name: 'Ethereum Classic', icon: './icons/assets/ethereum-classic.png', currency: 'ETC',
    balanceFiat: '$0.00', balanceCrypto: '', price: '$24.10', change: -1.2,
    arcColor: '#328332', arcShape: 1,
  },
  {
    id: 'xrp', name: 'XRP Ledger', icon: './icons/assets/xrp.png', currency: 'XRP',
    balanceFiat: '$0.00', balanceCrypto: '', price: '$0.62', change: 3.4,
    arcColor: '#23292f', arcShape: 2,
  },
  {
    id: 'xlm', name: 'Stellar', icon: './icons/assets/stellar.png', currency: 'XLM',
    balanceFiat: '$0.00', balanceCrypto: '', price: '$0.11', change: 0.5,
    arcColor: '#7d00ff', arcShape: 4,
  },
  {
    id: 'ltc', name: 'Litecoin', icon: './icons/assets/litecoin.png', currency: 'LTC',
    balanceFiat: '$0.00', balanceCrypto: '', price: '$92.40', change: 2.0,
    arcColor: '#bfbbbb', arcShape: 5,
  },
  {
    id: 'bch', name: 'Bitcoin Cash', icon: './icons/assets/bitcoin-cash.png', currency: 'BCH',
    balanceFiat: '$0.00', balanceCrypto: '', price: '$420.10', change: 1.8,
    arcColor: '#0ac18e', arcShape: 6,
  },
  {
    id: 'doge', name: 'Dogecoin', icon: './icons/assets/dogecoin.png', currency: 'DOGE',
    balanceFiat: '$0.00', balanceCrypto: '', price: '$0.16', change: 4.0,
    arcColor: '#c2a633', arcShape: 1,
  },
  {
    id: 'zec', name: 'Zcash', icon: './icons/assets/z-cash.png', currency: 'ZEC',
    balanceFiat: '$0.00', balanceCrypto: '', price: '$32.70', change: -0.5,
    arcColor: '#f4b728', arcShape: 2,
  },
];

const defaultActiveIds = ['btc', 'eth', 'pol', 'arb', 'base', 'op'];
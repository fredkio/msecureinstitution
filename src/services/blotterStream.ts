import { BlotterRow, BlotterSide, BlotterStatus, StreamConnectionStatus } from '../types/blotter';

const INSTRUMENTS = [
  { desc: 'FGN 18-MAR-2031 12.40% BOND', ratio: 'T+2', refPx: 98.45, idx: 18.42, tags: ['DES', 'OMON', 'ETE'] },
  { desc: 'FGN 21-JUN-2033 14.55% SUKUK', ratio: 'T+2', refPx: 101.20, idx: 17.95, tags: ['DES', 'OMON', 'BDVD'] },
  { desc: 'FGN 15-MAY-2029 16.25% BOND', ratio: 'T+2', refPx: 99.80, idx: 18.60, tags: ['DES', 'BTM'] },
  { desc: 'CBN OMO 182D 19-MAR-2027 BILL', ratio: 'T+1', refPx: 89.625, idx: 21.15, tags: ['OMON', 'HP', 'ETE'] },
  { desc: 'NTB 364D 04-NOV-2027 T-BILL', ratio: 'T+1', refPx: 81.40, idx: 22.85, tags: ['OMON', 'DES', 'BTM'] },
  { desc: 'USD/NGN NAFEM SPOT FX-FIX', ratio: 'SPOT', refPx: 1621.50, idx: 1620.80, tags: ['OPX', 'ETE', 'EVT'] },
  { desc: 'USD/NGN 3M NDF FORWARD', ratio: '3M', refPx: 1685.00, idx: 1620.80, tags: ['OPX', 'GIV'] },
  { desc: 'DANGOTE CEMENT 270D SERIES-4 CP', ratio: 'T+1', refPx: 94.15, idx: 23.40, tags: ['CP', 'BTM'] },
  { desc: 'MTN NIGERIA 180D SERIES-11 CP', ratio: 'T+1', refPx: 95.80, idx: 22.90, tags: ['CP', 'ETE'] },
  { desc: 'CBN OVERNIGHT S4 REPO COLLATERAL', ratio: '1/1', refPx: 100.00, idx: 26.75, tags: ['GIV', 'EVT', 'HVG'] },
  { desc: 'FGN 26-APR-2049 14.80% LONG BOND', ratio: '1/-2', refPx: 84.30, idx: 17.65, tags: ['DES', 'HP', 'GP'] },
  { desc: 'EUR/NGN INTERBANK CROSS SWAP', ratio: '1/-1', refPx: 1742.25, idx: 1740.00, tags: ['OPX', 'IB'] }
];

const CREATORS = [
  'TUNDE ADEBAYO',
  'ADA OKAFOR',
  'NGOZI UMEH',
  'FEMI ADEYEMI',
  'STEPHEN OBI',
  'ANDREAS K.',
  'SANUSI GARBA',
  'MARY OKOYE',
  'CHIKA EZE'
];

const CUSTOMERS = [
  'MERIDIAN/TREASURY',
  'SUMMIT/FI-DESK',
  'CBN/MONETARY-OPS',
  'ACCESS/CORP-FX',
  'ZENITH/MARKETS',
  'FRSA/TSA-POOL',
  'HORIZON/LIQUIDITY',
  'STANBIC/CUSTODY',
  'CORONATION/MB'
];

const ORIGINS = ['IB', 'ETE', 'OMON', 'RFQ', 'BTM', 'NSM'];
const STATUSES: BlotterStatus[] = ['New', 'New', 'Traded', 'Traded', 'Replaced', 'Cancelled'];
const SIDES: BlotterSide[] = ['Buy', 'Sell', 'Two Way'];

const INSTRUCTIONS = [
  'Sent via IB',
  'can sell more @ mid',
  'bid on firm size',
  'offered in S4 RTGS',
  'can buy more T+2',
  'awaiting 4-eye seal',
  'CSCS DVP matched',
  'rollover eligible'
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function generateSeedBlotterRows(count: number = 500): BlotterRow[] {
  const rows: BlotterRow[] = [];
  const baseEpoch = Date.now();

  for (let i = 0; i < count; i++) {
    const inst = INSTRUMENTS[i % INSTRUMENTS.length];
    const status = STATUSES[(i * 7 + 3) % STATUSES.length];
    const side = SIDES[(i * 5 + 1) % SIDES.length];
    const creator = CREATORS[i % CREATORS.length];
    const customer = CUSTOMERS[(i * 3) % CUSTOMERS.length];
    const origin = ORIGINS[i % ORIGINS.length];

    const secOffset = i * 37;
    const h = 8 + ((Math.floor(secOffset / 3600)) % 9);
    const m = Math.floor((secOffset % 3600) / 60);
    const s = secOffset % 60;
    const timeStr = `${pad2(h)}:${pad2(m)}:${pad2(s)}`;

    const spread = inst.refPx > 500 ? 2.5 : 0.25;
    const jitter = ((i % 19) - 9) * (inst.refPx > 500 ? 0.35 : 0.04);
    const refPx = Number((inst.refPx + jitter).toFixed(3));
    const bidPx = Number((refPx - spread / 2).toFixed(3));
    const askPx = Number((refPx + spread / 2).toFixed(3));
    const bidSize = side === 'Sell' ? null : ((i % 10) + 1) * 500;
    const askSize = side === 'Buy' ? null : (((i + 3) % 10) + 1) * 500;
    const notional = ((bidSize || askSize || 500) * 1_000_000);

    const tags = [...inst.tags, origin];
    if (notional >= 2_000_000_000) tags.push('HVG');

    const id = `IOI-${String(900000 + i)}`;

    rows.push({
      id,
      source: 'MARKET_IOI',
      sourceId: id,
      lastUpdateTime: timeStr,
      lastUpdateEpoch: baseEpoch - i * 15000,
      status,
      ratio: inst.ratio,
      strategyDescription: inst.desc,
      side,
      bidSize,
      bidPxDelta: side === 'Sell' ? null : Number((-spread / 2 + ((i % 5) * 0.02)).toFixed(2)),
      bidPrice: side === 'Sell' && i % 3 === 0 ? null : bidPx,
      midPxDelta: Number((((i % 7) - 3) * 0.03).toFixed(2)),
      askPrice: side === 'Buy' && i % 3 === 0 ? null : askPx,
      askPxDelta: side === 'Buy' ? null : Number((spread / 2 - ((i % 5) * 0.02)).toFixed(2)),
      askSize,
      refPrice: refPx,
      referenceIndex: Number((inst.idx + ((i % 9) - 4) * 0.03).toFixed(2)),
      delta: Number((((i % 11) - 5) * 0.08).toFixed(2)),
      marketPct: Number((((i % 15) - 7) * 0.05).toFixed(2)),
      creator: status === 'Traded' ? creator : 'ANONYMOUS',
      creatorCustomer: status === 'Traded' ? customer : 'ANONYMOUS PARTICIPANT',
      origin,
      instructions: INSTRUCTIONS[i % INSTRUCTIONS.length],
      currency: inst.desc.startsWith('USD') ? 'USD' : 'NGN',
      notionalNgn: notional,
      counterpartyName: status === 'Traded' ? customer.split('/')[0] + ' Bank Plc' : 'Anonymous Participant',
      settlementDate: '2026-09-01',
      rawStatus: status.toUpperCase(),
      tags: Array.from(new Set(tags)),
      timeline: [
        {
          timestamp: `${timeStr} WAT`,
          actor: status === 'Traded' ? creator : 'Anonymous Participant',
          status: 'New',
          action: `IOI Created via ${origin} (${side} ${inst.desc})`
        },
        ...(status === 'Replaced'
          ? [{
              timestamp: `${timeStr} WAT`,
              actor: 'Anonymous Participant',
              status: 'Replaced',
              action: `Price/Size replaced to ${bidPx} / ${askPx}`
            }]
          : []),
        ...(status === 'Traded'
          ? [{
              timestamp: `${timeStr} WAT`,
              actor: customer,
              status: 'Traded',
              action: `Executed @ ${refPx} (${notional >= 1e9 ? `₦${(notional / 1e9).toFixed(2)}B` : `₦${(notional / 1e6).toFixed(0)}M`})`
            }]
          : []),
        ...(status === 'Cancelled'
          ? [{
              timestamp: `${timeStr} WAT`,
              actor: 'Anonymous Participant',
              status: 'Cancelled',
              action: `IOI Cancelled by desk`
            }]
          : [])
      ],
      rawPayload: status === 'Traded'
        ? {
            ioiId: id,
            instrument: inst.desc,
            side,
            bidPx,
            askPx,
            refPx,
            origin,
            creator,
            customer
          }
        : {
            ioiId: id,
            instrument: inst.desc,
            side,
            bidPx,
            askPx,
            refPx,
            origin
          }
    });
  }

  return rows;
}

export interface StreamEvent {
  type: 'TICK_UPDATE' | 'STATUS_CHANGE';
  rowId: string;
  patch: Partial<BlotterRow>;
}

/**
 * Clean real-time stream abstraction.
 * Replace the internal interval with a WebSocket or EventSource (SSE)
 * pointing to `wss://.../blotter/stream` in production.
 */
export function subscribeBlotterStream(
  getRowIds: () => string[],
  onEvents: (events: StreamEvent[]) => void,
  onStatusChange: (status: StreamConnectionStatus) => void
): {
  pause: () => void;
  resume: () => void;
  disconnect: () => void;
  reconnect: () => void;
} {
  let paused = false;
  let disconnected = false;
  let timer: ReturnType<typeof setInterval> | null = null;

  const startLoop = () => {
    if (timer) clearInterval(timer);
    onStatusChange('CONNECTED');

    timer = setInterval(() => {
      if (paused || disconnected) return;
      const ids = getRowIds();
      if (ids.length === 0) return;

      const batchSize = Math.min(3, ids.length);
      const events: StreamEvent[] = [];
      const nowTime = new Date().toTimeString().slice(0, 8);

      for (let i = 0; i < batchSize; i++) {
        const idx = Math.floor(Math.random() * Math.min(ids.length, 40)); // bias towards visible top rows
        const rowId = ids[idx];
        const up = Math.random() >= 0.48;
        const deltaStep = up ? 0.05 : -0.05;

        events.push({
          type: 'TICK_UPDATE',
          rowId,
          patch: {
            lastUpdateTime: nowTime,
            lastUpdateEpoch: Date.now(),
            bidPxDelta: Number((deltaStep * (1 + (idx % 3))).toFixed(2)),
            askPxDelta: Number((deltaStep * (1 + (idx % 2))).toFixed(2)),
            _bidFlash: up ? 'UP' : 'DOWN',
            _askFlash: up ? 'UP' : 'DOWN',
            _refFlash: up ? 'UP' : 'DOWN'
          }
        });
      }

      onEvents(events);
    }, 1800);
  };

  startLoop();

  return {
    pause: () => {
      paused = true;
      onStatusChange('PAUSED');
    },
    resume: () => {
      paused = false;
      if (!disconnected) onStatusChange('CONNECTED');
    },
    disconnect: () => {
      disconnected = true;
      if (timer) clearInterval(timer);
      onStatusChange('DISCONNECTED');
    },
    reconnect: () => {
      disconnected = false;
      paused = false;
      onStatusChange('RECONNECTING');
      setTimeout(() => {
        if (!disconnected) startLoop();
      }, 650);
    }
  };
}

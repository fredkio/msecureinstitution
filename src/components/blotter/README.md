# NSMessages Institutional Trade Blotter

## Architecture
- **`src/types/blotter.ts`**: Unified `BlotterRow`, column metadata, saved view presets, and stream connection types.
- **`src/services/blotterNormalizer.ts`**: Maps platform deal sources (`TradeTicket`, `RFQRequest`, `ExchangeMessage`) into one unified `BlotterRow` shape.
- **`src/services/blotterStream.ts`**: Seed generator (500 realistic trades) and real-time `subscribeBlotterStream` abstraction.
- **`src/components/blotter/BlotterToolbar.tsx`**: View tabs (`Trader`, `Broker`, `5 Window`, custom `+`), live summary strip, quick-filter pills, action buttons (`CNCL`, `REPLACE`, `TICKET`), and sort/filter/group chips.
- **`src/components/blotter/BlotterGrid.tsx`**: High-density virtualized grid powered by `@tanstack/react-table` + `@tanstack/react-virtual`.
- **`src/components/blotter/BlotterDetailsDrawer.tsx`**: Right-hand slide-over drawer with lifecycle timeline, counterparty details, audit trail, and raw JSON payload.
- **`src/components/blotter/BlotterActionModals.tsx`**: Role-gated modals for Respond, Replace, Cancel, Save View, Column Configurator, and Command Palette (`Ctrl/Cmd+K`).

## Plugging Into Existing Data Sources
In `src/views/TradeBlotterView.tsx`, `useInstitution()` provides `tradesList`, `rfqsList`, and `exchangeMessages`. Any deal created, amended, confirmed, or cancelled anywhere in the platform immediately updates `InstitutionContext` state, which is normalized on the next render cycle (<100ms) and prepended to the Blotter grid.

## Adding a Column
1. Add the field to `BlotterRow` and `BlotterColumnId` in `src/types/blotter.ts`.
2. Add the column definition to `DEFAULT_BLOTTER_COLUMNS` in `src/services/blotterNormalizer.ts`.
3. Add a cell renderer case in `renderCellContent` inside `src/components/blotter/BlotterGrid.tsx`.

## Swapping the Mock Stream for a Real WebSocket / SSE Stream
Open `src/services/blotterStream.ts` and replace the `setInterval` inside `subscribeBlotterStream` with a native `WebSocket` or `EventSource`:
```ts
const ws = new WebSocket('wss://api.nsmessages.ng/v1/blotter/stream');
ws.onopen = () => onStatusChange('CONNECTED');
ws.onmessage = (msg) => onEvents(JSON.parse(msg.data));
ws.onclose = () => onStatusChange('DISCONNECTED');
```

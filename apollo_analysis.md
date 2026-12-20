# Apollo 24|7 — concise architecture & UI analysis

## Evidence and scope

REA found an open Chrome page titled “Apollo 247 - Online Doctor Consultation & Book Lab Tests at Home” at `https://www.apollo247.com/` (browser target `1FBAC1D525780225C5EFB46F0069930C`). A brief passive capture recorded the page title, 2,387 DOM nodes, and 2,158 accessibility nodes. The browser policy filtered the DOM structure and most page details, so the component breakdown below is a design analysis for the requested experience—not a verified description of Apollo’s production implementation.

## Experience architecture

- **Header:** A persistent, compact utility bar anchors the brand, service location, search, and cart. Keep these high-frequency actions visible as the visitor moves between shopping and care services.
- **Location picker:** A pin-and-address control communicates delivery or appointment coverage. Selecting it opens a small location panel with a locality search and selectable suggestions; the chosen locality remains visible in the header.
- **Search:** A prominent medicine search field supports immediate filtering and clear feedback when no results match. Search is scoped to the currently selected service.
- **Service tabs:** “Buy Medicines,” “Book Lab Tests,” and “Consult Doctors” divide the core tasks. A selected tab changes the content area and its cards while leaving shared navigation and cart state intact.
- **Product cards:** Medicine cards prioritize medicine name, pack/strength, current price, crossed-out MRP, discount, and a clear add action. Lab and doctor cards use the same visual rhythm but show test or consultation-specific details.
- **Cart drawer:** The cart opens as a right-side overlay, preserving the browsing context. Line items have quantity controls; item count, subtotal, and total update immediately. An empty state provides a route back to shopping.
- **Prescription upload:** A prominent hero action opens an upload modal. The experience supports an image selection or an offline sample, shows a scanning state, then presents decoded directions with meal timing. For real images, the browser posts base64 image data to the same-origin `/api/translate` Vercel function; that server-side function reads `GEMINI_API_KEY` and calls Gemini 2.5 Flash. The key is never sent to or stored in browser code. Results include a medical-verification disclaimer and can be added together to the cart.

## Prototype implementation

The accompanying `index.html`, `styles.css`, and `app.js` implement this flow as a single-page mock. Service data and prices are illustrative; no Apollo production assets or APIs are used. Real prescription translation requires Vercel (or `vercel dev`) with `GEMINI_API_KEY` configured. The sample translation runs without a server or API key.

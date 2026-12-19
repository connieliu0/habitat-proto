/** What each source holds: locations, and the types of record inside them with their counts. */
export type CatalogType = { name: string; count: number }
export type CatalogLocation = { name: string; types: CatalogType[] }

const types = (...entries: [string, number][]): CatalogType[] => entries.map(([name, count]) => ({ name, count }))

export const catalog: Record<string, CatalogLocation[]> = {
  gdrive: [
    { name: 'My Drive', types: types(['Folders', 38], ['Docs', 204], ['Sheets', 57], ['Slides', 19], ['PDFs', 66]) },
    { name: 'Shared drives', types: types(['Folders', 214], ['Docs', 1032], ['Sheets', 388], ['Slides', 96], ['PDFs', 451]) },
    { name: 'Shared with me', types: types(['Folders', 12], ['Docs', 143], ['Sheets', 41], ['Slides', 8], ['PDFs', 27]) },
  ],
  slack: [
    { name: 'Public channels', types: types(['Messages', 48210], ['Threads', 6120], ['Files', 934]) },
    { name: 'Private channels', types: types(['Messages', 12877], ['Threads', 1403], ['Files', 211]) },
  ],
  stripe: [
    { name: 'Live mode', types: types(['Customers', 1284], ['Invoices', 5630], ['Payments', 7012], ['Subscriptions', 942]) },
    { name: 'Test mode', types: types(['Customers', 31], ['Invoices', 58], ['Payments', 74], ['Subscriptions', 12]) },
  ],
  helpcenter: [{ name: 'help.acme.example', types: types(['Articles', 146]) }],
  postgres: [{ name: 'Warehouse', types: types(['Customers', 1284], ['Invoices', 5630]) }],
  salesforce: [{ name: 'CRM', types: types(['Accounts', 640], ['Opportunities', 212]) }],
  habitat: [{ name: 'Workspace', types: types(['Notes', 312], ['Records', 1840], ['Tickets', 529]) }],
  notion: [
    { name: 'Teamspaces', types: types(['Pages', 862], ['Databases', 47]) },
    { name: 'Private pages', types: types(['Pages', 120], ['Databases', 6]) },
  ],
}

/** Sources without their own entry show everything as one set of records. */
export const fallbackLocations: CatalogLocation[] = [{ name: 'Everything', types: types(['Records', 250]) }]

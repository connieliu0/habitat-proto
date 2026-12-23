/** What each source holds: the types of record inside it with their counts, and the items you can pick. */
export type CatalogType = { name: string; count: number }
/** A channel, folder or page inside a source. Folders and pages can nest. */
export type CatalogItem = { name: string; /** Shown next to the name, e.g. "Doc". */ type?: string; children?: CatalogItem[] }
export type CatalogSource = { types: CatalogType[]; /** What the items are called, e.g. "channels". */ noun: string; items?: CatalogItem[] }

const flat = (...names: string[]): CatalogItem[] => names.map((name) => ({ name }))
const folder = (name: string, ...children: CatalogItem[]): CatalogItem => ({ name, children })
const dfolder = (name: string, ...children: CatalogItem[]): CatalogItem => ({ name, type: 'Folder', children })
const file = (type: string, ...names: string[]): CatalogItem[] => names.map((name) => ({ name, type }))

const types = (...entries: [string, number][]): CatalogType[] => entries.map(([name, count]) => ({ name, count }))

export const catalog: Record<string, CatalogSource> = {
  gdrive: {
    noun: 'files',
    types: types(['Folders', 264], ['Docs', 1379], ['Sheets', 486], ['Slides', 123], ['PDFs', 544]),
    items: [
      dfolder('Q4 Planning', ...file('Sheet', 'Budgets', 'Headcount'), ...file('Doc', 'Roadmap drafts')),
      dfolder('Board decks', ...file('Slides', '2026 board deck', '2025 board deck')),
      dfolder('Sales', dfolder('Contracts', ...file('PDF', 'Signed', 'In review')), ...file('Doc', 'Playbooks'), ...file('Sheet', 'Pricing')),
      dfolder('Support', ...file('Doc', 'Macros', 'Escalations')),
      dfolder('Finance', ...file('Sheet', 'Invoices', 'Payroll'), ...file('PDF', 'Audits')),
      dfolder('Marketing', ...file('Doc', 'Brand', 'Campaigns')),
    ],
  },
  slack: {
    noun: 'channels',
    types: types(['Messages', 81398], ['Threads', 7523], ['Files', 1547]),
    items: flat('#general', '#sales', '#deals', '#support', '#product', '#engineering', '#random', '#exec-team', '#hiring', '#legal', '#incident-response'),
  },
  notion: {
    noun: 'pages',
    types: types(['Pages', 982], ['Databases', 53]),
    items: [
      folder('Engineering', folder('RFCs', ...flat('Auth rewrite', 'Sync engine')), ...flat('On-call', 'Architecture')),
      folder('Product', ...flat('Roadmap', 'Specs', 'Research')),
      folder('Company', ...flat('Handbook', 'All-hands notes')),
    ],
  },
  figma: {
    noun: 'files',
    types: types(['Design files', 214], ['FigJam boards', 63], ['Components', 1820]),
    items: [
      folder('Product', ...flat('Web app', 'Mobile app', 'Design system')),
      folder('Marketing', ...flat('Website', 'Campaigns')),
      ...flat('Brand', 'Research boards'),
    ],
  },
}

/** Sources without their own entry show everything as one set of records. */
export const fallbackSource: CatalogSource = { noun: 'items', types: types(['Records', 250]) }

/** What an agent can do in a source. Read tools look things up; write tools change things. */
export type CatalogTool = { name: string; description: string; kind: 'read' | 'write' }

const tool = (kind: CatalogTool['kind'], name: string, description: string): CatalogTool => ({ name, description, kind })

export const tools: Record<string, CatalogTool[]> = {
  gdrive: [
    tool('read', 'search_files', 'Find files by name or content'),
    tool('read', 'read_file', 'Open a doc, sheet, slide or PDF'),
    tool('write', 'create_doc', 'Create a new doc or sheet'),
    tool('write', 'edit_file', 'Change an existing file'),
    tool('write', 'share_file', 'Share a file with people'),
  ],
  slack: [
    tool('read', 'search_messages', 'Search messages and threads'),
    tool('read', 'read_channel', 'Read the history of a channel or DM'),
    tool('write', 'post_message', 'Post in a channel or DM'),
    tool('write', 'reply_in_thread', 'Reply inside a thread'),
    tool('write', 'add_reaction', 'React to a message'),
  ],
  notion: [
    tool('read', 'search_pages', 'Search pages and databases'),
    tool('read', 'read_page', 'Open a page'),
    tool('write', 'create_page', 'Create a page'),
    tool('write', 'update_page', 'Edit a page or database row'),
  ],
  figma: [
    tool('read', 'search_files', 'Find design files and boards'),
    tool('read', 'get_design', 'Read frames, components and styles'),
    tool('write', 'create_file', 'Create a design file or board'),
    tool('write', 'add_comment', 'Comment on a file'),
  ],
}

/** Sources without their own entry get generic read and write tools. */
export const fallbackTools: CatalogTool[] = [tool('read', 'read_records', 'Read records'), tool('write', 'write_records', 'Create and change records')]

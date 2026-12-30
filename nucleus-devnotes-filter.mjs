const devnotesFilterDirective = {
  name: 'nucleus-devnotes-filter',
  doc: 'A client-side filterable grid of devnotes, fetched from the venue works API, filtered by collection.',
  options: {
    venue: {
      type: String,
      doc: 'The venue (SCMS site name) to list works from.',
    },
    limit: {
      type: Number,
      doc: 'The maximum number of works to fetch.',
    },
    'show-filters': {
      type: Boolean,
      doc: 'Whether to show the collection filter chips. Defaults to true.',
    },
  },
  run(data) {
    return [
      {
        type: 'nucleusDevnotesFilter',
        venue: data.options?.venue || 'bnext-devnotes',
        limit: data.options?.limit || 200,
        showFilters: data.options?.['show-filters'] !== false,
      },
    ];
  },
};

const devnotesNumbersDirective = {
  name: 'nucleus-devnotes-numbers',
  doc: 'The devnotes in numbers: notes, contributors, institutions, and notes cited in the docs, counted from the venue as the page loads.',
  options: {
    venue: {
      type: String,
      doc: 'The venue (SCMS site name) to count works from.',
    },
  },
  run(data) {
    return [
      {
        type: 'nucleusDevnotesFilter',
        view: 'numbers',
        venue: data.options?.venue || 'bnext-devnotes',
        limit: 500,
      },
    ];
  },
};

const plugin = {
  name: 'Nucleus devnotes filter',
  directives: [devnotesFilterDirective, devnotesNumbersDirective],
  renderers: [
    {
      name: 'NucleusDevnotesFilter',
      doc: 'Renders nucleusDevnotesFilter AST nodes as a collection-filterable grid of devnotes, or as numbers.',
      source: './nucleus-devnotes-filter-renderer.mjs',
    },
  ],
};

export default plugin;

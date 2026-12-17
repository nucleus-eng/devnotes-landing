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
  },
  run(data) {
    return [
      {
        type: 'nucleusDevnotesFilter',
        venue: data.options?.venue || 'bnext-devnotes',
        limit: data.options?.limit || 200,
      },
    ];
  },
};

const plugin = {
  name: 'Nucleus devnotes filter',
  directives: [devnotesFilterDirective],
  renderers: [
    {
      name: 'NucleusDevnotesFilter',
      doc: 'Renders nucleusDevnotesFilter AST nodes as a collection-filterable grid of devnotes.',
      source: './nucleus-devnotes-filter-renderer.mjs',
    },
  ],
};

export default plugin;

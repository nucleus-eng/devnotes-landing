const badgeRowDirective = {
  name: 'nucleus-badges',
  doc: 'A row of small pill badges, for example license or access labels.',
  arg: {
    type: String,
    doc: 'Comma-separated badge labels. Use [Label](url) to make a badge a link.',
  },
  options: {},
  run(data) {
    const linkPattern = /^\[(.+)\]\((.+)\)$/;
    const items = String(data.arg || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((token) => {
        const match = token.match(linkPattern);
        return match ? { label: match[1], url: match[2] } : { label: token };
      });
    return [
      {
        type: 'nucleusBadgeRow',
        items,
      },
    ];
  },
};

const plugin = {
  name: 'Nucleus badges',
  directives: [badgeRowDirective],
  renderers: [
    {
      name: 'NucleusBadgeRow',
      doc: 'Renders nucleusBadgeRow AST nodes as a row of pill badges.',
      source: './nucleus-badge-renderer.mjs',
    },
  ],
};

export default plugin;

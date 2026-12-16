export default function ASTRenderer({ React }) {
  const { createElement: h } = React;

  const pillStyle = {
    display: 'inline-block',
    backgroundColor: '#006837',
    color: '#ffffff',
    borderRadius: '999px',
    padding: '0.3rem 1rem',
    fontSize: '0.85rem',
    fontWeight: 700,
    textDecoration: 'none',
  };

  const rowStyle = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
    margin: '0.5rem 0 1rem',
  };

  function NucleusBadgeRow({ node, className }) {
    const items = node.items || [];
    return h(
      'div',
      { className, style: rowStyle },
      ...items.map((item, i) =>
        item.url
          ? h(
              'a',
              { key: i, href: item.url, target: '_blank', rel: 'noopener noreferrer', style: pillStyle },
              item.label,
            )
          : h('span', { key: i, style: pillStyle }, item.label),
      ),
    );
  }

  return {
    nucleusBadgeRow: NucleusBadgeRow,
  };
}

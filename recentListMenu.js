// Kept in memory so selections reset when the app exits.
const recentListIds = [];

function buildRecentListMenu(lists, onSelect, unavailableMessage) {
  const makeItem = (list) => ({
    label: `${list.name} (${list.item_count || 0})`,
    click: () => {
      const id = Number(list.id);
      const previous = recentListIds.indexOf(id);
      if (previous !== -1) recentListIds.splice(previous, 1);
      recentListIds.unshift(id);
      onSelect(list);
    },
  });
  const recentLists = recentListIds
    .map((id) => lists.find((list) => Number(list.id) === id))
    .filter(Boolean);
  const placeholder = (label) => [{ label, enabled: false }];
  return [
    {
      label: 'Recent',
      submenu: unavailableMessage ? placeholder(unavailableMessage)
        : recentLists.length ? recentLists.map(makeItem) : placeholder('No recent lists'),
    },
    {
      label: 'All',
      submenu: unavailableMessage ? placeholder(unavailableMessage)
        : lists.length ? lists.map(makeItem) : placeholder('No lists available'),
    },
  ];
}

module.exports = { buildRecentListMenu };

// Mock bookmark data — designer-flavored. Loosely shaped like Chrome's bookmark
// tree (id, parentId, title, url) so the rendering logic stays close to what a
// real NeuTab extension would handle.

const NOW = Date.now();
const day = (n) => NOW - n * 86400000;

// IDs prefixed: "f" folders, "b" bookmarks. "0" is the conceptual root.
window.MOCK_BOOKMARKS = [
  // ── Roots (Chrome-protected, can't rename/delete) ──────────────────────────
  { id: 'f-root',  parentId: null,    title: 'Bookmarks bar', protected: true,
    note: 'Pinned' },

  // ── Top-level folders ──────────────────────────────────────────────────────
  { id: 'f-design',   parentId: 'f-root', title: 'Design inspiration' },
  { id: 'f-tools',    parentId: 'f-root', title: 'Tools & utilities' },
  { id: 'f-reading',  parentId: 'f-root', title: 'Reading list' },
  { id: 'f-type',     parentId: 'f-root', title: 'Typography' },
  { id: 'f-color',    parentId: 'f-root', title: 'Color & palettes' },
  { id: 'f-process',  parentId: 'f-root', title: 'Process & writing' },
  { id: 'f-portfolios',parentId: 'f-root',title: 'Portfolios' },
  { id: 'f-archive',  parentId: 'f-root', title: 'Archive' },

  // Nested
  { id: 'f-design-mobile', parentId: 'f-design', title: 'Mobile patterns' },
  { id: 'f-design-mo',     parentId: 'f-design', title: 'Motion studies' },
  { id: 'f-tools-fig',     parentId: 'f-tools',  title: 'Figma plugins' },

  // ── Design inspiration ─────────────────────────────────────────────────────
  { id: 'b-d1', parentId: 'f-design', title: 'Mobbin — App design library', url: 'https://mobbin.com', dateAdded: day(2) },
  { id: 'b-d2', parentId: 'f-design', title: 'SaaS Pages — landing references', url: 'https://saaspages.xyz', dateAdded: day(5) },
  { id: 'b-d3', parentId: 'f-design', title: 'Lapa Ninja', url: 'https://lapa.ninja', dateAdded: day(11) },
  { id: 'b-d4', parentId: 'f-design', title: 'Land-book — landing collection', url: 'https://land-book.com', dateAdded: day(14) },
  { id: 'b-d5', parentId: 'f-design', title: 'Godly — divine websites', url: 'https://godly.website', dateAdded: day(20) },
  { id: 'b-d6', parentId: 'f-design', title: 'Httpster', url: 'https://httpster.net', dateAdded: day(33) },
  { id: 'b-d7', parentId: 'f-design-mobile', title: 'Page Flows — onboarding flows', url: 'https://pageflows.com', dateAdded: day(7) },
  { id: 'b-d8', parentId: 'f-design-mobile', title: 'Screenlane', url: 'https://screenlane.com', dateAdded: day(9) },
  { id: 'b-d9', parentId: 'f-design-mo', title: 'Cuberto motion gallery', url: 'https://cuberto.com', dateAdded: day(40) },
  { id: 'b-d10',parentId: 'f-design-mo', title: 'Rauno — interaction details', url: 'https://rauno.me', dateAdded: day(12) },

  // ── Tools & utilities ──────────────────────────────────────────────────────
  { id: 'b-t1', parentId: 'f-tools', title: 'Figma', url: 'https://figma.com/files', dateAdded: day(1) },
  { id: 'b-t2', parentId: 'f-tools', title: 'Linear — design ops', url: 'https://linear.app', dateAdded: day(1) },
  { id: 'b-t3', parentId: 'f-tools', title: 'Notion — handbook', url: 'https://notion.so', dateAdded: day(3) },
  { id: 'b-t4', parentId: 'f-tools', title: 'Raycast', url: 'https://raycast.com', dateAdded: day(8) },
  { id: 'b-t5', parentId: 'f-tools', title: 'Cleanshot X', url: 'https://cleanshot.com', dateAdded: day(15) },
  { id: 'b-t6', parentId: 'f-tools-fig', title: 'Iconify for Figma', url: 'https://www.figma.com/community/plugin/735098390272716381', dateAdded: day(22) },
  { id: 'b-t7', parentId: 'f-tools-fig', title: 'Figmotion', url: 'https://figmotion.com', dateAdded: day(28) },
  { id: 'b-t8', parentId: 'f-tools-fig', title: 'Variables Importer', url: 'https://www.figma.com/community/plugin/1256744922364912981', dateAdded: day(40) },

  // ── Reading list ───────────────────────────────────────────────────────────
  { id: 'b-r1', parentId: 'f-reading', title: 'Refactoring UI — visual hierarchy', url: 'https://refactoringui.com', dateAdded: day(4) },
  { id: 'b-r2', parentId: 'f-reading', title: 'A List Apart', url: 'https://alistapart.com', dateAdded: day(6) },
  { id: 'b-r3', parentId: 'f-reading', title: 'Smashing Magazine', url: 'https://smashingmagazine.com', dateAdded: day(13) },
  { id: 'b-r4', parentId: 'f-reading', title: 'Nielsen Norman Group', url: 'https://nngroup.com/articles', dateAdded: day(18) },
  { id: 'b-r5', parentId: 'f-reading', title: 'The Pudding', url: 'https://pudding.cool', dateAdded: day(25) },

  // ── Typography ─────────────────────────────────────────────────────────────
  { id: 'b-y1', parentId: 'f-type', title: 'Fonts in Use', url: 'https://fontsinuse.com', dateAdded: day(2) },
  { id: 'b-y2', parentId: 'f-type', title: 'Type Specimens', url: 'https://typespecimens.io', dateAdded: day(7) },
  { id: 'b-y3', parentId: 'f-type', title: 'Klim Type Foundry', url: 'https://klim.co.nz', dateAdded: day(10) },
  { id: 'b-y4', parentId: 'f-type', title: 'Pangram Pangram', url: 'https://pangrampangram.com', dateAdded: day(16) },
  { id: 'b-y5', parentId: 'f-type', title: 'Google Fonts', url: 'https://fonts.google.com', dateAdded: day(2) },
  { id: 'b-y6', parentId: 'f-type', title: 'Velvetyne', url: 'https://velvetyne.fr', dateAdded: day(34) },

  // ── Color & palettes ───────────────────────────────────────────────────────
  { id: 'b-c1', parentId: 'f-color', title: 'Coolors', url: 'https://coolors.co', dateAdded: day(3) },
  { id: 'b-c2', parentId: 'f-color', title: 'Open Color', url: 'https://yeun.github.io/open-color', dateAdded: day(11) },
  { id: 'b-c3', parentId: 'f-color', title: 'Huemint — palette generator', url: 'https://huemint.com', dateAdded: day(19) },
  { id: 'b-c4', parentId: 'f-color', title: 'Oklch Palette tool', url: 'https://oklch.com', dateAdded: day(2) },

  // ── Process & writing ──────────────────────────────────────────────────────
  { id: 'b-p1', parentId: 'f-process', title: 'Julie Zhuo — The Year of the Looking Glass', url: 'https://medium.com/the-year-of-the-looking-glass', dateAdded: day(20) },
  { id: 'b-p2', parentId: 'f-process', title: 'The Cleanest Trick to Center', url: 'https://css-tricks.com', dateAdded: day(36) },
  { id: 'b-p3', parentId: 'f-process', title: 'Shape Up — Basecamp', url: 'https://basecamp.com/shapeup', dateAdded: day(45) },
  { id: 'b-p4', parentId: 'f-process', title: 'Maggie Appleton — notes', url: 'https://maggieappleton.com', dateAdded: day(8) },

  // ── Portfolios ─────────────────────────────────────────────────────────────
  { id: 'b-pf1', parentId: 'f-portfolios', title: 'Bruno Simon', url: 'https://bruno-simon.com', dateAdded: day(50) },
  { id: 'b-pf2', parentId: 'f-portfolios', title: 'Jordan Hughes', url: 'https://j0rdan.com', dateAdded: day(60) },
  { id: 'b-pf3', parentId: 'f-portfolios', title: 'Studio Hyte', url: 'https://hyte.it', dateAdded: day(70) },
  { id: 'b-pf4', parentId: 'f-portfolios', title: 'Active Theory', url: 'https://activetheory.net', dateAdded: day(90) },

  // ── Archive (intentionally short, demos sparse cards) ──────────────────────
  { id: 'b-a1', parentId: 'f-archive', title: 'Old onboarding rev', url: 'https://figma.com/file/old', dateAdded: day(220) },
  { id: 'b-a2', parentId: 'f-archive', title: 'Brand exploration v3', url: 'https://figma.com/file/brand-v3', dateAdded: day(180) },
];

// Helpers ────────────────────────────────────────────────────────────────────

window.bm = {
  // Build a folder map with computed counts and direct children
  buildTree(nodes) {
    // Decorate every URL node with `domain` up front so all downstream shapes
    // (folder.allLinks, byId, etc.) carry it.
    const decorate = (n) => {
      if (!n.url) return { ...n };
      let domain = '';
      try { domain = new URL(n.url).hostname.replace(/^www\./, ''); } catch (_) {}
      return { ...n, domain };
    };
    const decorated = nodes.map(decorate);
    const byId = Object.fromEntries(decorated.map(n => [n.id, n]));
    const folders = decorated.filter(n => !n.url);
    const bookmarks = decorated.filter(n => n.url);

    // path "Bookmarks bar / Design inspiration / Motion studies"
    const pathOf = (id) => {
      const out = [];
      let cur = byId[id];
      while (cur) {
        out.unshift(cur.title);
        cur = byId[cur.parentId];
      }
      return out.join(' / ');
    };

    const childIdsOf = (folderId) => {
      const out = [folderId];
      const stack = [folderId];
      while (stack.length) {
        const cur = stack.pop();
        for (const f of folders) {
          if (f.parentId === cur) { out.push(f.id); stack.push(f.id); }
        }
      }
      return out;
    };

    const folderShape = folders.map(f => {
      const all = childIdsOf(f.id);
      const linksHere = bookmarks.filter(b => b.parentId === f.id);
      const linksAll = bookmarks.filter(b => all.includes(b.parentId));
      const childFolders = folders.filter(c => c.parentId === f.id);
      return {
        ...f,
        path: pathOf(f.id),
        directLinks: linksHere,
        allLinks: linksAll,
        childFolders,
        count: linksAll.length,
      };
    });

    // Bookmarks decorated with path (domain already attached above)
    const bookmarkShape = bookmarks.map(b => ({
      ...b,
      path: pathOf(b.parentId),
    }));

    return { folders: folderShape, bookmarks: bookmarkShape, byId };
  },

  // Search match — folder by name or path; link by title, URL, domain.
  matchesQuery(q, item, kind) {
    if (!q) return true;
    const needle = q.toLowerCase();
    if (kind === 'folder') {
      return item.title.toLowerCase().includes(needle) ||
             item.path.toLowerCase().includes(needle);
    }
    return (item.title || '').toLowerCase().includes(needle) ||
           (item.url || '').toLowerCase().includes(needle) ||
           (item.domain || '').toLowerCase().includes(needle);
  },

  highlight(text, q) {
    const safe = text == null ? '' : String(text);
    if (!q) return safe;
    const i = safe.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return safe;
    return [
      safe.slice(0, i),
      React.createElement('mark', { key: 'm' }, safe.slice(i, i + q.length)),
      safe.slice(i + q.length),
    ];
  },

  faviconColor(domain) {
    // deterministic small hue for the placeholder favicon
    let h = 0;
    for (let i = 0; i < domain.length; i++) h = (h * 31 + domain.charCodeAt(i)) >>> 0;
    return h % 360;
  },
};

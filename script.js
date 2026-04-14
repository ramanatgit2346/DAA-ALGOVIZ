// ============================================================
//  STATE
// ============================================================
let currentAlgo = 'bubble';
let currentCat = 'sort';
let isRunning = false;
let animHandle = null;

const delay = ms => new Promise(r => setTimeout(r, ms));
const getSpeed = id => 1050 - parseInt(document.getElementById(id).value);
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

// ============================================================
//  NAVIGATION
// ============================================================
const ALGO_META = {
  bubble:  { cat:'sort',   title:'Bubble Sort',      cplx:'O(n²) best/avg/worst',    view:'view-sort' },
  quick:   { cat:'sort',   title:'Quick Sort',        cplx:'O(n log n) avg, O(n²) worst', view:'view-sort' },
  merge:   { cat:'sort',   title:'Merge Sort',        cplx:'O(n log n) guaranteed',  view:'view-sort' },
  linear:  { cat:'search', title:'Linear Search',     cplx:'O(n)',                   view:'view-search' },
  binary:  { cat:'search', title:'Binary Search',     cplx:'O(log n)',               view:'view-search' },
  bfs:     { cat:'graph',  title:'BFS',               cplx:'O(V + E)',               view:'view-graph' },
  dfs:     { cat:'graph',  title:'DFS',               cplx:'O(V + E)',               view:'view-graph' },
  dijkstra:{ cat:'graph',  title:'Dijkstra\'s',       cplx:'O((V+E) log V)',         view:'view-graph' },
  kruskal: { cat:'greedy', title:"Kruskal's",         cplx:'O(E log E)',             view:'view-greedy' },
  prim:    { cat:'greedy', title:"Prim's",            cplx:'O(E log V)',             view:'view-greedy' },
  complexity:{ cat:'info', title:'Complexity Analysis', cplx:'Big-O',               view:'view-complexity' },
};

function selectAlgo(btn) {
  if (isRunning) return;
  document.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const algo = btn.dataset.algo;
  const meta = ALGO_META[algo];
  currentAlgo = algo;
  currentCat = meta.cat;

  // Show view
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(meta.view).classList.add('active');

  // Update titles
  if (meta.cat === 'sort') {
    document.getElementById('sort-algo-title').textContent = meta.title;
    document.getElementById('sort-complexity').textContent = meta.cplx;
    resetSort();
  } else if (meta.cat === 'search') {
    document.getElementById('search-algo-title').textContent = meta.title;
    document.getElementById('search-complexity').textContent = meta.cplx;
    document.getElementById('search-hint').textContent = algo === 'binary'
      ? 'Binary Search requires a sorted array. Array will be auto-sorted.'
      : 'Linear search scans each element one by one.';
    resetSearch();
  } else if (meta.cat === 'graph') {
    document.getElementById('graph-algo-title').textContent = meta.title;
    document.getElementById('graph-complexity').textContent = meta.cplx;
    resetGraph();
    setTimeout(drawGraphState, 60);
  } else if (meta.cat === 'greedy') {
    document.getElementById('mst-algo-title').textContent = meta.title;
    document.getElementById('mst-complexity').textContent = meta.cplx;
    resetMST();
    setTimeout(drawMSTState, 60);
  } else if (meta.cat === 'info') {
    setTimeout(renderComplexity, 60);
  }
}

// ============================================================
//  SORT
// ============================================================
let sortArr = [], sortColors = [];

function parseSortArr() {
  return document.getElementById('sort-input').value
    .split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v) && v >= 0);
}

function renderBars(arr, colors) {
  const stage = document.getElementById('bar-stage');
  const max = Math.max(...arr, 1);
  stage.innerHTML = arr.map((v, i) => {
    const hPct = clamp(Math.round((v / max) * 100), 3, 100);
    const c = colors[i] || '#7c6eff';
    return `<div class="bar-wrap">
      <div class="bar" style="height:${hPct}%;background:${c};color:${c}" data-val="${v}"
           ${c !== '#7c6eff' ? 'class="bar bar-glow"' : 'class="bar"'}></div>
    </div>`;
  }).join('');
}

function resetSort() {
  isRunning = false;
  sortArr = parseSortArr();
  if (!sortArr.length) sortArr = [64,34,25,12,22,11,90,47];
  sortColors = sortArr.map(() => '#7c6eff');
  renderBars(sortArr, sortColors);
  setStatus('sort', 'idle', 'Array loaded. Press ▶ Run to start.');
  document.getElementById('sort-chips').innerHTML = '';
}

function setStatus(which, state, msg) {
  const icon = document.getElementById(`${which}-status-icon`);
  const text = document.getElementById(`${which}-status`);
  icon.className = 'status-icon ' + (state === 'running' ? 'running' : state === 'done' ? 'done' : '');
  text.textContent = msg;
}

function setChips(which, ...chips) {
  document.getElementById(`${which}-chips`).innerHTML = chips.map(c =>
    `<span class="chip chip-${c.type}">${c.label}: ${c.val}</span>`
  ).join('');
}

async function runSort() {
  if (isRunning) return;
  sortArr = parseSortArr();
  if (!sortArr.length) return;
  sortColors = sortArr.map(() => '#7c6eff');
  isRunning = true;
  document.getElementById('btn-sort-run').disabled = true;
  const sp = () => getSpeed('sort-speed');
  let steps = 0, comps = 0;
  const a = [...sortArr];

  if (currentAlgo === 'bubble') {
    const n = a.length;
    for (let i = 0; i < n && isRunning; i++) {
      for (let j = 0; j < n - i - 1 && isRunning; j++) {
        comps++;
        sortColors[j] = '#ffb86e'; sortColors[j+1] = '#ffb86e';
        renderBars(a, sortColors);
        setStatus('sort','running',`Comparing a[${j}]=${a[j]} and a[${j+1}]=${a[j+1]}`);
        setChips('sort', {type:'steps',label:'Swaps',val:steps}, {type:'cmp',label:'Comparisons',val:comps});
        await delay(sp());
        if (a[j] > a[j+1]) {
          steps++;
          sortColors[j] = '#ff6e7c'; sortColors[j+1] = '#ff6e7c';
          renderBars(a, sortColors); await delay(sp() * 0.4);
          [a[j], a[j+1]] = [a[j+1], a[j]];
        }
        sortColors[j] = '#7c6eff'; sortColors[j+1] = '#7c6eff';
      }
      sortColors[n-1-i] = '#6effb8';
      renderBars(a, sortColors);
    }
    sortColors = a.map(() => '#6effb8');
    renderBars(a, sortColors);
    setStatus('sort','done',`Bubble Sort complete! ${steps} swaps, ${comps} comparisons.`);

  } else if (currentAlgo === 'quick') {
    async function qsort(lo, hi) {
      if (lo >= hi || !isRunning) return;
      const piv = a[hi];
      sortColors[hi] = '#6edbff';
      renderBars(a, sortColors);
      setStatus('sort','running',`Pivot = ${piv} at index ${hi}`);
      await delay(sp());
      let i = lo;
      for (let j = lo; j < hi && isRunning; j++) {
        comps++;
        sortColors[j] = '#ffb86e'; renderBars(a, sortColors); await delay(sp() * 0.5);
        if (a[j] <= piv) {
          steps++;
          sortColors[j] = '#ff6e7c'; sortColors[i] = '#ff6e7c';
          renderBars(a, sortColors); await delay(sp() * 0.3);
          [a[i], a[j]] = [a[j], a[i]]; i++;
        }
        sortColors[j] = '#7c6eff'; if (i > lo) sortColors[i-1] = '#7c6eff';
      }
      sortColors[hi] = '#7c6eff'; sortColors[i] = '#6effb8';
      [a[i], a[hi]] = [a[hi], a[i]];
      renderBars(a, sortColors); await delay(sp());
      setChips('sort', {type:'steps',label:'Swaps',val:steps}, {type:'cmp',label:'Comparisons',val:comps});
      await qsort(lo, i-1);
      await qsort(i+1, hi);
    }
    await qsort(0, a.length-1);
    if (isRunning) {
      sortColors = a.map(() => '#6effb8'); renderBars(a, sortColors);
      setStatus('sort','done',`Quick Sort complete! ${steps} swaps, ${comps} comparisons.`);
    }

  } else if (currentAlgo === 'merge') {
    async function msort(lo, hi) {
      if (lo >= hi || !isRunning) return;
      const mid = Math.floor((lo + hi) / 2);
      await msort(lo, mid);
      await msort(mid+1, hi);
      const tmp = [];
      let i = lo, j = mid+1;
      while (i <= mid && j <= hi) {
        comps++;
        sortColors[i] = '#ffb86e'; sortColors[j] = '#ffb86e';
        renderBars(a, sortColors); await delay(sp() * 0.5);
        if (a[i] <= a[j]) tmp.push(a[i++]);
        else tmp.push(a[j++]);
      }
      while (i <= mid) tmp.push(a[i++]);
      while (j <= hi) tmp.push(a[j++]);
      for (let k = 0; k < tmp.length; k++) {
        a[lo+k] = tmp[k]; sortColors[lo+k] = '#ff6e7c'; steps++;
      }
      renderBars(a, sortColors); await delay(sp() * 0.6);
      for (let k = lo; k <= hi; k++) sortColors[k] = '#6effb8';
      setChips('sort', {type:'steps',label:'Merges',val:steps}, {type:'cmp',label:'Comparisons',val:comps});
    }
    await msort(0, a.length-1);
    if (isRunning) {
      sortColors = a.map(() => '#6effb8'); renderBars(a, sortColors);
      setStatus('sort','done',`Merge Sort complete! ${steps} merge ops, ${comps} comparisons.`);
    }
  }
  setChips('sort', {type:'steps',label:'Ops',val:steps}, {type:'cmp',label:'Comparisons',val:comps});
  isRunning = false;
  document.getElementById('btn-sort-run').disabled = false;
}

// ============================================================
//  SEARCH
// ============================================================
let searchArr = [], searchColors = [];

function parseSearchArr() {
  return document.getElementById('search-input').value
    .split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
}

function renderCells(arr, colors) {
  const stage = document.getElementById('search-stage');
  stage.innerHTML = arr.map((v, i) => {
    const c = colors[i] || { bg: 'var(--bg3)', border: 'var(--border2)', text: 'var(--text)' };
    return `<div class="cell" style="background:${c.bg};border-color:${c.border};color:${c.text}">
      <span class="cell-idx">${i}</span>${v}
    </div>`;
  }).join('');
}

const CELL_DEF   = { bg:'var(--bg3)',      border:'var(--border2)', text:'var(--text)' };
const CELL_CHK   = { bg:'rgba(255,184,110,0.25)', border:'#ffb86e', text:'#ffb86e' };
const CELL_ELIM  = { bg:'rgba(255,110,124,0.06)', border:'rgba(255,110,124,0.15)', text:'#3a3040' };
const CELL_FOUND = { bg:'rgba(110,255,184,0.25)', border:'#6effb8', text:'#6effb8' };
const CELL_BOUND = { bg:'rgba(124,110,255,0.18)', border:'#7c6eff', text:'#7c6eff' };

function resetSearch() {
  isRunning = false;
  searchArr = parseSearchArr();
  if (!searchArr.length) searchArr = [3,7,11,15,20,28,34,42,55,68,79];
  searchColors = searchArr.map(() => CELL_DEF);
  renderCells(searchArr, searchColors);
  setStatus('search','idle','Array loaded. Press ▶ Run to start.');
  document.getElementById('search-chips').innerHTML = '';
}

async function runSearch() {
  if (isRunning) return;
  searchArr = parseSearchArr();
  if (!searchArr.length) return;
  const target = parseInt(document.getElementById('search-target').value);
  if (isNaN(target)) return;
  isRunning = true;
  document.getElementById('btn-search-run').disabled = true;
  const sp = () => getSpeed('search-speed');
  let steps = 0, comps = 0;

  if (currentAlgo === 'linear') {
    searchColors = searchArr.map(() => CELL_DEF);
    renderCells(searchArr, searchColors);
    let found = -1;
    for (let i = 0; i < searchArr.length && isRunning; i++) {
      comps++; steps++;
      searchColors[i] = CELL_CHK; renderCells(searchArr, searchColors);
      setStatus('search','running',`Checking index ${i}: is ${searchArr[i]} == ${target}?`);
      setChips('search', {type:'cmp',label:'Comparisons',val:comps});
      await delay(sp());
      if (searchArr[i] === target) {
        found = i; searchColors[i] = CELL_FOUND; renderCells(searchArr, searchColors); break;
      } else {
        searchColors[i] = CELL_ELIM;
      }
    }
    renderCells(searchArr, searchColors);
    setStatus('search','done', found >= 0
      ? `✓ Found ${target} at index ${found} after ${comps} comparisons.`
      : `✗ ${target} not found after ${comps} comparisons.`);
    setChips('search', {type:'cmp',label:'Comparisons',val:comps},
      found>=0 ? {type:'found',label:'Found at',val:'['+found+']'} : {type:'steps',label:'Result',val:'Not found'});
  } else {
    // binary
    let arr = [...searchArr].sort((a,b) => a-b);
    searchArr = arr;
    searchColors = arr.map(() => CELL_DEF);
    renderCells(arr, searchColors);
    await delay(300);
    let lo = 0, hi = arr.length - 1, found = -1;
    while (lo <= hi && isRunning) {
      const mid = Math.floor((lo + hi) / 2);
      comps++; steps++;
      searchColors = arr.map((_, i) => {
        if (i < lo || i > hi) return CELL_ELIM;
        if (i === lo || i === hi) return CELL_BOUND;
        if (i === mid) return CELL_CHK;
        return CELL_DEF;
      });
      renderCells(arr, searchColors);
      setStatus('search','running',`lo=${lo} mid=${mid} hi=${hi} → checking arr[${mid}]=${arr[mid]}`);
      setChips('search', {type:'cmp',label:'Comparisons',val:comps});
      await delay(sp());
      if (arr[mid] === target) { found = mid; searchColors[mid] = CELL_FOUND; renderCells(arr, searchColors); break; }
      else if (arr[mid] < target) lo = mid + 1;
      else hi = mid - 1;
    }
    setStatus('search','done', found >= 0
      ? `✓ Found ${target} at index ${found} in ${comps} comparisons (O(log n)).`
      : `✗ ${target} not found after ${comps} comparisons.`);
    setChips('search', {type:'cmp',label:'Comparisons',val:comps},
      found>=0 ? {type:'found',label:'Index',val:found} : {type:'steps',label:'Result',val:'Not found'});
  }
  isRunning = false;
  document.getElementById('btn-search-run').disabled = false;
}

// ============================================================
//  GRAPH
// ============================================================
const GNODE_LABELS = ['A','B','C','D','E','F'];
const GNODES_REL = [
  [0.14, 0.18], [0.44, 0.10], [0.78, 0.22],
  [0.18, 0.72], [0.50, 0.58], [0.82, 0.74]
];
const GEDGES = [
  {u:0,v:1,w:4},{u:0,v:3,w:2},{u:1,v:2,w:3},
  {u:1,v:4,w:6},{u:2,v:5,w:5},{u:3,v:4,w:8},
  {u:4,v:5,w:1},{u:1,v:3,w:7},{u:2,v:4,w:2}
];

let gNodeState = [], gEdgeState = [], gDist = [];

function resetGraph() {
  isRunning = false;
  gNodeState = GNODES_REL.map(() => 'default');
  gEdgeState = GEDGES.map(() => 'default');
  gDist = GNODES_REL.map(() => Infinity);
  document.getElementById('graph-chips').innerHTML = '';
  setStatus('graph','idle','Select start node and press ▶ Run.');
}

function getNodePos(idx, w, h) {
  return { x: GNODES_REL[idx][0] * w, y: GNODES_REL[idx][1] * h };
}

function drawGraphState() {
  const cv = document.getElementById('graph-canvas');
  if (!cv) return;
  const w = cv.offsetWidth || 600;
  cv.width = w; cv.height = 280;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, w, 280);

  const nodeColors = {
    default: { fill:'rgba(124,110,255,0.12)', stroke:'rgba(124,110,255,0.4)', text:'#a09aff' },
    queue:   { fill:'rgba(255,184,110,0.2)', stroke:'#ffb86e', text:'#ffb86e' },
    visited: { fill:'rgba(110,255,184,0.2)', stroke:'#6effb8', text:'#6effb8' },
    current: { fill:'rgba(255,110,124,0.25)', stroke:'#ff6e7c', text:'#ff6e7c' },
    path:    { fill:'rgba(110,219,255,0.2)', stroke:'#6edbff', text:'#6edbff' },
  };
  const edgeColors = {
    default: 'rgba(255,255,255,0.08)',
    active:  '#ffb86e',
    tree:    '#6effb8',
    path:    '#6edbff',
  };
  const R = 20;

  // Edges
  GEDGES.forEach((e, i) => {
    const a = getNodePos(e.u, w, 280);
    const b = getNodePos(e.v, w, 280);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    const ec = edgeColors[gEdgeState[i]] || edgeColors.default;
    ctx.strokeStyle = ec;
    ctx.lineWidth = gEdgeState[i] === 'default' ? 1 : 2.5;
    ctx.setLineDash(gEdgeState[i] === 'default' ? [4,4] : []);
    ctx.stroke(); ctx.setLineDash([]);

    // Edge weight label
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    ctx.font = '10px JetBrains Mono, monospace';
    ctx.fillStyle = ec === edgeColors.default ? 'rgba(107,107,130,0.8)' : ec;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(e.w, mx + 6, my - 6);
  });

  // Nodes
  GNODES_REL.forEach((_, i) => {
    const p = getNodePos(i, w, 280);
    const nc = nodeColors[gNodeState[i]] || nodeColors.default;
    ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, Math.PI*2);
    ctx.fillStyle = nc.fill; ctx.fill();
    ctx.strokeStyle = nc.stroke; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.font = 'bold 13px Syne, sans-serif';
    ctx.fillStyle = nc.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(GNODE_LABELS[i], p.x, p.y);

    // Distance label (Dijkstra)
    if (currentAlgo === 'dijkstra' && gDist[i] !== Infinity) {
      ctx.font = '9px JetBrains Mono, monospace';
      ctx.fillStyle = nc.text; ctx.textAlign = 'center';
      ctx.fillText('d=' + gDist[i], p.x, p.y + R + 12);
    }
  });
}

async function runGraph() {
  if (isRunning) return;
  resetGraph();
  isRunning = true;
  document.getElementById('btn-graph-run').disabled = true;
  const start = parseInt(document.getElementById('graph-start').value);
  const sp = () => getSpeed('graph-speed');
  const adj = GNODES_REL.map(() => []);
  GEDGES.forEach((e, i) => { adj[e.u].push({node:e.v, idx:i, w:e.w}); adj[e.v].push({node:e.u, idx:i, w:e.w}); });
  let steps = 0;

  if (currentAlgo === 'bfs') {
    const visited = new Set(); const q = [start];
    visited.add(start); gNodeState[start] = 'queue';
    drawGraphState();
    setStatus('graph','running',`BFS from ${GNODE_LABELS[start]}. Queue: [${GNODE_LABELS[start]}]`);
    while (q.length && isRunning) {
      const u = q.shift(); steps++;
      gNodeState[u] = 'current'; drawGraphState();
      setStatus('graph','running',`Processing node ${GNODE_LABELS[u]}. Queue: [${q.map(x=>GNODE_LABELS[x]).join(',')}]`);
      await delay(sp());
      for (const nb of adj[u]) {
        if (!visited.has(nb.node)) {
          visited.add(nb.node); q.push(nb.node);
          gNodeState[nb.node] = 'queue'; gEdgeState[nb.idx] = 'tree';
          drawGraphState(); await delay(sp() * 0.5);
        }
      }
      gNodeState[u] = 'visited';
      drawGraphState();
    }
    setStatus('graph','done',`BFS complete. Visited order: ${GNODE_LABELS[start]} + ${steps} nodes.`);

  } else if (currentAlgo === 'dfs') {
    const visited = new Set();
    async function dfs(u) {
      if (!isRunning) return;
      visited.add(u); steps++;
      gNodeState[u] = 'current'; drawGraphState();
      setStatus('graph','running',`DFS visiting ${GNODE_LABELS[u]}. Visited: [${[...visited].map(x=>GNODE_LABELS[x]).join(',')}]`);
      await delay(sp());
      for (const nb of adj[u]) {
        if (!visited.has(nb.node) && isRunning) {
          gEdgeState[nb.idx] = 'tree'; gNodeState[nb.node] = 'queue';
          drawGraphState(); await delay(sp() * 0.4);
          await dfs(nb.node);
          if (!isRunning) return;
        }
      }
      gNodeState[u] = 'visited'; drawGraphState();
    }
    await dfs(start);
    setStatus('graph','done',`DFS complete from ${GNODE_LABELS[start]}. Steps: ${steps}.`);

  } else if (currentAlgo === 'dijkstra') {
    const dist = GNODES_REL.map(() => Infinity);
    dist[start] = 0; gDist[start] = 0;
    const visited2 = new Set();
    const prev = GNODES_REL.map(() => -1);
    gNodeState[start] = 'queue'; drawGraphState();

    for (let iter = 0; iter < GNODES_REL.length && isRunning; iter++) {
      let u = -1;
      for (let i = 0; i < dist.length; i++) {
        if (!visited2.has(i) && (u === -1 || dist[i] < dist[u])) u = i;
      }
      if (u === -1 || dist[u] === Infinity) break;
      visited2.add(u); steps++;
      gNodeState[u] = 'current'; drawGraphState();
      setStatus('graph','running',`Relaxing edges from ${GNODE_LABELS[u]} (d=${dist[u]})`);
      await delay(sp());

      for (const nb of adj[u]) {
        if (!visited2.has(nb.node)) {
          const nd = dist[u] + nb.w;
          if (nd < dist[nb.node]) {
            dist[nb.node] = nd; gDist[nb.node] = nd;
            prev[nb.node] = u;
            gNodeState[nb.node] = 'queue';
            gEdgeState[nb.idx] = 'active';
            drawGraphState(); await delay(sp() * 0.5);
          }
        }
      }
      gNodeState[u] = 'visited';
      // Highlight tree edge
      if (prev[u] >= 0) {
        const ei = GEDGES.findIndex(e => (e.u===u&&e.v===prev[u])||(e.v===u&&e.u===prev[u]));
        if (ei >= 0) gEdgeState[ei] = 'path';
      }
      drawGraphState();
    }
    // Highlight all path nodes
    for (let i = 0; i < GNODES_REL.length; i++) if (dist[i] < Infinity) gNodeState[i] = 'path';
    drawGraphState();
    const distStr = GNODES_REL.map((_, i) => `${GNODE_LABELS[i]}:${dist[i]===Infinity?'∞':dist[i]}`).join(' ');
    setStatus('graph','done',`Dijkstra done from ${GNODE_LABELS[start]}. Distances: ${distStr}`);
    setChips('graph', {type:'steps',label:'Nodes relaxed',val:steps});
  }

  isRunning = false;
  document.getElementById('btn-graph-run').disabled = false;
}

// ============================================================
//  MST (Kruskal / Prim)
// ============================================================
const MST_NODES = [
  [0.12, 0.20], [0.40, 0.10], [0.72, 0.18],
  [0.20, 0.65], [0.50, 0.55], [0.80, 0.65]
];
const MST_EDGES = [
  {u:0,v:1,w:4},{u:0,v:3,w:2},{u:1,v:2,w:3},{u:1,v:4,w:6},
  {u:2,v:5,w:5},{u:3,v:4,w:8},{u:4,v:5,w:1},{u:1,v:3,w:7},{u:2,v:4,w:2}
];

let mstEdgeState = [], mstNodeState = [];

function resetMST() {
  isRunning = false;
  mstEdgeState = MST_EDGES.map(() => 'default');
  mstNodeState = MST_NODES.map(() => 'default');
  document.getElementById('mst-chips').innerHTML = '';
  setStatus('mst','idle','Press ▶ Run to find the Minimum Spanning Tree.');
}

function drawMSTState() {
  const cv = document.getElementById('mst-canvas');
  if (!cv) return;
  const w = cv.offsetWidth || 600;
  cv.width = w; cv.height = 280;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, w, 280);

  const getP = i => ({ x: MST_NODES[i][0]*w, y: MST_NODES[i][1]*280 });
  const eColors = { default:'rgba(255,255,255,0.07)', considering:'#ffb86e', mst:'#6effb8', rejected:'#ff6e7c' };
  const nColors = {
    default: { fill:'rgba(124,110,255,0.1)', stroke:'rgba(124,110,255,0.3)', text:'#a09aff' },
    active:  { fill:'rgba(255,184,110,0.2)', stroke:'#ffb86e', text:'#ffb86e' },
    inMST:   { fill:'rgba(110,255,184,0.2)', stroke:'#6effb8', text:'#6effb8' },
  };
  const R = 20;

  MST_EDGES.forEach((e, i) => {
    const a = getP(e.u), b = getP(e.v);
    const ec = eColors[mstEdgeState[i]] || eColors.default;
    ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
    ctx.strokeStyle = ec;
    ctx.lineWidth = mstEdgeState[i] === 'mst' ? 3 : mstEdgeState[i] === 'considering' ? 2 : 1;
    ctx.setLineDash(mstEdgeState[i] === 'default' ? [3,5] : []);
    ctx.stroke(); ctx.setLineDash([]);
    const mx = (a.x+b.x)/2, my = (a.y+b.y)/2;
    ctx.font = '11px JetBrains Mono, monospace';
    ctx.fillStyle = mstEdgeState[i] === 'mst' ? '#6effb8' : mstEdgeState[i] === 'considering' ? '#ffb86e' : 'rgba(107,107,130,0.7)';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(e.w, mx+5, my-7);
  });

  MST_NODES.forEach((_, i) => {
    const p = getP(i);
    const nc = nColors[mstNodeState[i]] || nColors.default;
    ctx.beginPath(); ctx.arc(p.x,p.y,R,0,Math.PI*2);
    ctx.fillStyle = nc.fill; ctx.fill();
    ctx.strokeStyle = nc.stroke; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.font = 'bold 13px Syne, sans-serif';
    ctx.fillStyle = nc.text; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(GNODE_LABELS[i], p.x, p.y);
  });
}

async function runMST() {
  if (isRunning) return;
  resetMST();
  drawMSTState();
  isRunning = true;
  document.getElementById('btn-mst-run').disabled = true;
  const sp = () => getSpeed('mst-speed');
  let totalW = 0, edgesAdded = 0;

  if (currentAlgo === 'kruskal') {
    // Union-Find
    const parent = MST_NODES.map((_, i) => i);
    const rank = MST_NODES.map(() => 0);
    function find(x) { return parent[x] === x ? x : (parent[x] = find(parent[x])); }
    function unite(x, y) {
      const rx = find(x), ry = find(y);
      if (rx === ry) return false;
      if (rank[rx] < rank[ry]) parent[rx] = ry;
      else if (rank[rx] > rank[ry]) parent[ry] = rx;
      else { parent[ry] = rx; rank[rx]++; }
      return true;
    }
    const sorted = [...MST_EDGES.map((e,i)=>({...e,i}))].sort((a,b)=>a.w-b.w);
    for (const e of sorted) {
      if (!isRunning) break;
      mstEdgeState[e.i] = 'considering'; drawMSTState();
      setStatus('mst','running',`Considering edge ${GNODE_LABELS[e.u]}-${GNODE_LABELS[e.v]} (w=${e.w})`);
      await delay(sp());
      if (unite(e.u, e.v)) {
        mstEdgeState[e.i] = 'mst';
        mstNodeState[e.u] = 'inMST'; mstNodeState[e.v] = 'inMST';
        totalW += e.w; edgesAdded++;
        setStatus('mst','running',`Added edge ${GNODE_LABELS[e.u]}-${GNODE_LABELS[e.v]}. MST weight so far: ${totalW}`);
        setChips('mst', {type:'found',label:'MST Weight',val:totalW}, {type:'steps',label:'Edges',val:`${edgesAdded}/${MST_NODES.length-1}`});
      } else {
        mstEdgeState[e.i] = 'rejected';
        setStatus('mst','running',`Rejected (creates cycle): ${GNODE_LABELS[e.u]}-${GNODE_LABELS[e.v]}`);
      }
      drawMSTState(); await delay(sp() * 0.5);
      if (edgesAdded === MST_NODES.length - 1) break;
    }
    setStatus('mst','done',`Kruskal's MST complete! Total weight: ${totalW}, Edges: ${edgesAdded}`);

  } else if (currentAlgo === 'prim') {
    const inMST = new Set([0]);
    mstNodeState[0] = 'active'; drawMSTState();
    setStatus('mst','running','Prim\'s: Starting from node A');
    await delay(sp());
    const adj2 = MST_NODES.map(() => []);
    MST_EDGES.forEach((e,i) => { adj2[e.u].push({...e,i}); adj2[e.v].push({u:e.v,v:e.u,w:e.w,i}); });

    while (inMST.size < MST_NODES.length && isRunning) {
      let best = null, bestW = Infinity;
      for (const u of inMST) {
        for (const nb of adj2[u]) {
          if (!inMST.has(nb.v) && nb.w < bestW) { best = nb; bestW = nb.w; }
        }
      }
      if (!best) break;
      mstEdgeState[best.i] = 'considering'; drawMSTState();
      setStatus('mst','running',`Considering cheapest edge: ${GNODE_LABELS[best.u]}-${GNODE_LABELS[best.v]} (w=${best.w})`);
      await delay(sp());
      mstEdgeState[best.i] = 'mst'; inMST.add(best.v);
      mstNodeState[best.u] = 'inMST'; mstNodeState[best.v] = 'active';
      totalW += best.w; edgesAdded++;
      drawMSTState();
      setStatus('mst','running',`Added edge. MST weight: ${totalW}`);
      setChips('mst', {type:'found',label:'MST Weight',val:totalW}, {type:'steps',label:'Edges',val:`${edgesAdded}/${MST_NODES.length-1}`});
      await delay(sp() * 0.5);
      mstNodeState[best.v] = 'inMST'; drawMSTState();
    }
    setStatus('mst','done',`Prim's MST complete! Total weight: ${totalW}, Edges: ${edgesAdded}`);
  }
  isRunning = false;
  document.getElementById('btn-mst-run').disabled = false;
}

// ============================================================
//  COMPLEXITY
// ============================================================
const ALGO_DATA = [
  { name:'Bubble Sort', cat:'Sorting', best:'O(n)', avg:'O(n²)', worst:'O(n²)', space:'O(1)', catColor:'sort' },
  { name:'Quick Sort', cat:'Sorting', best:'O(n log n)', avg:'O(n log n)', worst:'O(n²)', space:'O(log n)', catColor:'sort' },
  { name:'Merge Sort', cat:'Sorting', best:'O(n log n)', avg:'O(n log n)', worst:'O(n log n)', space:'O(n)', catColor:'sort' },
  { name:'Linear Search', cat:'Searching', best:'O(1)', avg:'O(n)', worst:'O(n)', space:'O(1)', catColor:'search' },
  { name:'Binary Search', cat:'Searching', best:'O(1)', avg:'O(log n)', worst:'O(log n)', space:'O(1)', catColor:'search' },
  { name:'BFS', cat:'Graph', best:'O(V+E)', avg:'O(V+E)', worst:'O(V+E)', space:'O(V)', catColor:'graph' },
  { name:'DFS', cat:'Graph', best:'O(V+E)', avg:'O(V+E)', worst:'O(V+E)', space:'O(V)', catColor:'graph' },
  { name:"Dijkstra's", cat:'Graph', best:'O(E log V)', avg:'O(E log V)', worst:'O(E log V)', space:'O(V)', catColor:'graph' },
  { name:"Kruskal's", cat:'Greedy MST', best:'O(E log E)', avg:'O(E log E)', worst:'O(E log E)', space:'O(V)', catColor:'greedy' },
  { name:"Prim's", cat:'Greedy MST', best:'O(E log V)', avg:'O(E log V)', worst:'O(E log V)', space:'O(V)', catColor:'greedy' },
];

const CAT_STYLES = {
  sort:   { bg:'rgba(124,110,255,0.12)', border:'rgba(124,110,255,0.3)', text:'#a09aff', catBg:'rgba(124,110,255,0.15)', catText:'#7c6eff' },
  search: { bg:'rgba(110,219,255,0.08)', border:'rgba(110,219,255,0.25)', text:'#6edbff', catBg:'rgba(110,219,255,0.12)', catText:'#6edbff' },
  graph:  { bg:'rgba(110,255,184,0.08)', border:'rgba(110,255,184,0.25)', text:'#6effb8', catBg:'rgba(110,255,184,0.12)', catText:'#6effb8' },
  greedy: { bg:'rgba(255,184,110,0.08)', border:'rgba(255,184,110,0.25)', text:'#ffb86e', catBg:'rgba(255,184,110,0.12)', catText:'#ffb86e' },
};

let cplxChartInst = null;

function renderComplexity() {
  const grid = document.getElementById('complexity-grid');
  grid.innerHTML = ALGO_DATA.map(a => {
    const s = CAT_STYLES[a.catColor];
    return `<div class="complexity-card" style="border-color:${s.border}">
      <div class="ccard-name">
        ${a.name}
        <span class="ccard-cat" style="background:${s.catBg};color:${s.catText}">${a.cat}</span>
      </div>
      <div class="ccard-rows">
        <div class="ccard-row"><span class="ccard-label">Best</span><span class="ccard-val" style="color:${s.text}">${a.best}</span></div>
        <div class="ccard-row"><span class="ccard-label">Average</span><span class="ccard-val" style="color:${s.text}">${a.avg}</span></div>
        <div class="ccard-row"><span class="ccard-label">Worst</span><span class="ccard-val" style="color:#ff6e7c">${a.worst}</span></div>
        <div class="ccard-row"><span class="ccard-label">Space</span><span class="ccard-val">${a.space}</span></div>
      </div>
    </div>`;
  }).join('');

  if (cplxChartInst) cplxChartInst.destroy();
  const ns = Array.from({length:20},(_,i)=>i+1);
  const log2 = n => Math.log2(n);
  const datasets = [
    { label:'O(1)',     data:ns.map(()=>1),          borderColor:'#6effb8', tension:0.4, pointRadius:0 },
    { label:'O(log n)', data:ns.map(n=>log2(n)),     borderColor:'#6edbff', tension:0.4, pointRadius:0 },
    { label:'O(n)',     data:ns.map(n=>n),            borderColor:'#7c6eff', tension:0.4, pointRadius:0 },
    { label:'O(n log n)',data:ns.map(n=>n*log2(n)),  borderColor:'#ffb86e', tension:0.4, pointRadius:0 },
    { label:'O(n²)',    data:ns.map(n=>n*n),          borderColor:'#ff6e7c', tension:0.4, pointRadius:0 },
    { label:'O(2ⁿ)',    data:ns.map(n=>Math.min(Math.pow(2,n),500000)), borderColor:'#ff3a5c', tension:0.4, pointRadius:0 },
  ];
  cplxChartInst = new Chart(document.getElementById('cplx-chart'), {
    type: 'line',
    data: { labels: ns.map(n=>`n=${n}`), datasets: datasets.map(d=>({...d,borderWidth:2,fill:false,backgroundColor:'transparent'})) },
    options: {
      responsive:true, maintainAspectRatio:false,
      animation:{duration:600},
      plugins:{ legend:{display:false}, tooltip:{
        backgroundColor:'rgba(22,22,31,0.95)', borderColor:'rgba(255,255,255,0.1)', borderWidth:1,
        titleColor:'#e8e8f0', bodyColor:'#6b6b82',
        titleFont:{family:'Syne',size:12}, bodyFont:{family:'JetBrains Mono',size:11},
        callbacks:{label: ctx=>`${ctx.dataset.label}: ${Math.round(ctx.parsed.y).toLocaleString()}`}
      }},
      scales:{
        x:{ grid:{color:'rgba(255,255,255,0.04)'}, ticks:{color:'#6b6b82',font:{family:'JetBrains Mono',size:10}, maxTicksLimit:10} },
        y:{ grid:{color:'rgba(255,255,255,0.04)'}, ticks:{color:'#6b6b82',font:{family:'JetBrains Mono',size:10}},
          type:'logarithmic', max:500000 }
      }
    }
  });
}

// ============================================================
//  INIT
// ============================================================
window.addEventListener('load', () => {
  resetSort();
  resetSearch();
  resetGraph();
  resetMST();

  // Resize canvases on load
  setTimeout(() => {
    drawGraphState();
    drawMSTState();
  }, 100);
});

window.addEventListener('resize', () => {
  const gv = document.getElementById('view-graph');
  const mv = document.getElementById('view-greedy');
  if (gv && gv.classList.contains('active')) drawGraphState();
  if (mv && mv.classList.contains('active')) drawMSTState();
});

// ============================================================
//  THEME TOGGLE (Light / Dark)
// ============================================================
const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
  // Check localStorage for saved theme
  const savedTheme = localStorage.getItem('algoviz-theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light');
    themeToggle.textContent = '🌙 Dark';
  }
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light');
    const isLight = document.body.classList.contains('light');
    themeToggle.textContent = isLight ? '🌙 Dark' : '🌓 Light';
    localStorage.setItem('algoviz-theme', isLight ? 'light' : 'dark');
    
    // Redraw canvases if graph or MST view is active (fixes Chart.js colors)
    setTimeout(() => {
      if (document.getElementById('view-graph').classList.contains('active')) drawGraphState();
      if (document.getElementById('view-greedy').classList.contains('active')) drawMSTState();
      // Refresh complexity chart if it exists (Chart.js uses canvas colors)
      if (typeof cplxChartInst !== 'undefined' && cplxChartInst) {
        cplxChartInst.update();
      }
    }, 50);
  });
}
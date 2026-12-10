"use strict";

const STORAGE_KEY = "incidentiq.records.v1";
const ID_SEQUENCE_KEY = "incidentiq.next-id.v1";
const FIELDS = ["country", "year", "industry", "financialLoss", "affectedUsers", "resolutionTime"];
const FIELD_NAMES = {
  country: "Country",
  year: "Year",
  industry: "Target industry",
  financialLoss: "Financial loss",
  affectedUsers: "Affected users",
  resolutionTime: "Resolution time"
};
const seededRecords = [
  ["India", 2024, "Banking", 8.5, 45000, 18],
  ["USA", 2023, "Healthcare", 12.4, 82000, 26],
  ["UK", 2022, "Finance", 5.7, 31500, 14],
  ["Germany", 2024, "Manufacturing", 9.2, 27000, 21],
  ["Japan", 2021, "Technology", 4.3, 18500, 11],
  ["Canada", 2023, "Energy", 6.8, 39000, 16],
  ["Australia", 2022, "Education", 3.1, 22000, 9],
  ["France", 2024, "Retail", 7.6, 51000, 19],
  ["Brazil", 2020, "Telecommunications", 10.3, 67000, 32],
  ["Singapore", 2023, "Banking", 2.9, 12500, 8],
  ["Italy", 2021, "Healthcare", 6.1, 34000, 17],
  ["South Korea", 2024, "Technology", 11.7, 76000, 24],
  ["Netherlands", 2022, "Logistics", 4.8, 28500, 13],
  ["Mexico", 2019, "Government", 8.9, 93000, 38],
  ["Spain", 2023, "Energy", 3.7, 16000, 10],
  ["Sweden", 2020, "Manufacturing", 5.2, 24000, 15],
  ["India", 2021, "Telecommunications", 7.1, 58000, 22],
  ["USA", 2024, "Retail", 14.2, 108000, 29],
  ["Switzerland", 2022, "Finance", 2.4, 9500, 7],
  ["South Africa", 2018, "Education", 4.6, 41000, 27],
  ["Ireland", 2023, "Technology", 6.3, 19500, 12],
  ["New Zealand", 2019, "Government", 3.8, 17500, 16],
  ["China", 2024, "Logistics", 13.1, 89000, 31],
  ["Norway", 2021, "Banking", 1.9, 7200, 6],
  ["Argentina", 2017, "Healthcare", 5.4, 36500, 20]
].map((values, index) => ({
  id: `INC-${String(index + 1).padStart(4, "0")}`,
  country: values[0],
  year: values[1],
  industry: values[2],
  financialLoss: values[3],
  affectedUsers: values[4],
  resolutionTime: values[5]
}));

let incidents = loadRecords();
if (localStorage.getItem(ID_SEQUENCE_KEY) === null) {
  let highestExistingId = 0;
  for (const record of incidents) {
    const match = /^INC-(\d+)$/.exec(record.id);
    if (match) highestExistingId = Math.max(highestExistingId, Number(match[1]));
  }
  localStorage.setItem(ID_SEQUENCE_KEY, String(highestExistingId + 1));
}
class IncidentNode {
  constructor(data) {
    this.data = data;
    this.next = null;
  }
}

class SinglyLinkedList {
  constructor(records = []) {
    this.head = null;
    for (const record of records) this.insertAtEnd(record);
  }

  insertAtEnd(data) {
    const node = new IncidentNode(data);
    if (this.head === null) {
      this.head = node;
      return node;
    }
    let current = this.head;
    while (current.next !== null) current = current.next;
    current.next = node;
    return node;
  }

  findById(id) {
    let current = this.head;
    let checked = 0;
    while (current !== null) {
      checked += 1;
      if (current.data.id === id) return { node: current, checked };
      current = current.next;
    }
    return { node: null, checked };
  }

  deleteById(id) {
    let previous = null;
    let current = this.head;
    let checked = 0;
    while (current !== null) {
      checked += 1;
      if (current.data.id === id) {
        if (previous === null) this.head = current.next;
        else previous.next = current.next;
        current.next = null;
        return { data: current.data, checked };
      }
      previous = current;
      current = current.next;
    }
    return { data: null, checked };
  }

  search(field, value) {
    let current = this.head;
    let checked = 0;
    const visited = [];
    const numericField = ["year", "financialLoss", "affectedUsers", "resolutionTime"].includes(field);
    const normalized = numericField ? Number(value) : String(value).trim().toLowerCase();
    if (numericField && !Number.isFinite(normalized)) return { record: null, checked, visited };
    while (current !== null) {
      checked += 1;
      visited.push(current.data);
      const candidate = numericField ? current.data[field] : String(current.data[field]).toLowerCase();
      if (candidate === normalized) return { record: current.data, checked, visited };
      current = current.next;
    }
    return { record: null, checked, visited };
  }

  count() {
    let total = 0;
    let current = this.head;
    while (current !== null) {
      total += 1;
      current = current.next;
    }
    return total;
  }

  toArray() {
    const records = [];
    let current = this.head;
    while (current !== null) {
      records.push(current.data);
      current = current.next;
    }
    return records;
  }
}

class QueueNode {
  constructor(data) {
    this.data = data;
    this.next = null;
  }
}

class IncidentQueue {
  constructor() {
    this.front = null;
    this.rear = null;
    this.size = 0;
  }

  enqueue(data) {
    const node = new QueueNode(data);
    if (this.rear === null) this.front = node;
    else this.rear.next = node;
    this.rear = node;
    this.size += 1;
  }

  dequeue() {
    if (this.front === null) return null;
    const node = this.front;
    this.front = node.next;
    node.next = null;
    this.size -= 1;
    if (this.front === null) this.rear = null;
    return node.data;
  }

  peek() {
    return this.front === null ? null : this.front.data;
  }

  toArray() {
    const records = [];
    let current = this.front;
    while (current !== null) {
      records.push(current.data);
      current = current.next;
    }
    return records;
  }

  removeById(id) {
    let previous = null;
    let current = this.front;
    while (current !== null) {
      if (current.data.id === id) {
        if (previous === null) this.front = current.next;
        else previous.next = current.next;
        if (this.rear === current) this.rear = previous;
        current.next = null;
        this.size -= 1;
        return;
      }
      previous = current;
      current = current.next;
    }
  }
}

class ActionNode {
  constructor(action) {
    this.action = action;
    this.next = null;
  }
}

class ActionStack {
  constructor() {
    this.top = null;
    this.size = 0;
  }

  push(action) {
    const node = new ActionNode({ message: action, time: new Date() });
    node.next = this.top;
    this.top = node;
    this.size += 1;
  }

  pop() {
    if (this.top === null) return null;
    const node = this.top;
    this.top = node.next;
    node.next = null;
    this.size -= 1;
    return node.action;
  }

  peek() {
    return this.top === null ? null : this.top.action;
  }

  clear() {
    this.top = null;
    this.size = 0;
  }

  toArray() {
    const actions = [];
    let current = this.top;
    while (current !== null) {
      actions.push(current.action);
      current = current.next;
    }
    return actions;
  }
}

class ExpressionStack {
  constructor() {
    this.top = null;
    this.size = 0;
  }

  push(value) {
    const node = { value, next: this.top };
    this.top = node;
    this.size += 1;
  }

  pop() {
    if (this.top === null) return null;
    const node = this.top;
    this.top = node.next;
    this.size -= 1;
    return node.value;
  }
}

let incidentList = new SinglyLinkedList(incidents);
let operationStack = new ActionStack();
let incomingQueue = new IncidentQueue();
let currentSort = { key: "id", direction: "asc" };
let bstInsertedRecordIds = [];
let bstSearchState = null;
let bstTraversalNode = null;
let bstTraversalRun = 0;
let graphTraversalState = null;
let graphTraversalRun = 0;
let toastTimer;
let incidentFormMode = "add";

function loadRecords() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === null) return seededRecords.map(record => ({ ...record }));
  try {
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || !parsed.every(isValidStoredRecord)) {
      throw new Error("Saved incident data does not match the required record structure.");
    }
    return parsed.map(record => {
      const clean = { id: record.id };
      for (const field of FIELDS) clean[field] = record[field];
      return clean;
    });
  } catch (error) {
    console.error("Unable to load saved incident records:", error);
    return seededRecords.map(record => ({ ...record }));
  }
}

function isValidStoredRecord(record) {
  return record && typeof record === "object" &&
    typeof record.id === "string" &&
    typeof record.country === "string" && record.country.trim() !== "" &&
    Number.isInteger(record.year) && record.year >= 2015 && record.year <= 2024 &&
    typeof record.industry === "string" && record.industry.trim() !== "" &&
    Number.isFinite(record.financialLoss) && record.financialLoss >= 0 &&
    Number.isInteger(record.affectedUsers) && record.affectedUsers >= 0 &&
    Number.isFinite(record.resolutionTime) && record.resolutionTime >= 0;
}

function persistRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(incidents.map(record => {
    const stored = { id: record.id };
    for (const field of FIELDS) stored[field] = record[field];
    return stored;
  })));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function numberFormat(value, maximumFractionDigits = 1) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits }).format(value);
}

function moneyFormat(value) {
  return `$${numberFormat(value, 2)}M`;
}

function userFormat(value) {
  if (value >= 1000000) return `${numberFormat(value / 1000000, 2)}M`;
  return numberFormat(value, 0);
}

function recordFieldText(record, key) {
  if (key === "financialLoss") return moneyFormat(record.financialLoss);
  if (key === "affectedUsers") return numberFormat(record.affectedUsers, 0);
  if (key === "resolutionTime") return `${numberFormat(record.resolutionTime, 1)} hrs`;
  return String(record[key]);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2800);
}

function addOperation(message) {
  operationStack.push(message);
}

function numericOrTextCompare(left, right, key) {
  const a = left[key];
  const b = right[key];
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { sensitivity: "base" });
}

function insertionSort(items, comparator) {
  const result = items.slice();
  for (let index = 1; index < result.length; index += 1) {
    const value = result[index];
    let cursor = index - 1;
    while (cursor >= 0 && comparator(result[cursor], value) > 0) {
      result[cursor + 1] = result[cursor];
      cursor -= 1;
    }
    result[cursor + 1] = value;
  }
  return result;
}

function mergeSort(items, comparator) {
  if (items.length < 2) return items.slice();
  const middle = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, middle), comparator);
  const right = mergeSort(items.slice(middle), comparator);
  const merged = [];
  let leftIndex = 0;
  let rightIndex = 0;
  while (leftIndex < left.length && rightIndex < right.length) {
    if (comparator(left[leftIndex], right[rightIndex]) <= 0) merged.push(left[leftIndex++]);
    else merged.push(right[rightIndex++]);
  }
  while (leftIndex < left.length) merged.push(left[leftIndex++]);
  while (rightIndex < right.length) merged.push(right[rightIndex++]);
  return merged;
}

function sortRecords(records, key, direction = "asc", algorithm = "insertion") {
  const multiplier = direction === "desc" ? -1 : 1;
  const compare = (left, right) => multiplier * numericOrTextCompare(left, right, key);
  return algorithm === "merge" ? mergeSort(records, compare) : insertionSort(records, compare);
}

function renderStats() {
  const count = incidents.length;
  let totalLoss = 0;
  let totalUsers = 0;
  let totalResolution = 0;
  let maxLoss = 0;
  let maxUsers = 0;
  let fastest = null;
  const countries = new Set();
  const industries = new Set();
  for (const record of incidents) {
    totalLoss += record.financialLoss;
    totalUsers += record.affectedUsers;
    totalResolution += record.resolutionTime;
    maxLoss = Math.max(maxLoss, record.financialLoss);
    maxUsers = Math.max(maxUsers, record.affectedUsers);
    if (fastest === null || record.resolutionTime < fastest) fastest = record.resolutionTime;
    countries.add(record.country);
    industries.add(record.industry);
  }
  const stats = [
    ["Total incidents", numberFormat(count, 0), "▤"],
    ["Countries", numberFormat(countries.size, 0), "◎"],
    ["Target industries", numberFormat(industries.size, 0), "◈"],
    ["Total financial loss", moneyFormat(totalLoss), "$"],
    ["Total affected users", userFormat(totalUsers), "♧"],
    ["Average resolution time", `${numberFormat(count ? totalResolution / count : 0, 1)}<span class="stat-unit">hrs</span>`, "◷"],
    ["Maximum financial loss", moneyFormat(maxLoss), "↗"],
    ["Maximum affected users", userFormat(maxUsers), "↑"],
    ["Fastest resolution", `${numberFormat(fastest === null ? 0 : fastest, 1)}<span class="stat-unit">hrs</span>`, "⌁"]
  ];
  document.getElementById("stats-grid").innerHTML = stats.map(([label, value, icon]) =>
    `<article class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><strong class="stat-value">${value}</strong></article>`
  ).join("");
}

function tableRow(record, withActions) {
  const actionCell = withActions
    ? `<td><div class="row-actions"><button class="action-button" data-action="view" data-id="${escapeHtml(record.id)}" aria-label="View ${escapeHtml(record.id)}">View</button><button class="action-button" data-action="edit" data-id="${escapeHtml(record.id)}" aria-label="Edit ${escapeHtml(record.id)}">Edit</button><button class="action-button delete" data-action="delete" data-id="${escapeHtml(record.id)}" aria-label="Delete ${escapeHtml(record.id)}">Delete</button></div></td>`
    : "<td></td>";
  return `<tr><td class="id-cell">${escapeHtml(record.id)}</td><td>${escapeHtml(record.country)}</td><td>${record.year}</td><td class="industry-cell">${escapeHtml(record.industry)}</td><td class="money-cell">${moneyFormat(record.financialLoss)}</td><td>${numberFormat(record.affectedUsers, 0)}</td><td>${numberFormat(record.resolutionTime, 1)} hrs</td>${actionCell}</tr>`;
}

function renderOverview() {
  const recent = sortRecords(incidents, "id", "desc").slice(0, 6);
  document.getElementById("recent-body").innerHTML = recent.map(record => tableRow(record, true)).join("");
  const counts = new Map();
  for (const record of incidents) counts.set(record.industry, (counts.get(record.industry) || 0) + 1);
  const breakdown = insertionSort(Array.from(counts, ([industry, count]) => ({ industry, count })),
    (left, right) => right.count - left.count || left.industry.localeCompare(right.industry)).slice(0, 6);
  const maximum = breakdown.length ? breakdown[0].count : 1;
  document.getElementById("industry-breakdown").innerHTML = breakdown.length
    ? breakdown.map(item => `<div class="industry-row"><div class="industry-label"><span>${escapeHtml(item.industry)}</span><b>${item.count}</b></div><div class="bar-track"><div class="bar-fill" style="width:${Math.max(5, item.count / maximum * 100)}%"></div></div></div>`).join("")
    : `<div class="result-box">No incidents to summarize.</div>`;
}

function populateFilters() {
  const specifications = [
    ["country-filter", "country", "All countries"],
    ["industry-filter", "industry", "All industries"],
    ["year-filter", "year", "All years"]
  ];
  for (const [elementId, key, defaultLabel] of specifications) {
    const select = document.getElementById(elementId);
    const previous = select.value;
    const values = new Set(incidents.map(record => String(record[key])));
    const ordered = insertionSort(Array.from(values), (a, b) => {
      if (key === "year") return Number(b) - Number(a);
      return a.localeCompare(b, undefined, { sensitivity: "base" });
    });
    select.innerHTML = `<option value="">${defaultLabel}</option>${ordered.map(value => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("")}`;
    if (values.has(previous)) select.value = previous;
  }
}

function filteredRecords() {
  const query = document.getElementById("search-input").value.trim().toLowerCase();
  const country = document.getElementById("country-filter").value;
  const industry = document.getElementById("industry-filter").value;
  const year = document.getElementById("year-filter").value;
  return incidents.filter(record => {
    const matchesQuery = !query || [record.id, ...FIELDS.map(field => record[field])].some(value => String(value).toLowerCase().includes(query));
    return matchesQuery && (!country || record.country === country) &&
      (!industry || record.industry === industry) && (!year || String(record.year) === year);
  });
}

function renderIncidentTable() {
  const records = sortRecords(filteredRecords(), currentSort.key, currentSort.direction);
  document.getElementById("incidents-body").innerHTML = records.map(record => tableRow(record, true)).join("");
  document.getElementById("result-count").textContent = `${records.length} of ${incidents.length} incidents`;
  document.getElementById("empty-state").classList.toggle("hidden", records.length !== 0);
  document.querySelector(".incident-table").classList.toggle("hidden", records.length === 0);
}

function recursiveIncidentAnalysis(node, operation, call = 1, calls = []) {
  calls.push(call);
  if (node === null) {
    return { value: operation === "maxLoss" ? null : 0, calls };
  }
  const rest = recursiveIncidentAnalysis(node.next, operation, call + 1, calls);
  const record = node.data;
  if (operation === "count") return { value: rest.value + 1, calls };
  if (operation === "loss") return { value: rest.value + record.financialLoss, calls };
  if (operation === "users") return { value: rest.value + record.affectedUsers, calls };
  if (operation === "time") return { value: rest.value + record.resolutionTime, calls };
  let maximum = rest.value;
  if (maximum === null || record.financialLoss > maximum.financialLoss) maximum = record;
  return { value: maximum, calls };
}

function renderRecordDetails(record) {
  return `<div class="record-detail-grid"><span>Country</span><b>${escapeHtml(record.country)}</b><span>Year</span><b>${record.year}</b><span>Target Industry</span><b>${escapeHtml(record.industry)}</b><span>Financial Loss</span><b>${moneyFormat(record.financialLoss)}</b><span>Affected Users</span><b>${numberFormat(record.affectedUsers, 0)}</b><span>Resolution Time</span><b>${numberFormat(record.resolutionTime, 1)} hours</b></div>`;
}

function renderPhase1() {
  const linkedRecords = incidentList.toArray();
  const linkedSize = incidentList.count();
  document.getElementById("linked-count").textContent = `${linkedSize} nodes`;
  document.getElementById("linked-list").innerHTML = `<span class="list-endpoint">HEAD</span>${linkedRecords.map(record =>
    `<span class="linked-chain"><span class="chain-arrow">→</span><article class="linked-node"><div class="node-id">${escapeHtml(record.id)}</div><div class="node-fields"><span>${escapeHtml(record.country)} · ${record.year} · ${escapeHtml(record.industry)}</span><span>${moneyFormat(record.financialLoss)} · ${numberFormat(record.affectedUsers, 0)} users</span><span>${numberFormat(record.resolutionTime, 1)} hrs resolution</span></div></article></span>`
  ).join("")}<span class="linked-chain"><span class="chain-arrow">↓</span><span class="list-endpoint">NULL</span></span>` ||
    `<span class="list-endpoint">HEAD → NULL</span>`;
  const listDisplay = document.getElementById("list-display-output");
  if (!listDisplay.classList.contains("hidden")) {
    listDisplay.innerHTML = `<strong>HEAD</strong>${linkedRecords.map(record =>
      `<span class="display-node">↓<br>[${escapeHtml(record.country)} | ${record.year} | ${escapeHtml(record.industry)} | ${moneyFormat(record.financialLoss)} | ${numberFormat(record.affectedUsers, 0)} | ${numberFormat(record.resolutionTime, 1)}h]</span>`
    ).join("")}<strong>↓<br>NULL</strong>`;
  }
  const updateSelect = document.getElementById("list-update-select");
  const deleteSelect = document.getElementById("list-delete-select");
  const updatePrevious = updateSelect.value;
  const deletePrevious = deleteSelect.value;
  const recordOptions = linkedRecords.map(record => `<option value="${escapeHtml(record.id)}">${escapeHtml(record.id)} · ${escapeHtml(record.country)} · ${escapeHtml(record.industry)}</option>`).join("");
  updateSelect.innerHTML = recordOptions || `<option value="">No records</option>`;
  deleteSelect.innerHTML = recordOptions || `<option value="">No records</option>`;
  if (linkedRecords.some(record => record.id === updatePrevious)) updateSelect.value = updatePrevious;
  if (linkedRecords.some(record => record.id === deletePrevious)) deleteSelect.value = deletePrevious;
  const queueSelect = document.getElementById("queue-incident");
  const previous = queueSelect.value;
  queueSelect.innerHTML = linkedRecords.map(record => `<option value="${escapeHtml(record.id)}">${escapeHtml(record.id)} · ${escapeHtml(record.country)} · ${escapeHtml(record.industry)}</option>`).join("") || `<option value="">No records</option>`;
  if (incidents.some(record => record.id === previous)) queueSelect.value = previous;
  const queueRecords = incomingQueue.toArray();
  document.getElementById("queue-count").textContent = `${incomingQueue.size} queued`;
  document.getElementById("queue-list").innerHTML = queueRecords.length
    ? `<span class="queue-endpoint">FRONT</span>${queueRecords.map((record, index) => `<span class="queue-node"><b>${escapeHtml(record.id)}</b><span>${escapeHtml(record.country)} · ${escapeHtml(record.industry)}</span>${index < queueRecords.length - 1 ? `<span class="queue-arrow">→</span>` : ""}</span>`).join("")}<span class="queue-endpoint rear">REAR</span>`
    : `<div class="operation-item"><span>Queue is empty</span><small>FRONT = REAR = NULL</small></div>`;
  const actions = operationStack.toArray();
  document.getElementById("stack-count").textContent = `${operationStack.size} actions`;
  document.getElementById("stack-list").innerHTML = actions.length
    ? actions.map((operation, index) => `<div class="operation-item ${index === 0 ? "stack-top" : ""}"><span>${index === 0 ? "TOP · " : ""}${escapeHtml(operation.message)}</span><small>${operation.time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small></div>`).join("")
    : `<div class="operation-item"><span>Stack is empty</span><small>TOP = NULL</small></div>`;
  document.getElementById("recursion-grid").innerHTML = `<div class="recursion-item"><span>Linked-list nodes</span><strong>${numberFormat(linkedSize, 0)}</strong></div><div class="recursion-item"><span>Queue size</span><strong>${numberFormat(incomingQueue.size, 0)}</strong></div><div class="recursion-item"><span>Action stack size</span><strong>${numberFormat(operationStack.size, 0)}</strong></div>`;
  document.getElementById("phase-completion").textContent = "100% complete";
}

class Phase2TreeNode {
  constructor(record, valueField = "financialLoss") {
    this.value = record[valueField];
    this.records = [record];
    this.left = null;
    this.right = null;
  }
}

class IncidentBinaryTree {
  constructor(records) {
    this.root = null;
    const pending = [];
    for (const record of records) {
      const node = new Phase2TreeNode(record, "resolutionTime");
      if (this.root === null) {
        this.root = node;
        pending.push(node);
      } else {
        const parent = pending[0];
        if (parent.left === null) parent.left = node;
        else {
          parent.right = node;
          pending.shift();
        }
        pending.push(node);
      }
    }
  }
}

class IncidentBinarySearchTree {
  constructor() {
    this.root = null;
    this.size = 0;
  }

  insert(record) {
    const node = new Phase2TreeNode(record);
    if (this.root === null) {
      this.root = node;
      this.size += 1;
      return node;
    }
    let current = this.root;
    while (true) {
      if (node.value === current.value) {
        current.records.push(record);
        this.size += 1;
        return current;
      }
      const branch = node.value < current.value ? "left" : "right";
      if (current[branch] === null) {
        current[branch] = node;
        this.size += 1;
        return node;
      }
      current = current[branch];
    }
  }

  search(value) {
    let current = this.root;
    let comparisons = 0;
    const path = [];
    while (current !== null) {
      comparisons += 1;
      path.push(current.value);
      if (value === current.value) return { node: current, comparisons, path };
      current = value < current.value ? current.left : current.right;
    }
    return { node: null, comparisons, path };
  }
}

function buildIncidentBst() {
  const records = incidents.slice(0, 11);
  const tree = new IncidentBinarySearchTree();
  for (const record of records) tree.insert(record);
  for (const id of bstInsertedRecordIds) {
    const record = records.find(item => item.id === id);
    if (record) tree.insert(record);
  }
  return tree;
}

function buildInorderBst() {
  const tree = new IncidentBinarySearchTree();
  for (const record of incidents.slice(0, 11)) tree.insert(record);
  return tree;
}

function layoutTree(root, compact = false, searchPath = [], detailed = false, availableWidth = Infinity) {
  const positioned = [];
  let maxDepth = 0;
  let nodeWidth = compact ? 124 : detailed ? 190 : 148;
  let nodeHeight = compact ? 72 : detailed ? 104 : 86;
  let horizontalGap = compact ? 14 : detailed ? 24 : 28;
  let verticalGap = compact ? 16 : 30;
  let paddingX = compact ? 10 : 20;
  let paddingY = compact ? 10 : 18;
  const subtreeWidths = new Map();

  function measure(node) {
    if (node === null) return 0;
    const leftWidth = measure(node.left);
    const rightWidth = measure(node.right);
    const width = leftWidth && rightWidth
      ? Math.max(nodeWidth, leftWidth + horizontalGap + rightWidth)
      : Math.max(nodeWidth, leftWidth, rightWidth);
    subtreeWidths.set(node, width);
    return width;
  }

  function place(node, left, depth) {
    if (node === null) return;
    const width = subtreeWidths.get(node);
    const x = left + width / 2;
    const y = paddingY + depth * (nodeHeight + verticalGap);
    positioned.push({ node, x, y });
    maxDepth = Math.max(maxDepth, depth);

    if (node.left !== null && node.right !== null) {
      const leftWidth = subtreeWidths.get(node.left);
      place(node.left, left, depth + 1);
      place(node.right, left + leftWidth + horizontalGap, depth + 1);
    } else if (node.left !== null) {
      place(node.left, left, depth + 1);
    } else if (node.right !== null) {
      place(node.right, left, depth + 1);
    }
  }

  let treeWidth = measure(root);
  if (detailed && Number.isFinite(availableWidth) && treeWidth + paddingX * 2 > availableWidth) {
    const scale = availableWidth / (treeWidth + paddingX * 2);
    nodeWidth *= scale;
    nodeHeight *= scale;
    horizontalGap *= scale;
    verticalGap *= scale;
    paddingX *= scale;
    paddingY *= scale;
    subtreeWidths.clear();
    treeWidth = measure(root);
  }
  place(root, paddingX, 0);
  const width = treeWidth + paddingX * 2;
  const height = paddingY * 2 + (maxDepth + 1) * nodeHeight + maxDepth * verticalGap;
  const coordinates = new Map(positioned.map(position => [position.node, position]));
  const edges = [];
  for (const { node } of positioned) {
    const parent = coordinates.get(node);
    for (const child of [node.left, node.right]) {
      if (child !== null) {
        const target = coordinates.get(child);
        const traversed = searchPath.some((value, index) =>
          value === node.value && searchPath[index + 1] === child.value
        );
        edges.push(`<line${traversed ? ` class="search-edge"` : ""} x1="${parent.x}" y1="${parent.y + nodeHeight}" x2="${target.x}" y2="${target.y}" />`);
      }
    }
  }
  return {
    positioned,
    width,
    height,
    edges: edges.join(""),
    nodeWidth,
    nodeHeight,
    detailedFontSize: detailed ? Math.max(6, 9 * nodeWidth / 190) : 9,
    detailedValueFontSize: detailed ? Math.max(7, 12 * nodeWidth / 190) : 12
  };
}

function treeLabel(value, maxLength) {
  const text = String(value);
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

const treeRenderStates = new WeakMap();
const treeViewportObserver = new ResizeObserver(entries => {
  for (const entry of entries) {
    const state = treeRenderStates.get(entry.target);
    if (state && entry.contentRect.width > 0) {
      renderTree(state.root, state.containerId, state.searchState, state.compact, state.valueFormatter, state.valueDescription, state.emptyMessage);
    }
  }
});

function renderTree(root, containerId, searchState = null, compact = false, valueFormatter = moneyFormat, valueDescription = "financial loss", emptyMessage = "No incident records are available.") {
  const container = document.getElementById(containerId);
  const viewport = container.parentElement;
  if (root === null) {
    treeRenderStates.delete(viewport);
    container.innerHTML = `<div class="empty-tree">${escapeHtml(emptyMessage)}</div>`;
    container.removeAttribute("style");
    return;
  }
  const searchPath = searchState ? searchState.path : [];
  const detailed = containerId === "bst-inorder-visualization";
  const layout = layoutTree(root, compact, searchPath, detailed, detailed ? viewport.clientWidth : Infinity);
  treeRenderStates.set(viewport, { root, containerId, searchState, compact, valueFormatter, valueDescription, emptyMessage });
  treeViewportObserver.observe(viewport);
  const canvasWidth = Math.max(layout.width, viewport.clientWidth);
  const offsetX = (canvasWidth - layout.width) / 2;
  container.style.width = `${canvasWidth}px`;
  container.style.height = `${layout.height}px`;
  if (viewport.clientWidth > 0) {
    const focusValue = searchState && searchState.path.length
      ? (searchState.found ? searchState.target : searchState.path[searchState.path.length - 1])
      : root.value;
    const focus = layout.positioned.find(position => position.node.value === focusValue) || layout.positioned[0];
    viewport.scrollLeft = Math.max(0, Math.min(canvasWidth - viewport.clientWidth, focus.x + offsetX - viewport.clientWidth / 2));
  }
  const nodes = layout.positioned.map(({ node, x, y }) => {
    const pathMatch = searchState && searchState.path.includes(node.value);
    const found = searchState && searchState.found && searchState.target === node.value;
    const records = node.records;
    const record = records[0];
    const country = record ? String(record.country) : "";
    const industry = record ? String(record.industry) : "";
    if (detailed && record) {
      const ids = records.map(item => item.id).join(", ");
      const detailFontSize = layout.detailedFontSize;
      const valueFontSize = layout.detailedValueFontSize;
      const labelLength = Math.max(8, Math.floor(layout.nodeWidth / (detailFontSize * 0.56)));
      const lines = [
        treeLabel(ids, labelLength),
        treeLabel(industry, labelLength),
        treeLabel(`Loss ${moneyFormat(node.value)}`, labelLength),
        treeLabel(`${numberFormat(record.resolutionTime, 1)} hrs resolution`, labelLength)
      ];
      const yPositions = [19, 43, 67, 91].map(value => value * layout.nodeHeight / 104);
      const text = lines.map((line, index) =>
        `<text class="${index === 0 ? "tree-value" : "tree-detail"}" style="font-size:${index === 0 ? valueFontSize : detailFontSize}px" x="0" y="${yPositions[index]}">${escapeHtml(line)}</text>`
      ).join("");
      const title = `${ids} · ${industry} · ${moneyFormat(node.value)} financial loss · ${numberFormat(record.resolutionTime, 1)} hours resolution`;
      const traversalMatch = bstTraversalNode === node;
      return `<g class="visual-tree-node${pathMatch ? " search-path" : ""}${found ? " search-match" : ""}${traversalMatch ? " traversal-current" : ""}" transform="translate(${x},${y})"><title>${escapeHtml(title)}</title><rect x="${-layout.nodeWidth / 2}" y="0" width="${layout.nodeWidth}" height="${layout.nodeHeight}" rx="9" />${text}</g>`;
    }
    const details = record
      ? `<title>${escapeHtml(`${valueFormatter(node.value)} · ${country} · ${industry}`)}</title>`
      : "";
    const valueY = compact ? 20 : 24;
    const countryY = compact ? 38 : 44;
    const industryY = compact ? 51 : 58;
    const duplicateY = compact ? 64 : 74;
    const labelLength = compact ? 19 : 23;
    return `<g class="visual-tree-node${pathMatch ? " search-path" : ""}${found ? " search-match" : ""}" transform="translate(${x},${y})">${details}<rect x="${-layout.nodeWidth / 2}" y="0" width="${layout.nodeWidth}" height="${layout.nodeHeight}" rx="7" /><text class="tree-value" x="0" y="${valueY}">${escapeHtml(valueFormatter(node.value))}</text><text class="tree-detail" x="0" y="${countryY}">${escapeHtml(treeLabel(country, labelLength))}</text><text class="tree-detail" x="0" y="${industryY}">${escapeHtml(treeLabel(industry, labelLength))}</text>${records.length > 1 ? `<text class="tree-duplicate" x="0" y="${duplicateY}">${records.length} incidents share value</text>` : ""}</g>`;
  }).join("");
  container.innerHTML = `<svg class="tree-edges" width="${canvasWidth}" height="${layout.height}" viewBox="0 0 ${canvasWidth} ${layout.height}" role="img" aria-label="Tree diagram with ${layout.positioned.length} nodes showing ${escapeHtml(valueDescription)}"><g transform="translate(${offsetX},0)">${layout.edges}${nodes}</g></svg>`;
}

function traversalNodes(root) {
  const nodes = [];
  function visit(node) {
    if (node === null) return;
    visit(node.left);
    nodes.push(node);
    visit(node.right);
  }
  visit(root);
  return nodes;
}

function renderPhase2Trees() {
  bstTraversalRun += 1;
  bstTraversalNode = null;
  const phase2IncidentRecords = incidents.slice(0, 11);
  const binaryTree = new IncidentBinaryTree(phase2IncidentRecords);
  const bst = buildIncidentBst();
  const inorderBst = buildInorderBst();
  if (bstSearchState !== null) {
    const search = bst.search(bstSearchState.target);
    bstSearchState = {
      target: bstSearchState.target,
      found: search.node !== null,
      comparisons: search.comparisons,
      path: search.path
    };
    renderBstSearchResult(bstSearchState);
  }
  document.getElementById("binary-tree-count").textContent = "";
  document.getElementById("binary-tree-summary").textContent = phase2IncidentRecords.length
    ? "Each incoming incident fills the next open position from left to right; node values show resolution time in hours."
    : "The tree is empty because no incident records are available.";
  document.getElementById("bst-count").textContent = "";
  renderTree(binaryTree.root, "binary-tree-visualization", null, true, value => `${numberFormat(value, 1)} hrs`, "resolution time in hours");
  renderTree(bst.root, "bst-visualization", bstSearchState);
  renderTree(inorderBst.root, "bst-inorder-visualization", null, false, moneyFormat, "financial loss", "Please select at least one incident.");

  const insertSelect = document.getElementById("bst-insert-record");
  const previous = insertSelect.value;
  insertSelect.innerHTML = phase2IncidentRecords.map(record =>
    `<option value="${escapeHtml(record.id)}">${escapeHtml(record.country)} · ${escapeHtml(record.industry)} · ${moneyFormat(record.financialLoss)}</option>`
  ).join("") || `<option value="">No incidents available</option>`;
  if (phase2IncidentRecords.some(record => record.id === previous)) insertSelect.value = previous;

  renderBstTraversal(inorderBst);
}

function renderBstTraversal(bst, highlightedNode = null) {
  const nodes = traversalNodes(bst.root);
  const records = nodes.flatMap(node => node.records.map(record => ({ node, record })));
  document.querySelectorAll("[data-traversal]").forEach(button =>
    button.classList.toggle("active", button.dataset.traversal === "inorder")
  );
  document.getElementById("bst-traversal-summary").textContent =
    `Inorder · Left → Root → Right · ascending financial loss · ${records.length} incidents`;
  document.getElementById("bst-traversal-results").innerHTML = records.length
    ? `<div class="traversal-sequence">${records.map(({ record }) => escapeHtml(record.id)).join(" → ")}</div>${records.map(({ node, record }, index) => `<div class="phase2-incident-row${node === highlightedNode ? " traversal-current" : ""}"><span class="sequence-number">${index + 1}</span><div><strong>${escapeHtml(record.id)} · ${escapeHtml(record.industry)}</strong><span>${moneyFormat(record.financialLoss)} financial loss · ${numberFormat(record.resolutionTime, 1)} hrs resolution</span></div></div>`).join("")}`
    : `<div class="empty-tree">Please select at least one incident.</div>`;
}

async function runBstInorderTraversal() {
  const bst = buildInorderBst();
  const nodes = traversalNodes(bst.root);
  const run = ++bstTraversalRun;
  bstTraversalNode = null;
  renderBstTraversal(bst);
  for (const node of nodes) {
    if (run !== bstTraversalRun) return;
    bstTraversalNode = node;
    renderTree(bst.root, "bst-inorder-visualization", null, false, moneyFormat, "financial loss", "Please select at least one incident.");
    renderBstTraversal(bst, node);
    await new Promise(resolve => window.setTimeout(resolve, 350));
  }
  if (run === bstTraversalRun) {
    bstTraversalNode = null;
    renderTree(bst.root, "bst-inorder-visualization", null, false, moneyFormat, "financial loss", "Please select at least one incident.");
    renderBstTraversal(bst);
  }
}

function renderBstSearchResult(result) {
  const box = document.getElementById("bst-search-result");
  box.className = `result-box bst-result ${result.found ? "success" : "error"}`;
  box.innerHTML = `<strong>${result.found ? "Value found" : "Value not found"}</strong><div>Financial loss: ${moneyFormat(result.target)} · Comparisons: ${result.comparisons}</div><div>Search path: ${result.path.map(value => moneyFormat(value)).join(" → ") || "BST is empty"}</div>`;
}

function buildGraph() {
  const graph = new Map();
  function connect(left, right) {
    if (!graph.has(left)) graph.set(left, new Set());
    if (!graph.has(right)) graph.set(right, new Set());
    graph.get(left).add(right);
    graph.get(right).add(left);
  }
  for (const record of incidents) {
    const countryNode = `Country · ${record.country}`;
    const industryNode = `Industry · ${record.industry}`;
    connect(countryNode, industryNode);
  }
  return graph;
}

function renderGraph() {
  graphTraversalRun += 1;
  const graph = buildGraph();
  const countryNodes = insertionSort(Array.from(graph.keys()).filter(node => node.startsWith("Country · ")), (left, right) => left.localeCompare(right));
  const industryNodes = insertionSort(Array.from(graph.keys()).filter(node => node.startsWith("Industry · ")), (left, right) => left.localeCompare(right));
  const select = document.getElementById("graph-start");
  const previous = select.value;
  const allNodes = insertionSort(Array.from(graph.keys()), (left, right) => left.localeCompare(right));
  select.innerHTML = allNodes.map(node => `<option value="${escapeHtml(node)}">${escapeHtml(node)}</option>`).join("") || `<option value="">No graph nodes</option>`;
  if (allNodes.includes(previous)) select.value = previous;
  const rows = insertionSort(Array.from(graph.entries()), (left, right) => left[0].localeCompare(right[0]));
  document.getElementById("graph-list").innerHTML = rows.map(([node, neighbors]) =>
    `<div class="graph-row"><strong>${escapeHtml(node)}</strong><span>${insertionSort(Array.from(neighbors), (a, b) => a.localeCompare(b)).map(escapeHtml).join(" · ")}</span></div>`
  ).join("") || `<div class="graph-row">No graph nodes available.</div>`;
  document.getElementById("graph-count").textContent = `${countryNodes.length + industryNodes.length} nodes · ${rows.length ? rows.reduce((sum, [, neighbors]) => sum + neighbors.size, 0) / 2 : 0} edges`;
  if (graphTraversalState && graph.has(graphTraversalState.start)) {
    graphTraversalState = traverseGraph(graph, graphTraversalState.start, graphTraversalState.method);
    renderGraphResult(graphTraversalState);
  } else {
    graphTraversalState = null;
    document.getElementById("graph-result").textContent = "Choose a starting country or industry, then run BFS or DFS.";
  }
  renderGraphVisual();
}

function renderGraphVisual() {
  const visual = document.getElementById("graph-visual");
  const result = graphTraversalState;
  if (!result || result.visited.length === 0) {
    visual.style.width = "100%";
    visual.style.height = "90px";
    visual.innerHTML = `<div class="graph-tree-empty">Run BFS or DFS to display its traversal tree.</div>`;
    return;
  }

  const viewport = visual.parentElement;
  const width = Math.max(1, viewport.clientWidth - 2);
  const levelGap = 98;
  const nodeHeight = 58;
  const topPadding = 32;
  const parentByNode = new Map(result.edges.map(([parent, child]) => [child, parent]));
  const levels = new Map([[result.start, 0]]);
  for (const node of result.visited) {
    if (parentByNode.has(node)) levels.set(node, levels.get(parentByNode.get(node)) + 1);
  }
  const maxLevel = Math.max(...levels.values());
  const nodesByLevel = Array.from({ length: maxLevel + 1 }, () => []);
  for (const node of result.visited) nodesByLevel[levels.get(node)].push(node);

  const positions = new Map();
  const nodeWidths = new Map();
  nodesByLevel.forEach((nodes, level) => {
    const gap = width / nodes.length;
    const nodeWidth = Math.max(44, Math.min(150, gap - 12));
    nodes.forEach((node, index) => {
      positions.set(node, {
        x: gap * (index + 0.5),
        y: topPadding + level * levelGap
      });
      nodeWidths.set(node, nodeWidth);
    });
  });

  const height = topPadding + maxLevel * levelGap + nodeHeight + 12;
  const lines = result.edges.map(([parent, child]) => {
    if (!positions.has(parent) || !positions.has(child)) return "";
    const from = positions.get(parent);
    const to = positions.get(child);
    const middleY = from.y + nodeHeight + (to.y - from.y - nodeHeight) / 2;
    return `<path class="graph-tree-edge" d="M ${from.x} ${from.y + nodeHeight} V ${middleY} H ${to.x} V ${to.y}" />`;
  }).join("");
  const levelLabels = nodesByLevel.map((nodes, level) => {
    const y = topPadding - 17 + level * levelGap;
    return `<div class="graph-tree-level" style="top:${y}px">Level ${level}</div>`;
  }).join("");
  const nodes = result.visited.map((node, order) => {
    const position = positions.get(node);
    const active = order === result.visited.length - 1;
    const kind = node.startsWith("Country · ") ? "Country" : "Target industry";
    return `<div class="graph-tree-node${active ? " active" : " visited"}${node === result.start ? " selected" : ""}" style="left:${position.x}px;top:${position.y}px;width:${nodeWidths.get(node)}px" title="${escapeHtml(node)}"><b>${order + 1}</b><span>${escapeHtml(node.replace(/^(Country|Industry) · /, ""))}</span><small>${kind}</small></div>`;
  }).join("");
  visual.style.width = "100%";
  visual.style.height = `${height}px`;
  visual.innerHTML = `<svg class="graph-tree-edges" width="${width}" height="${height}" aria-hidden="true">${lines}</svg>${levelLabels}${nodes}`;
}

function traverseGraphBfs(graph, start) {
  if (!graph.has(start)) return { start, method: "bfs", visited: [], edges: [] };
  const visited = new Set();
  const method = "bfs";
  const order = [];
  const parents = new Map();
  visited.add(start);
  const queue = [start];
  let cursor = 0;
  while (cursor < queue.length) {
    const current = queue[cursor++];
    order.push(current);
    const neighbors = insertionSort(Array.from(graph.get(current) || []), (left, right) => left.localeCompare(right));
    for (const neighbor of neighbors) {
      if (visited.has(neighbor)) continue;
      visited.add(neighbor);
      parents.set(neighbor, current);
      queue.push(neighbor);
    }
  }
  return graphTraversalResult(start, method, order, parents);
}

function traverseGraphDfs(graph, start) {
  if (!graph.has(start)) return { start, method: "dfs", visited: [], edges: [] };
  const method = "dfs";
  const visited = new Set();
  const order = [];
  const parents = new Map();
  const neighborsFor = node => insertionSort(Array.from(graph.get(node) || []), (left, right) => left.localeCompare(right));
  visited.add(start);
  order.push(start);
  const stack = [{ node: start, neighbors: neighborsFor(start), nextNeighbor: 0 }];
  while (stack.length > 0) {
    const frame = stack[stack.length - 1];
    if (frame.nextNeighbor >= frame.neighbors.length) {
      stack.pop();
      continue;
    }
    const neighbor = frame.neighbors[frame.nextNeighbor++];
    if (visited.has(neighbor)) continue;
    visited.add(neighbor);
    parents.set(neighbor, frame.node);
    order.push(neighbor);
    stack.push({ node: neighbor, neighbors: neighborsFor(neighbor), nextNeighbor: 0 });
  }
  return graphTraversalResult(start, method, order, parents);
}

function graphTraversalResult(start, method, order, parents) {
  const edges = [];
  for (const node of order) {
    if (parents.has(node)) edges.push([parents.get(node), node]);
  }
  return { start, method, visited: order, edges };
}

function traverseGraph(graph, start, method) {
  return method === "bfs"
    ? traverseGraphBfs(graph, start)
    : traverseGraphDfs(graph, start);
}

function renderGraphResult(result) {
  const method = result.method.toUpperCase();
  const box = document.getElementById("graph-result");
  const levels = new Map([[result.start, 0]]);
  const parentByNode = new Map(result.edges.map(([parent, child]) => [child, parent]));
  for (const node of result.visited) {
    if (parentByNode.has(node)) levels.set(node, levels.get(parentByNode.get(node)) + 1);
  }
  box.innerHTML = `<strong>${method} traversal tree</strong><div>Starting node: ${escapeHtml(result.start)}</div><div>Visited ${result.visited.length} reachable nodes:</div><div class="traversal-sequence">${result.visited.map((node, index) => `${index + 1}. ${escapeHtml(node)} (Level ${levels.get(node)})`).join(" → ") || "No connected nodes"}</div>`;
}

function displayRows(containerId, records, key, limit = 20) {
  const container = document.getElementById(containerId);
  const summary = container.querySelector(".optimization-summary");
  const summaryMarkup = summary ? summary.outerHTML : "";
  const shown = records.slice(0, limit);
  container.innerHTML = summaryMarkup + (shown.length
    ? shown.map(record => `<div class="algorithm-row"><span><b>${escapeHtml(record.id)}</b> · ${escapeHtml(record.country)} · ${escapeHtml(record.industry)} · ${record.year}</span><span>${escapeHtml(recordFieldText(record, key))}</span></div>`).join("") +
      (records.length > shown.length ? `<div class="algorithm-row">Showing ${shown.length} of ${records.length} matching records.</div>` : "")
    : `<div class="result-box">No matching incidents.</div>`);
}

function binarySearchRecords(records, key, target) {
  const ordered = sortRecords(records, key, "asc");
  let low = 0;
  let high = ordered.length - 1;
  let found = -1;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    if (ordered[middle][key] === target) {
      found = middle;
      break;
    }
    if (ordered[middle][key] < target) low = middle + 1;
    else high = middle - 1;
  }
  if (found < 0) return [];
  let first = found;
  let last = found;
  while (first > 0 && ordered[first - 1][key] === target) first -= 1;
  while (last + 1 < ordered.length && ordered[last + 1][key] === target) last += 1;
  return ordered.slice(first, last + 1);
}

function impactValue(record) {
  return record.financialLoss + record.affectedUsers / 10000;
}

function resourceCost(record) {
  return Math.max(1, Math.ceil(record.resolutionTime));
}

function phase4ImpactValue(record) {
  return Number(record.financialLoss) + Number(record.affectedUsers) / 10000;
}

function phase4ResourceCost(record) {
  if (record.resolutionTime === null || record.resolutionTime === undefined || record.resolutionTime === "") return null;
  const resolutionTime = Number(record.resolutionTime);
  if (!Number.isFinite(resolutionTime) || resolutionTime < 0) return null;
  return Math.ceil(resolutionTime);
}

function phase4Records() {
  const seenIds = new Set();
  const records = [];
  let duplicateIds = 0;
  let invalidRecords = 0;
  for (const record of incidents) {
    if (!record || typeof record.id !== "string" || record.id.trim() === "") {
      invalidRecords += 1;
      continue;
    }
    const incidentId = record.id.trim();
    if (seenIds.has(incidentId)) {
      duplicateIds += 1;
      continue;
    }
    const financialLoss = Number(record.financialLoss);
    const affectedUsers = Number(record.affectedUsers);
    const validRecord = typeof record.country === "string" && record.country.trim() !== "" &&
      Number.isInteger(record.year) && record.year >= 2015 && record.year <= 2024 &&
      typeof record.industry === "string" && record.industry.trim() !== "" &&
      record.financialLoss !== null && record.financialLoss !== undefined && record.financialLoss !== "" &&
      Number.isFinite(financialLoss) && financialLoss >= 0 &&
      record.affectedUsers !== null && record.affectedUsers !== undefined && record.affectedUsers !== "" &&
      Number.isInteger(affectedUsers) && affectedUsers >= 0 &&
      phase4ResourceCost(record) !== null;
    if (!validRecord) {
      invalidRecords += 1;
      continue;
    }
    seenIds.add(incidentId);
    records.push(record);
  }
  return { records, duplicateIds, invalidRecords };
}

function phase4Input() {
  const budgetText = document.getElementById("resource-limit").value.trim();
  const maxIncidentsText = document.getElementById("phase4-max-incidents").value.trim();
  const budget = Number(budgetText);
  const requestedMaxIncidents = Number(maxIncidentsText);
  if (!budgetText || !Number.isSafeInteger(budget) || budget < 0 || budget > 2000) {
    throw new Error("Enter a whole-hour budget from 0 to 2,000.");
  }
  if (!maxIncidentsText || !Number.isSafeInteger(requestedMaxIncidents) || requestedMaxIncidents < 0) {
    throw new Error("Enter a non-negative whole number for the incident limit.");
  }
  const data = phase4Records();
  return { ...data, budget, maxIncidents: Math.min(requestedMaxIncidents, data.records.length) };
}

function phase4Result(records, criterion) {
  const totalHours = records.reduce((sum, record) => sum + phase4ResourceCost(record), 0);
  return { records, totalHours, criterion };
}

function runGreedy(budget, criterion, records) {
  const score = record => {
    if (criterion === "financialLoss") return Number(record.financialLoss);
    if (criterion === "affectedUsers") return Number(record.affectedUsers);
    const hours = Number(record.resolutionTime);
    const impact = phase4ImpactValue(record);
    return hours === 0 ? (impact > 0 ? Number.POSITIVE_INFINITY : 0) : impact / hours;
  };
  const ranked = insertionSort(records, (left, right) => {
    if (criterion === "resolutionTime") {
      return Number(left.resolutionTime) - Number(right.resolutionTime) ||
        phase4ImpactValue(right) - phase4ImpactValue(left) ||
        left.id.localeCompare(right.id);
    }
    const leftScore = score(left);
    const rightScore = score(right);
    if (leftScore !== rightScore) return leftScore > rightScore ? -1 : 1;
    return phase4ImpactValue(right) - phase4ImpactValue(left) || left.id.localeCompare(right.id);
  });
  let used = 0;
  const selected = [];
  const steps = [];
  for (const record of ranked) {
    const cost = phase4ResourceCost(record);
    let decision;
    if (cost > budget - used) {
      decision = "skipped";
    } else {
      decision = "selected";
      selected.push(record);
      used += cost;
    }
    steps.push({ record, decision });
  }
  return {
    ...phase4Result(selected, criterion),
    execution: { budget, steps }
  };
}

function phase4DetailsMarkup(result, maxIncidents) {
  const remainingHours = result.execution.budget - result.totalHours;
  const selectedRows = result.records.length
    ? result.records.map(record => `<tr><td>${escapeHtml(record.country)}</td><td>${escapeHtml(record.industry)}</td><td>${numberFormat(record.resolutionTime, 1)} hrs</td></tr>`).join("")
    : `<tr><td colspan="3">No incidents selected.</td></tr>`;
  const evaluated = result.execution.steps.slice(0, maxIncidents);
  const maxResolutionTime = Math.max(0, ...evaluated.map(step => Number(step.record.resolutionTime)));
  const chartRows = (className = "") => evaluated.map(step => {
    const record = step.record;
    const resolutionTime = Number(record.resolutionTime);
    const barWidth = maxResolutionTime > 0 ? Math.max(4, resolutionTime / maxResolutionTime * 100) : 0;
    const status = step.decision === "selected" ? "Selected" : "Skipped";
    const statusClass = step.decision === "selected" ? "selected" : "skipped";
    return `<div class="phase4-chart-row ${className}">
      <div class="phase4-chart-label">${escapeHtml(record.country)} · ${escapeHtml(record.industry)}</div>
      <div class="phase4-chart-track"><span class="phase4-chart-bar ${statusClass}" style="width:${barWidth}%"></span></div>
      <span class="phase4-chart-hours">${numberFormat(resolutionTime, 1)} hrs</span>
      <span class="phase4-chart-status ${statusClass}">${status}</span>
    </div>`;
  }).join("");
  const emptyChart = `<p class="phase4-chart-empty">No incidents to evaluate.</p>`;
  return `<div class="phase4-greedy-summary">
      <div><span>Selected Incidents</span><strong>${numberFormat(result.records.length, 0)}</strong></div>
      <div><span>Hours Used</span><strong>${numberFormat(result.totalHours, 0)}</strong></div>
      <div><span>Remaining Hours</span><strong>${numberFormat(remainingHours, 0)}</strong></div>
    </div>
    <table class="phase4-selected-table">
      <thead><tr><th>Country</th><th>Target Industry</th><th>Resolution Time</th></tr></thead>
      <tbody>${selectedRows}</tbody>
    </table>
    <section class="phase4-chart" aria-label="Evaluated incidents chart">
      <h3>Evaluated Incidents <span>(${numberFormat(evaluated.length, 0)} shown)</span></h3>
      <div class="phase4-chart-rows">${chartRows() || emptyChart}</div>
    </section>
    <section class="phase4-chart phase4-execution-chart" aria-label="Greedy Algorithm execution chart">
      <h3>Greedy Algorithm — Execution Chart</h3>
      <div class="phase4-chart-legend"><span><i class="selected"></i>Selected</span><span><i class="skipped"></i>Skipped</span></div>
      <div class="phase4-chart-rows">${chartRows("phase4-execution-row") || emptyChart}</div>
    </section>`;
}

function runPhase4Greedy() {
  const target = document.getElementById("greedy-results");
  try {
    const params = phase4Input();
    const criterion = document.getElementById("greedy-criterion").value;
    const result = runGreedy(params.budget, criterion, params.records);
    target.innerHTML = phase4DetailsMarkup(result, params.maxIncidents);
  } catch (error) {
    target.innerHTML = `<div class="result-box error">${escapeHtml(error.message)}</div>`;
  }
}

function invalidatePhase4Results() {
  document.getElementById("greedy-results").innerHTML = "";
}

function renderAll() {
  invalidatePhase4Results();
  renderStats();
  renderOverview();
  populateFilters();
  renderIncidentTable();
  renderPhase1();
  renderPhase2Trees();
  renderGraph();
  renderPhase3Analysis();
}

function renderPhase3Analysis() {
  const container = document.getElementById("phase3-analysis");
  const validNumber = value => {
    if (value === null || value === undefined || value === "") return null;
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? number : null;
  };
  const textValue = (record, field) => typeof record[field] === "string" ? record[field].trim() : "";
  const select = (id, label, values) => {
    const control = document.getElementById(id);
    const previous = control.value;
    const options = insertionSort(Array.from(values), (left, right) => left.localeCompare(right));
    control.innerHTML = `<option value="">All ${label}</option>${options.map(value => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("")}`;
    control.value = options.includes(previous) ? previous : "";
  };
  select("analysis-year-filter", "years", incidents.map(record => {
    const year = validNumber(record.year);
    return year === null ? "" : String(year);
  }).filter(Boolean));
  select("analysis-country-filter", "countries", incidents.map(record => textValue(record, "country")).filter(Boolean));
  select("analysis-industry-filter", "industries", incidents.map(record => textValue(record, "industry")).filter(Boolean));

  const yearFilter = document.getElementById("analysis-year-filter").value;
  const countryFilter = document.getElementById("analysis-country-filter").value;
  const industryFilter = document.getElementById("analysis-industry-filter").value;
  const records = incidents.filter(record =>
    (!yearFilter || String(validNumber(record.year)) === yearFilter) &&
    (!countryFilter || textValue(record, "country") === countryFilter) &&
    (!industryFilter || textValue(record, "industry") === industryFilter)
  );
  const sumField = (items, field) => items.reduce((sum, record) => sum + (validNumber(record[field]) ?? 0), 0);
  const averageField = (items, field) => {
    const values = items.map(record => validNumber(record[field])).filter(value => value !== null);
    return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
  };
  const extremeRecords = (items, field, direction) => {
    const valid = items.map(record => ({ record, value: validNumber(record[field]) })).filter(item => item.value !== null);
    if (!valid.length) return [];
    const extreme = Math[direction](...valid.map(item => item.value));
    return valid.filter(item => item.value === extreme);
  };
  const recordLabel = record => `${textValue(record, "country") || "Unknown country"} · ${textValue(record, "industry") || "Unknown industry"} · ${validNumber(record.year) ?? "Unknown year"}`;
  const metricExtreme = (label, items, field, direction, format) => {
    const extremes = extremeRecords(items, field, direction);
    return `<div class="analysis-metric"><span>${label}</span><strong>${extremes.length ? format(extremes[0].value) : "—"}</strong><small>${extremes.length ? extremes.map(item => escapeHtml(recordLabel(item.record))).join("<br>") : "No valid values"}</small></div>`;
  };
  const totalLoss = sumField(records, "financialLoss");
  const totalUsers = sumField(records, "affectedUsers");
  const averageResolution = averageField(records, "resolutionTime");
  document.getElementById("analysis-metrics").innerHTML = [
    `<div class="analysis-metric"><span>Total Incidents</span><strong>${numberFormat(records.length, 0)}</strong><small>Current filtered records</small></div>`,
    `<div class="analysis-metric"><span>Total Financial Loss</span><strong>${moneyFormat(totalLoss)}</strong><small>Million USD</small></div>`,
    `<div class="analysis-metric"><span>Total Affected Users</span><strong>${numberFormat(totalUsers, 0)}</strong><small>Users</small></div>`,
    `<div class="analysis-metric"><span>Average Resolution Time</span><strong>${averageResolution === null ? "—" : `${numberFormat(averageResolution, 1)} hrs`}</strong><small>Valid resolution values only</small></div>`,
    metricExtreme("Highest Financial Loss", records, "financialLoss", "max", moneyFormat),
    metricExtreme("Highest Affected Users", records, "affectedUsers", "max", value => `${numberFormat(value, 0)} users`),
    metricExtreme("Fastest Resolution", records, "resolutionTime", "min", value => `${numberFormat(value, 1)} hrs`),
    metricExtreme("Slowest Resolution", records, "resolutionTime", "max", value => `${numberFormat(value, 1)} hrs`)
  ].join("");

  const chart = (targetId, field, direction, format, axisLabel) => {
    const target = document.getElementById(targetId);
    const valid = records.map(record => ({ record, value: validNumber(record[field]) })).filter(item => item.value !== null);
    const sorted = insertionSort(valid, (left, right) =>
      (direction === "asc" ? left.value - right.value : right.value - left.value) ||
      recordLabel(left.record).localeCompare(recordLabel(right.record))
    ).slice(0, 10);
    if (!sorted.length) {
      target.innerHTML = `<div class="analysis-empty">No valid ${escapeHtml(axisLabel.toLowerCase())} values in this selection.</div>`;
      return;
    }
    const maximum = Math.max(...sorted.map(item => item.value), 0);
    const rows = sorted.map(({ record, value }, index) => {
      const percentage = maximum > 0 ? value / maximum * 100 : 0;
      const label = recordLabel(record);
      const displayValue = format(value);
      return `<div class="analysis-chart-row" title="${escapeHtml(`${label} · ${displayValue}`)}"><span class="analysis-chart-label">${index + 1}. ${escapeHtml(label)}</span><span class="analysis-chart-track"><i style="width:${percentage}%"></i></span><b>${displayValue}</b></div>`;
    }).join("");
    target.innerHTML = `<div class="analysis-chart" role="img" aria-label="${escapeHtml(`${axisLabel} chart with ${sorted.length} incidents`)}"><div class="analysis-chart-y-label">Incident</div><div class="analysis-chart-content">${rows}<div class="analysis-chart-axis"><span>0</span><span>${format(maximum / 2)}</span><span>${format(maximum)}</span></div><div class="analysis-chart-x-label">${escapeHtml(axisLabel)}</div></div></div><div class="analysis-chart-note">Showing ${sorted.length} of ${valid.length} incidents with valid values.</div>`;
  };
  chart("analysis-loss-chart", "financialLoss", document.getElementById("analysis-loss-order").value, moneyFormat, "Financial loss (Million USD)");
  chart("analysis-resolution-chart", "resolutionTime", document.getElementById("analysis-resolution-order").value, value => `${numberFormat(value, 1)} hrs`, "Resolution time (hours)");
  chart("analysis-users-chart", "affectedUsers", "desc", value => `${numberFormat(value, 0)} users`, "Affected users");

  const groupField = document.getElementById("analysis-group-by").value;
  const sortField = document.getElementById("analysis-group-sort").value;
  const groups = new Map();
  for (const record of records) {
    const name = textValue(record, groupField);
    if (!name) continue;
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(record);
  }
  const groupRows = Array.from(groups, ([name, items]) => ({
    name,
    count: items.length,
    loss: sumField(items, "financialLoss"),
    users: sumField(items, "affectedUsers"),
    resolution: averageField(items, "resolutionTime")
  }));
  const groupComparators = {
    count: (a, b) => b.count - a.count,
    financialLoss: (a, b) => b.loss - a.loss,
    affectedUsers: (a, b) => b.users - a.users,
    resolutionTime: (a, b) => (b.resolution ?? -1) - (a.resolution ?? -1)
  };
  const groupDirection = document.getElementById("analysis-group-sort").value;
  const sortedGroups = insertionSort(groupRows, (a, b) => groupComparators[groupDirection](a, b) || a.name.localeCompare(b.name));
  document.getElementById("analysis-group-results").innerHTML = sortedGroups.length
    ? sortedGroups.map(group => `<tr><td>${escapeHtml(group.name)}</td><td>${numberFormat(group.count, 0)}</td><td>${records.length ? `${numberFormat(group.count / records.length * 100, 1)}%` : "—"}</td><td>${moneyFormat(group.loss)}</td><td>${numberFormat(group.users, 0)}</td><td>${group.resolution === null ? "—" : `${numberFormat(group.resolution, 1)} hrs`}</td></tr>`).join("")
    : `<tr><td colspan="6">No country or industry data for this selection.</td></tr>`;

  const classifyRisk = record => {
    const loss = validNumber(record.financialLoss);
    const users = validNumber(record.affectedUsers);
    const reasons = [];
    if (loss !== null && loss >= 10) reasons.push(`financial loss ${moneyFormat(loss)} ≥ $10M`);
    if (users !== null && users >= 75000) reasons.push(`affected users ${numberFormat(users, 0)} ≥ 75,000`);
    if (reasons.length) return { level: "High", reasons };
    if (loss !== null && loss >= 5) reasons.push(`financial loss ${moneyFormat(loss)} ≥ $5M`);
    if (users !== null && users >= 25000) reasons.push(`affected users ${numberFormat(users, 0)} ≥ 25,000`);
    if (reasons.length) return { level: "Medium", reasons };
    return {
      level: "Low",
      reasons: [
        loss === null ? "Financial loss unavailable" : "Financial loss below $5M",
        users === null ? "Affected-user count unavailable" : "Affected users below 25,000"
      ]
    };
  };
  const riskRank = { High: 0, Medium: 1, Low: 2 };
  const riskRecords = records.map(record => ({ record, ...classifyRisk(record) }));
  const riskCounts = { High: 0, Medium: 0, Low: 0 };
  for (const item of riskRecords) riskCounts[item.level] += 1;
  const riskSorted = insertionSort(riskRecords, (a, b) =>
    riskRank[a.level] - riskRank[b.level] ||
    (validNumber(b.record.financialLoss) ?? -1) - (validNumber(a.record.financialLoss) ?? -1) ||
    (validNumber(b.record.affectedUsers) ?? -1) - (validNumber(a.record.affectedUsers) ?? -1)
  ).slice(0, 8);
  document.getElementById("analysis-risk-results").innerHTML = `
    <div class="analysis-risk-counts">${["High", "Medium", "Low"].map(level => `<div class="analysis-risk-count ${level.toLowerCase()}"><strong>${level}</strong><b>${riskCounts[level]}</b><span>${records.length ? numberFormat(riskCounts[level] / records.length * 100, 1) : "0"}% of filtered incidents</span></div>`).join("")}</div>
    <h4>Highest-risk incidents</h4>
    ${riskSorted.length ? riskSorted.map(item => `<div class="analysis-risk-row"><span class="risk-badge ${item.level.toLowerCase()}">${item.level}</span><span><strong>${escapeHtml(recordLabel(item.record))}</strong><small>${item.reasons.map(escapeHtml).join("; ")}</small></span></div>`).join("") : `<div class="analysis-empty">No incidents match the current filters.</div>`}`;

  const groupMax = (items, valueOf) => {
    if (!items.length) return [];
    const highest = Math.max(...items.map(valueOf));
    return items.filter(item => valueOf(item) === highest);
  };
  const countryCounts = new Map();
  const industryCounts = new Map();
  for (const record of records) {
    const country = textValue(record, "country");
    const industry = textValue(record, "industry");
    if (country) countryCounts.set(country, (countryCounts.get(country) || 0) + 1);
    if (industry) industryCounts.set(industry, (industryCounts.get(industry) || 0) + 1);
  }
  const topCountryEntries = groupMax(Array.from(countryCounts), item => item[1]);
  const topIndustryEntries = groupMax(Array.from(industryCounts), item => item[1]);
  const totalsByIndustry = new Map();
  for (const record of records) {
    const industry = textValue(record, "industry");
    const loss = validNumber(record.financialLoss);
    if (industry && loss !== null) totalsByIndustry.set(industry, (totalsByIndustry.get(industry) || 0) + loss);
  }
  const topLossIndustries = groupMax(Array.from(totalsByIndustry), item => item[1]);
  const findings = [];
  if (topCountryEntries.length) findings.push(`Highest incident count by country: ${topCountryEntries.map(([name]) => name).join(", ")} (${topCountryEntries[0][1]} each).`);
  if (topIndustryEntries.length) findings.push(`Highest incident count by industry: ${topIndustryEntries.map(([name]) => name).join(", ")} (${topIndustryEntries[0][1]} each).`);
  for (const [label, field, format] of [
    ["Highest financial loss", "financialLoss", moneyFormat],
    ["Most affected users", "affectedUsers", value => `${numberFormat(value, 0)} users`],
    ["Longest resolution time", "resolutionTime", value => `${numberFormat(value, 1)} hrs`]
  ]) {
    const extremes = extremeRecords(records, field, "max");
    if (extremes.length) findings.push(`${label}: ${extremes.map(item => `${recordLabel(item.record)} (${format(item.value)})`).join("; ")}.`);
  }
  if (topLossIndustries.length) findings.push(`Highest total industry financial loss: ${topLossIndustries.map(([name]) => name).join(", ")} (${moneyFormat(topLossIndustries[0][1])} each).`);
  const pairs = records.map(record => [validNumber(record.financialLoss), validNumber(record.affectedUsers)])
    .filter(pair => pair[0] !== null && pair[1] !== null);
  if (pairs.length >= 2) {
    const meanLoss = pairs.reduce((sum, pair) => sum + pair[0], 0) / pairs.length;
    const meanUsers = pairs.reduce((sum, pair) => sum + pair[1], 0) / pairs.length;
    const covariance = pairs.reduce((sum, pair) => sum + (pair[0] - meanLoss) * (pair[1] - meanUsers), 0);
    const lossVariance = pairs.reduce((sum, pair) => sum + (pair[0] - meanLoss) ** 2, 0);
    const userVariance = pairs.reduce((sum, pair) => sum + (pair[1] - meanUsers) ** 2, 0);
    if (lossVariance > 0 && userVariance > 0) {
      const correlation = covariance / Math.sqrt(lossVariance * userVariance);
      const relationship = Math.abs(correlation) < 0.3 ? "weak linear relationship" : correlation > 0 ? "positive relationship" : "negative relationship";
      findings.push(`Financial loss and affected users show a ${relationship} (Pearson r = ${numberFormat(correlation, 2)}; ${pairs.length} complete records). This is correlation, not causation.`);
    }
  }
  document.getElementById("analysis-findings").innerHTML = findings.length
    ? findings.map(finding => `<div class="analysis-finding">${escapeHtml(finding)}</div>`).join("")
    : `<div class="analysis-empty">No findings can be calculated from the current selection.</div>`;
}

["analysis-year-filter", "analysis-country-filter", "analysis-industry-filter", "analysis-loss-order", "analysis-resolution-order", "analysis-group-by", "analysis-group-sort"].forEach(id => {
  document.getElementById(id).addEventListener("change", renderPhase3Analysis);
});
document.getElementById("analysis-reset-filters").addEventListener("click", () => {
  document.getElementById("analysis-year-filter").value = "";
  document.getElementById("analysis-country-filter").value = "";
  document.getElementById("analysis-industry-filter").value = "";
  renderPhase3Analysis();
});

function changeView(viewName) {
  document.querySelectorAll(".view").forEach(view => view.classList.toggle("active", view.id === `view-${viewName}`));
  document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.view === viewName));
  const active = document.querySelector(`.nav-item[data-view="${viewName}"]`);
  document.getElementById("breadcrumb-current").textContent = active ? active.textContent.trim().replace(/\s+/g, " ") : "Overview";
  if (viewName === "phase2") {
    renderPhase2Trees();
    renderGraph();
  }
}

function fieldElement(key) {
  return document.getElementById({
    country: "field-country", year: "field-year", industry: "field-industry",
    financialLoss: "field-loss", affectedUsers: "field-users", resolutionTime: "field-resolution"
  }[key]);
}

function openIncidentDialog(mode, record = null) {
  const dialog = document.getElementById("incident-dialog");
  incidentFormMode = mode;
  document.getElementById("incident-form").reset();
  document.getElementById("record-id").value = record ? record.id : "";
  const linkedInsert = mode === "linked-insert";
  const linkedUpdate = mode === "linked-update";
  document.getElementById("form-title").textContent = linkedInsert ? "Insert record" : linkedUpdate || mode === "edit" ? `Update ${record.id}` : mode === "add" ? "Add incident" : `Incident ${record.id}`;
  document.getElementById("form-eyebrow").textContent = linkedInsert ? "INSERT AT END OF LINKED LIST" : "INCIDENT RECORD";
  document.getElementById("save-incident").textContent = linkedInsert ? "Insert at end" : linkedUpdate ? "Update record" : mode === "edit" ? "Save changes" : "Save incident";
  document.querySelectorAll(".field-error").forEach(error => { error.textContent = ""; });
  for (const field of FIELDS) {
    const input = fieldElement(field);
    input.disabled = mode === "view";
    input.value = record ? record[field] : "";
  }
  document.getElementById("save-incident").classList.toggle("hidden", mode === "view");
  dialog.showModal();
  if (mode !== "view") fieldElement("country").focus();
}

function validateForm() {
  const errors = {};
  const country = fieldElement("country").value.trim();
  const industry = fieldElement("industry").value.trim();
  const yearText = fieldElement("year").value.trim();
  const lossText = fieldElement("financialLoss").value.trim();
  const usersText = fieldElement("affectedUsers").value.trim();
  const resolutionText = fieldElement("resolutionTime").value.trim();
  const year = Number(yearText);
  const loss = Number(lossText);
  const users = Number(usersText);
  const resolution = Number(resolutionText);
  if (!country) errors.country = "Country is required.";
  if (!yearText || !Number.isInteger(year) || year < 2015 || year > 2024) errors.year = "Enter a whole year from 2015 to 2024.";
  if (!industry) errors.industry = "Target industry is required.";
  if (!lossText || !Number.isFinite(loss) || loss < 0) errors.financialLoss = "Enter a number greater than or equal to 0.";
  if (!usersText || !Number.isInteger(users) || users < 0) errors.affectedUsers = "Enter a non-negative whole number.";
  if (!resolutionText || !Number.isFinite(resolution) || resolution < 0) errors.resolutionTime = "Enter a number greater than or equal to 0.";
  for (const field of FIELDS) document.getElementById(`error-${({
    country: "country", year: "year", industry: "industry", financialLoss: "loss",
    affectedUsers: "users", resolutionTime: "resolution"
  })[field]}`).textContent = errors[field] || "";
  return Object.keys(errors).length ? null : {
    country, year, industry, financialLoss: loss, affectedUsers: users, resolutionTime: resolution
  };
}

function nextIncidentId() {
  let maximum = 0;
  for (const record of incidents) {
    const match = /^INC-(\d+)$/.exec(record.id);
    if (match) maximum = Math.max(maximum, Number(match[1]));
  }
  const storedSequence = Number(localStorage.getItem(ID_SEQUENCE_KEY));
  const nextSequence = Math.max(maximum + 1, Number.isInteger(storedSequence) && storedSequence > 0 ? storedSequence : 1);
  localStorage.setItem(ID_SEQUENCE_KEY, String(nextSequence + 1));
  return `INC-${String(nextSequence).padStart(4, "0")}`;
}

function handleIncidentForm(event) {
  event.preventDefault();
  const values = validateForm();
  if (!values) return;
  const id = document.getElementById("record-id").value;
  if (incidentFormMode === "linked-insert") {
    const record = { id: nextIncidentId(), ...values };
    incidents.push(record);
    incidentList.insertAtEnd(record);
    addOperation("Inserted new incident");
    showToast("Record inserted successfully.");
  } else if (id) {
    const record = incidents.find(item => item.id === id);
    if (!record) {
      showToast("This incident could not be found.");
      return;
    }
    Object.assign(record, values);
    if (incidentFormMode === "linked-update") {
      const lookup = incidentList.findById(id);
      if (lookup.node !== null) lookup.node.data = record;
      addOperation("Updated record");
      showToast("Record updated successfully.");
    } else {
      addOperation(`Edited ${record.id}`);
      showToast(`${record.id} updated.`);
    }
  } else {
    const record = { id: nextIncidentId(), ...values };
    incidents.unshift(record);
    incidentList.insertAtEnd(record);
    addOperation(`Added ${record.id}`);
    showToast(`${record.id} added.`);
  }
  persistRecords();
  renderAll();
  document.getElementById("incident-dialog").close();
}

function handleRecordAction(action, id) {
  const record = incidents.find(item => item.id === id);
  if (!record) {
    showToast("This incident could not be found.");
    return;
  }
  if (action === "view" || action === "edit") {
    openIncidentDialog(action, record);
  } else if (action === "delete") {
    if (!window.confirm(`Delete ${record.id}? This action cannot be undone.`)) return;
    incidentList.deleteById(id);
    incomingQueue.removeById(id);
    incidents = incidents.filter(item => item.id !== id);
    addOperation(`Deleted ${record.id}`);
    persistRecords();
    renderAll();
    showToast(`${record.id} deleted.`);
  }
}

document.querySelectorAll("[data-view]").forEach(button => button.addEventListener("click", () => changeView(button.dataset.view)));
document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => document.getElementById("incident-dialog").close()));
document.getElementById("incident-dialog").addEventListener("click", event => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});
document.getElementById("incident-form").addEventListener("submit", handleIncidentForm);
document.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  if (button.dataset.action === "add") openIncidentDialog("add");
  else if (button.dataset.id) handleRecordAction(button.dataset.action, button.dataset.id);
});
for (const id of ["search-input", "country-filter", "industry-filter", "year-filter"]) {
  document.getElementById(id).addEventListener(id === "search-input" ? "input" : "change", renderIncidentTable);
}
document.querySelectorAll(".sort-button").forEach(button => button.addEventListener("click", () => {
  const key = button.dataset.sort;
  currentSort = { key, direction: currentSort.key === key && currentSort.direction === "asc" ? "desc" : "asc" };
  renderIncidentTable();
}));
document.getElementById("list-insert").addEventListener("click", () => openIncidentDialog("linked-insert"));
document.getElementById("list-update").addEventListener("click", () => {
  const id = document.getElementById("list-update-select").value;
  const { node } = incidentList.findById(id);
  if (node === null) {
    showToast("Select a record to update.");
    return;
  }
  openIncidentDialog("linked-update", node.data);
});
document.getElementById("list-delete").addEventListener("click", () => {
  const id = document.getElementById("list-delete-select").value;
  const { data } = incidentList.deleteById(id);
  if (data === null) {
    showToast("Select a record to delete.");
    return;
  }
  incidents = incidents.filter(record => record.id !== id);
  incomingQueue.removeById(id);
  addOperation("Deleted record");
  persistRecords();
  renderAll();
  showToast("Record deleted successfully.");
});
document.getElementById("list-search").addEventListener("click", () => {
  const field = document.getElementById("list-search-field").value;
  const value = document.getElementById("list-search-value").value.trim();
  const result = document.getElementById("list-result");
  if (!value) {
    result.className = "result-box error";
    result.textContent = "Enter a value to search for.";
    return;
  }
  const found = incidentList.search(field, value);
  addOperation("Searched for record");
  const trace = found.visited.map((record, index) =>
    `<div class="search-step"><span>${index === 0 ? "HEAD" : "↓"} ${escapeHtml(record.id)}</span><b>${index + 1 === found.checked && found.record ? "MATCH" : `Compare node ${index + 1}`}</b></div>`
  ).join("");
  const fieldValue = field === "financialLoss" && !Number.isNaN(Number(value)) ? moneyFormat(Number(value)) :
    field === "affectedUsers" ? numberFormat(Number(value), 0) : escapeHtml(value);
  result.className = `result-box ${found.record ? "success" : "error"}`;
  result.innerHTML = `<strong>Search result</strong><div>Search value: ${escapeHtml(FIELD_NAMES[field])} = ${fieldValue}</div><div>Nodes checked: ${found.checked}</div><div>${found.record ? "✓ Record found" : "✗ Record not found."}</div>${trace}${found.record ? renderRecordDetails(found.record) : ""}`;
  result.classList.remove("hidden");
  renderPhase1();
});
document.getElementById("list-display").addEventListener("click", () => {
  const records = incidentList.toArray();
  addOperation("Displayed linked list");
  const output = document.getElementById("list-display-output");
  output.innerHTML = `<strong>HEAD</strong>${records.map(record =>
    `<span class="display-node">↓<br>[${escapeHtml(record.country)} | ${record.year} | ${escapeHtml(record.industry)} | ${moneyFormat(record.financialLoss)} | ${numberFormat(record.affectedUsers, 0)} | ${numberFormat(record.resolutionTime, 1)}h]</span>`
  ).join("")}<strong>↓<br>NULL</strong>`;
  output.classList.remove("hidden");
  renderPhase1();
});
document.getElementById("list-size").addEventListener("click", () => {
  const size = incidentList.count();
  addOperation("Calculated linked-list size");
  const result = document.getElementById("list-result");
  result.className = "result-box success";
  result.textContent = `Current linked list size: ${size} ${size === 1 ? "node" : "nodes"}. Counted by traversing from HEAD.`;
  result.classList.remove("hidden");
  renderPhase1();
});

document.getElementById("enqueue-button").addEventListener("click", () => {
  const id = document.getElementById("queue-incident").value;
  const { node } = incidentList.findById(id);
  if (node === null) {
    showToast("Add an incident before using the incoming queue.");
    return;
  }
  incomingQueue.enqueue(node.data);
  addOperation(`Enqueued incident ${node.data.id}`);
  const result = document.getElementById("queue-result");
  result.className = "result-box success";
  result.textContent = `${node.data.id} enqueued at the rear. Queue size: ${incomingQueue.size}.`;
  result.classList.remove("hidden");
  renderPhase1();
});
document.getElementById("dequeue-button").addEventListener("click", () => {
  if (incomingQueue.size === 0) {
    showToast("The incoming queue is empty.");
    return;
  }
  const processed = incomingQueue.dequeue();
  addOperation(`Dequeued incident ${processed.id}`);
  const result = document.getElementById("queue-result");
  result.className = "result-box success";
  result.textContent = `${processed.id} removed from the front. Queue size: ${incomingQueue.size}.`;
  result.classList.remove("hidden");
  renderPhase1();
});
document.getElementById("queue-peek").addEventListener("click", () => {
  const front = incomingQueue.peek();
  addOperation("Peeked at incoming queue");
  const result = document.getElementById("queue-result");
  result.className = `result-box ${front ? "success" : ""}`;
  result.innerHTML = front ? `<strong>Front incident (not removed)</strong>${renderRecordDetails(front)}<div>Queue size: ${incomingQueue.size}</div>` : "Queue is empty; there is no front incident.";
  result.classList.remove("hidden");
  renderPhase1();
});
document.getElementById("queue-display").addEventListener("click", () => {
  const records = incomingQueue.toArray();
  addOperation("Displayed incoming queue");
  const result = document.getElementById("queue-result");
  result.className = "result-box";
  result.innerHTML = `<strong>Queue contents · ${incomingQueue.size} records</strong>${records.length ? records.map(record => `<div>${escapeHtml(record.id)} · ${escapeHtml(record.country)} · ${escapeHtml(record.industry)}</div>`).join("") : "<div>Queue is empty.</div>"}`;
  result.classList.remove("hidden");
  renderPhase1();
});

document.getElementById("stack-push").addEventListener("click", () => {
  const action = document.getElementById("stack-action-input").value.trim();
  if (!action) {
    showToast("Enter an action to push onto the stack.");
    return;
  }
  operationStack.push(action);
  document.getElementById("stack-action-input").value = "";
  const result = document.getElementById("stack-result");
  result.className = "result-box success";
  result.textContent = `Pushed action: ${action}`;
  result.classList.remove("hidden");
  renderPhase1();
});
document.getElementById("stack-pop").addEventListener("click", () => {
  const action = operationStack.pop();
  const result = document.getElementById("stack-result");
  result.className = `result-box ${action ? "success" : ""}`;
  result.textContent = action ? `Popped action: ${action.message}` : "Stack is empty; nothing to pop.";
  result.classList.remove("hidden");
  renderPhase1();
});
document.getElementById("stack-peek").addEventListener("click", () => {
  const action = operationStack.peek();
  const result = document.getElementById("stack-result");
  result.className = `result-box ${action ? "success" : ""}`;
  result.textContent = action ? `Top action (not removed): ${action.message}` : "Stack is empty; there is no top action.";
  result.classList.remove("hidden");
});
document.getElementById("stack-display").addEventListener("click", () => {
  const actions = operationStack.toArray();
  const result = document.getElementById("stack-result");
  result.className = "result-box";
  result.innerHTML = `<strong>Stack · ${operationStack.size} actions</strong>${actions.length ? actions.map((action, index) => `<div>${index === 0 ? "TOP → " : ""}${escapeHtml(action.message)}</div>`).join("") : "<div>Stack is empty.</div>"}`;
  result.classList.remove("hidden");
});
document.getElementById("stack-clear").addEventListener("click", () => {
  operationStack.clear();
  const result = document.getElementById("stack-result");
  result.className = "result-box success";
  result.textContent = "Action stack cleared.";
  result.classList.remove("hidden");
  renderPhase1();
});
document.getElementById("bracket-button").addEventListener("click", () => {
  const expression = document.getElementById("bracket-input").value;
  const stack = new ExpressionStack();
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const operations = [];
  let valid = true;
  let charactersProcessed = 0;
  let pushes = 0;
  let pops = 0;
  for (const character of expression) {
    charactersProcessed += 1;
    if (character === "(" || character === "[" || character === "{") {
      stack.push(character);
      pushes += 1;
      operations.push(`PUSH ${character}`);
    } else if (Object.hasOwn(pairs, character)) {
      const popped = stack.pop();
      if (popped !== null) {
        pops += 1;
        operations.push(`POP ${popped}`);
      } else operations.push("POP — empty stack");
      if (popped !== pairs[character]) valid = false;
    }
  }
  valid = valid && stack.size === 0;
  const result = document.getElementById("bracket-result");
  result.className = `result-box ${valid ? "success" : "error"}`;
  result.innerHTML = `<strong>${valid ? "✓ Balanced Expression" : "✗ Unbalanced Expression"}</strong><div>Characters processed: ${charactersProcessed}</div><div>Push operations: ${pushes} · Pop operations: ${pops}</div><div>Final result: ${valid ? "Balanced" : "Unbalanced"}</div>`;
  document.getElementById("bracket-operations").innerHTML = operations.map(operation => `<span class="operation-chip">${escapeHtml(operation)}</span>`).join("") || `<span class="muted">No bracket operations were needed.</span>`;
  addOperation("Validated bracket expression");
  renderPhase1();
});
document.getElementById("run-recursion").addEventListener("click", () => {
  const operation = document.getElementById("recursion-operation").value;
  const outcome = recursiveIncidentAnalysis(incidentList.head, operation);
  const result = document.getElementById("recursion-result");
  let callSequence = [];
  if (operation === "count") {
    for (let value = outcome.calls.length - 1; value >= 0; value -= 1) callSequence.push(value);
  } else {
    for (let value = 0; value < outcome.calls.length; value += 1) callSequence.push(value + 1);
  }
  const calls = callSequence.length > 18
    ? `${callSequence.slice(0, 9).join(" → ")} → ... → ${callSequence.slice(-5).join(" → ")}`
    : callSequence.join(" → ");
  const records = incidentList.toArray();
  let description = "";
  let value = "";
  if (operation === "count") {
    description = `Recursive calls: ${calls}<br>Base case: 0`;
    value = `Total incidents: ${outcome.value}`;
  } else if (operation === "loss") {
    description = `Recursive calculation: ${records.map(record => numberFormat(record.financialLoss, 2)).join(" + ") || "0"}`;
    value = `Total financial loss: ${moneyFormat(outcome.value)} Million`;
  } else if (operation === "users") {
    description = `Recursive calculation: ${records.map(record => numberFormat(record.affectedUsers, 0)).join(" + ") || "0"}`;
    value = `Total affected users: ${numberFormat(outcome.value, 0)}`;
  } else if (operation === "time") {
    description = `Recursive calculation: ${records.map(record => numberFormat(record.resolutionTime, 1)).join(" + ") || "0"}`;
    value = `Total resolution time: ${numberFormat(outcome.value, 1)} hours`;
  } else {
    description = `Recursive calls: ${calls}<br>Base case: no incident`;
    value = outcome.value ? `Maximum financial loss · ${renderRecordDetails(outcome.value)}` : "No incident records.";
  }
  result.className = "result-box success";
  result.innerHTML = `<strong>${value}</strong><div>${description}</div><div>Recursive calls made: ${outcome.calls}</div>`;
  addOperation("Ran recursive threat analysis");
  renderPhase1();
});
document.getElementById("bst-insert").addEventListener("click", () => {
  const id = document.getElementById("bst-insert-record").value;
  if (!incidents.slice(0, 11).some(record => record.id === id)) {
    showToast("Choose an available incident to insert.");
    return;
  }
  bstInsertedRecordIds.push(id);
  bstTraversalRun += 1;
  bstTraversalNode = null;
  renderPhase2Trees();
});
document.getElementById("bst-search").addEventListener("click", () => {
  const input = document.getElementById("bst-search-value");
  const target = Number(input.value);
  if (input.value.trim() === "" || !Number.isFinite(target) || target < 0) {
    bstSearchState = null;
    const box = document.getElementById("bst-search-result");
    box.className = "result-box bst-result error";
    box.textContent = "Enter a financial loss value greater than or equal to zero.";
    renderPhase2Trees();
    return;
  }
  const bst = buildIncidentBst();
  const search = bst.search(target);
  bstSearchState = {
    target,
    found: search.node !== null,
    comparisons: search.comparisons,
    path: search.path
  };
  renderBstSearchResult(bstSearchState);
  renderTree(bst.root, "bst-visualization", bstSearchState);
});
document.getElementById("bst-search-value").addEventListener("keydown", event => {
  if (event.key === "Enter") document.getElementById("bst-search").click();
});
document.querySelectorAll("[data-traversal]").forEach(button => button.addEventListener("click", () => {
  runBstInorderTraversal();
}));
async function runGraphTraversal(traversalFunction) {
  const start = document.getElementById("graph-start").value;
  const graph = buildGraph();
  const result = traversalFunction(graph, start);
  const method = result.method;
  const run = ++graphTraversalRun;
  graphTraversalState = { ...result, visited: [], edges: [] };
  document.getElementById("graph-bfs").classList.toggle("active", method === "bfs");
  document.getElementById("graph-dfs").classList.toggle("active", method === "dfs");
  renderGraphResult(graphTraversalState);
  renderGraphVisual();
  for (let index = 0; index < result.visited.length; index += 1) {
    if (run !== graphTraversalRun) return;
    const visited = result.visited.slice(0, index + 1);
    const visitedNodes = new Set(visited);
    graphTraversalState = {
      ...result,
      visited,
      edges: result.edges.filter(([, target]) => visitedNodes.has(target))
    };
    renderGraphResult(graphTraversalState);
    renderGraphVisual();
    await new Promise(resolve => window.setTimeout(resolve, 180));
  }
}
document.getElementById("graph-bfs").addEventListener("click", () => runGraphTraversal(traverseGraphBfs));
document.getElementById("graph-dfs").addEventListener("click", () => runGraphTraversal(traverseGraphDfs));
document.getElementById("graph-start").addEventListener("change", () => {
  graphTraversalRun += 1;
  graphTraversalState = null;
  document.getElementById("graph-bfs").classList.remove("active");
  document.getElementById("graph-dfs").classList.remove("active");
  renderGraph();
});
document.getElementById("linear-run").addEventListener("click", () => {
  const key = document.getElementById("linear-field").value;
  const query = document.getElementById("linear-query").value.trim().toLowerCase();
  const found = query ? incidents.filter(record => String(record[key]).toLowerCase().includes(query)) : [];
  document.getElementById("linear-results").innerHTML = query
    ? `<div class="optimization-summary">Linear search · ${found.length} matching records</div>`
    : `<div class="result-box">Enter a search value.</div>`;
  if (query) displayRows("linear-results", found, key);
});
document.getElementById("binary-run").addEventListener("click", () => {
  const key = document.getElementById("binary-field").value;
  const query = document.getElementById("binary-query").value.trim();
  const value = Number(query);
  if (!query || !Number.isFinite(value)) {
    document.getElementById("binary-results").innerHTML = `<div class="result-box">Enter a valid numeric value.</div>`;
    return;
  }
  const found = binarySearchRecords(incidents, key, value);
  document.getElementById("binary-results").innerHTML = `<div class="optimization-summary">Binary search · ${found.length} exact matches for ${escapeHtml(recordFieldText({ [key]: value }, key))}</div>`;
  displayRows("binary-results", found, key);
});
document.getElementById("sort-run").addEventListener("click", () => {
  const key = document.getElementById("sort-field").value;
  const algorithm = document.getElementById("sort-algorithm").value;
  const direction = document.getElementById("sort-direction").value;
  const result = sortRecords(incidents, key, direction, algorithm);
  document.getElementById("sort-results").innerHTML = `<div class="optimization-summary">${algorithm === "merge" ? "Merge Sort" : "Insertion Sort"} · ${result.length} incidents · ${direction === "asc" ? "ascending" : "descending"}</div>`;
  displayRows("sort-results", result, key, result.length);
});
document.getElementById("priority-run").addEventListener("click", () => {
  const ranked = insertionSort(incidents, (left, right) => impactValue(right) / resourceCost(right) - impactValue(left) / resourceCost(left));
  document.getElementById("priority-results").innerHTML = ranked.map((record, index) =>
    `<div class="priority-row"><span>${numberFormat(index + 1, 0)}. <b>${escapeHtml(record.id)}</b> · ${escapeHtml(record.country)} · ${escapeHtml(record.industry)}</span><strong>${numberFormat(impactValue(record) / resourceCost(record), 2)} impact/hr</strong></div>`
  ).join("") || `<div class="result-box">No incidents to prioritize.</div>`;
});
document.getElementById("phase4-run-greedy").addEventListener("click", runPhase4Greedy);
["resource-limit", "phase4-max-incidents", "greedy-criterion"].forEach(id => {
  const control = document.getElementById(id);
  control.addEventListener("input", invalidatePhase4Results);
  control.addEventListener("change", invalidatePhase4Results);
});

try {
  persistRecords();
  renderAll();
  document.getElementById("priority-run").click();
} catch (error) {
  console.error("IncidentIQ could not initialize its local data:", error);
  showToast("Incident data could not be initialized. Check browser storage permissions.");
}

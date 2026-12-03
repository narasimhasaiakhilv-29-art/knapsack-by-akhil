(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const sampleItems = [
    { name: "Laptop", weight: 5, value: 30 },
    { name: "Camera", weight: 4, value: 25 },
    { name: "Books", weight: 6, value: 20 },
    { name: "Headphones", weight: 3, value: 15 }
  ];
  const algorithms = {
    brute: {
      title: "Brute force", subtitle: "Check every possible combination.", badge: "EXHAUSTIVE SEARCH",
      time: "O(n × 2ⁿ)", space: "O(n)", note: "There are 2ⁿ possible subsets, and this implementation checks up to n items in each subset. The working memory stores the current and best selections.",
      steps: ["Start with an empty selection and a best value of zero.", "Generate every possible subset of the available items.", "Add the weights and values in each subset.", "Ignore subsets that exceed the capacity; keep the valid subset with the highest value."]
    },
    backtracking: {
      title: "Backtracking", subtitle: "Build choices recursively and undo them when returning.", badge: "RECURSIVE SEARCH",
      time: "O(2ⁿ)", space: "O(n)", note: "In the worst case it explores two choices per item. The recursion depth and current selection need at most O(n) extra space.",
      steps: ["Begin at the first item with zero weight and zero value.", "For each item, explore the choice to leave it out.", "Explore the choice to include it, provided the capacity is not exceeded.", "Undo the choice when returning from recursion and keep the best complete valid selection."]
    },
    dp: {
      title: "Dynamic programming", subtitle: "Solve smaller capacity problems and reuse their answers.", badge: "MEMOIZED TABLE",
      time: "O(n × W)", space: "O(n × W)", note: "The table has (n + 1) rows and (W + 1) columns. W is the integer capacity, so this is pseudo-polynomial time and space.",
      steps: ["Create a table where each cell represents the best value for some items and capacity.", "For each item and each capacity, compare leaving the item out with including it.", "Store the larger value in the table so earlier work is reused.", "Trace backwards through the table to identify which items make the best value."]
    },
    bnb: {
      title: "Branch and bound", subtitle: "Explore promising choices and prune branches that cannot win.", badge: "UPPER-BOUND PRUNING",
      time: "O(2ⁿ) worst", space: "O(n)", note: "The worst case still explores an exponential number of nodes. This depth-first implementation stores only the recursion path and current best selection, using O(n) extra space.",
      steps: ["Sort items by value per unit of weight to explore promising items first.", "At each node, branch into including or excluding the next item.", "Calculate an optimistic upper bound by allowing a fraction of the remaining item at the end.", "If that bound cannot beat the best value already found, stop exploring that branch."]
    }
  };
  let items = sampleItems.map(x => ({ ...x }));
  let active = "brute";
  let results = null;

  function showMessage(message, type) {
    $("message").textContent = message || "";
    $("message").className = "message" + (type ? " " + type : "");
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }
  function renderItems() {
    $("itemsBody").innerHTML = items.map((item, i) => `
      <tr>
        <td><input aria-label="Item ${i + 1} name" data-index="${i}" data-field="name" type="text" maxlength="24" value="${escapeHtml(item.name)}"></td>
        <td><input aria-label="Item ${i + 1} weight" data-index="${i}" data-field="weight" type="number" min="1" step="1" value="${item.weight}"></td>
        <td><input aria-label="Item ${i + 1} value" data-index="${i}" data-field="value" type="number" min="1" step="1" value="${item.value}"></td>
        <td><button class="remove-item" type="button" data-remove="${i}" aria-label="Remove ${escapeHtml(item.name)}">×</button></td>
      </tr>`).join("");
    $("itemCount").textContent = `${items.length} item${items.length === 1 ? "" : "s"} added`;
    updateOverview();
  }
  function updateOverview() {
    const capacity = Number($("capacity").value) || 0;
    const totalWeight = items.reduce((s, x) => s + (Number(x.weight) || 0), 0);
    const totalValue = items.reduce((s, x) => s + (Number(x.value) || 0), 0);
    $("metricItems").textContent = items.length;
    $("metricCapacity").textContent = capacity;
    $("metricWeight").textContent = totalWeight;
    $("metricValue").textContent = totalValue;
    $("capacityLabel").textContent = `${capacity} kg`;
    $("capacityFill").style.width = `${capacity > 0 ? Math.min(100, totalWeight / capacity * 100) : 0}%`;
  }
  function validate() {
    const capacity = Number($("capacity").value);
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 1000) return "Capacity must be a whole number from 1 to 1,000 kg.";
    if (items.length < 1) return "Please add at least one item.";
    if (items.length > 20) return "Please use 20 items or fewer so every algorithm can run smoothly.";
    const names = new Set();
    for (const item of items) {
      if (!item.name || !item.name.trim()) return "Every item needs a name.";
      if (names.has(item.name.trim().toLowerCase())) return "Item names must be unique. Please rename the duplicate.";
      names.add(item.name.trim().toLowerCase());
      if (!Number.isInteger(Number(item.weight)) || Number(item.weight) < 1 || Number(item.weight) > 1000) return `Weight for "${item.name}" must be a whole number from 1 to 1,000.`;
      if (!Number.isInteger(Number(item.value)) || Number(item.value) < 1 || Number(item.value) > 1000000) return `Value for "${item.name}" must be a whole number from 1 to 1,000,000.`;
    }
    return "";
  }
  function renderAlgorithm() {
    const info = algorithms[active];
    $("algoEyebrow").textContent = `APPROACH 0${Object.keys(algorithms).indexOf(active) + 1}`;
    $("algoTitle").textContent = info.title;
    $("algoSubtitle").textContent = info.subtitle;
    $("algoBadge").textContent = info.badge;
    $("stepsList").innerHTML = info.steps.map(s => `<li>${s}</li>`).join("");
    $("timeComplexity").textContent = info.time;
    $("spaceComplexity").textContent = info.space;
    $("complexityNote").textContent = info.note;
    document.querySelectorAll(".algorithm-tab").forEach(tab => {
      const selected = tab.dataset.algo === active;
      tab.classList.toggle("active", selected);
      tab.setAttribute("aria-selected", String(selected));
    });
    renderResult();
  }
  function renderResult() {
    if (!results) {
      $("resultValue").textContent = "—";
      $("resultWeight").textContent = "—";
      $("resultCount").textContent = "—";
      $("selectedItems").innerHTML = '<span class="empty-result">Run the algorithms to see the selected items.</span>';
      $("algorithmRunInfo").textContent = "No run yet";
      return;
    }
    const result = results[active];
    $("resultValue").textContent = result.value;
    $("resultWeight").textContent = `${result.weight} kg`;
    $("resultCount").textContent = result.indices.length;
    $("selectedItems").innerHTML = result.indices.length
      ? result.indices.map(i => `<span class="item-chip">${escapeHtml(items[i].name)} · ${items[i].weight} kg</span>`).join("")
      : '<span class="empty-result">No items selected (all values may be less useful than the capacity).</span>';
    $("algorithmRunInfo").textContent = `${items.length} items · capacity ${$("capacity").value} kg`;
  }
  function renderComparison() {
    const rows = [
      ["brute", "Brute force", "O(n × 2ⁿ)", "O(n)", "All combinations"],
      ["backtracking", "Backtracking", "O(2ⁿ)", "O(n)", "Pruned search"],
      ["dp", "Dynamic programming", "O(n × W)", "O(n × W)", "Stored subproblems"],
      ["bnb", "Branch & bound", "O(2ⁿ) worst", "O(n)", "Upper-bound pruning"]
    ];
    $("comparisonBody").innerHTML = rows.map(([key, name, time, space, strategy]) => {
      const value = results ? results[key].value : null;
      return `<tr><td>${name}</td><td>${time}</td><td>${space}</td><td>${strategy}</td><td class="${results ? "done" : "pending"}">${results ? value : "Not run"}</td></tr>`;
    }).join("");
  }
  function solveAll() {
    // Read the latest visible form values before validation and solving.
    const error = validate();
    if (error) {
      showMessage(error, "error");
      $("runStatus").textContent = "Check your input";
      return;
    }
    const capacity = Number($("capacity").value);
    const cleanItems = items.map(x => ({ name: x.name.trim(), weight: Number(x.weight), value: Number(x.value) }));
    const start = performance.now();
    results = {
      brute: KnapsackAlgorithms.bruteForce(cleanItems, capacity),
      backtracking: KnapsackAlgorithms.backtracking(cleanItems, capacity),
      dp: KnapsackAlgorithms.dynamicProgramming(cleanItems, capacity),
      bnb: KnapsackAlgorithms.branchAndBound(cleanItems, capacity)
    };
    const elapsed = (performance.now() - start).toFixed(2);
    const values = Object.values(results).map(x => x.value);
    if (!values.every(v => v === values[0])) {
      showMessage("A result mismatch was detected. Please review the input.", "error");
      return;
    }
    showMessage("Success! All four approaches found the same optimal value.", "success");
    $("runStatus").textContent = "All algorithms completed";
    $("algorithmRunInfo").textContent = `All four completed · ${elapsed} ms total`;
    renderResult();
    renderComparison();
  }

  $("itemsBody").addEventListener("change", event => {
    const target = event.target;
    if (!target.dataset.field) return;
    const i = Number(target.dataset.index);
    items[i][target.dataset.field] = target.dataset.field === "name" ? target.value : Number(target.value);
    results = null; $("runStatus").textContent = "Input changed"; renderItems(); renderResult(); renderComparison();
  });
  $("itemsBody").addEventListener("click", event => {
    const index = event.target.dataset.remove;
    if (index === undefined) return;
    items.splice(Number(index), 1); results = null; renderItems(); renderResult(); renderComparison(); showMessage("");
  });
  $("capacity").addEventListener("input", () => { results = null; updateOverview(); renderResult(); renderComparison(); $("runStatus").textContent = "Input changed"; });
  $("addItem").addEventListener("click", () => {
    const name = $("newName").value.trim();
    const weight = Number($("newWeight").value);
    const value = Number($("newValue").value);
    if (!name || !Number.isInteger(weight) || weight < 1 || !Number.isInteger(value) || value < 1) {
      showMessage("Enter an item name and positive whole-number weight and value."); return;
    }
    if (items.length >= 20) { showMessage("Maximum 20 items allowed."); return; }
    if (items.some(x => x.name.toLowerCase() === name.toLowerCase())) { showMessage("An item with that name already exists."); return; }
    items.push({ name, weight, value });
    ["newName", "newWeight", "newValue"].forEach(id => $(id).value = "");
    results = null; renderItems(); renderResult(); renderComparison(); showMessage("Item added successfully.", "success");
  });
  $("resetSample").addEventListener("click", () => {
    items = sampleItems.map(x => ({ ...x })); $("capacity").value = 15; results = null;
    renderItems(); renderResult(); renderComparison(); showMessage("Sample data loaded.", "success"); $("runStatus").textContent = "Waiting for input";
  });
  $("solveAll").addEventListener("click", solveAll);
  document.querySelectorAll(".algorithm-tab").forEach(tab => tab.addEventListener("click", () => {
    active = tab.dataset.algo; renderAlgorithm();
  }));

  renderItems(); renderAlgorithm(); renderComparison();
})();
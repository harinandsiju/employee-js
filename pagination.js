let rowsPerPage = []; // default, can be overridden by dropdown
let currentPage = 1;
let employeesData = [];

const tableBody = document.getElementById("tbody");
const pagination = document.getElementById("pagination");
const rowsDropdownBtn = document.getElementById("rowsDropdownBtn");
const rowsDropdownMenu = document.getElementById("rowsDropdownMenu");

// ---- Fetch employees & init ------------------------------------------------
async function fetchEmployeesAndInit() {
  try {
    const res = await fetch("http://localhost:3000/employees");
    if (!res.ok) throw new Error("Failed to fetch employees");
    employeesData = await res.json();
    window.employeesCache = employeesData;

    // ✅ Update total employee count in UI
    const totalSpan = document.querySelector(".pagination-info span");
    if (totalSpan) totalSpan.textContent = `of ${employeesData.length}`;

    // ✅ Build dynamic dropdown based on total employees
    buildRowsDropdown(employeesData.length);

    // Read initial dropdown value if exists
    if (rowsDropdownBtn && rowsDropdownBtn.textContent) {
      const match = rowsDropdownBtn.textContent.trim().match(/^(\d+)/);
      if (match) rowsPerPage = parseInt(match[1], 10);
    }

    renderPage(currentPage);
    renderPaginationControls();
  } catch (err) {
    console.error(err);
    if (tableBody) {
      tableBody.innerHTML =
        `<tr><td colspan="8" class="text-center text-danger">Failed to load employees</td></tr>`;
    }
  }
}

// ---- Render table page -----------------------------------------------------
function renderPage(page) {
  if (!tableBody) return;
  tableBody.innerHTML = "";

  if (!Array.isArray(employeesData) || employeesData.length === 0) {
    tableBody.innerHTML =
      `<tr><td colspan="8" class="text-center text-muted">No employees found</td></tr>`;
    return;
  }

  const start = (page - 1) * rowsPerPage;
  const end = start + rowsPerPage;
  const pageItems = employeesData.slice(start, end);

  tableBody.innerHTML = pageItems.map((emp, idx) => {
    const displayIndex = start + idx + 1;
    const dobText = (typeof formatDateDisplay === "function") ? formatDateDisplay(emp.dob) : (emp.dob || "-");

    return `
      <tr>
        <td>${displayIndex}</td>
        <td>
          <img src="http://localhost:3000/employees/${emp.id}/avatar?${Date.now()}"
               alt="Avatar" class="rounded-circle me-2" style="width:40px;height:40px;object-fit:cover;">
          ${emp.salutation || ""} ${emp.firstName || ""} ${emp.lastName || ""}
        </td>
        <td>${emp.email || ""}</td>
        <td>${emp.phone || ""}</td>
        <td>${emp.gender || ""}</td>
        <td>${dobText}</td>
        <td>${emp.country || ""}</td>
        <td>
          <div class="dropdown">
            <button class="btn btn-outline-primary btn-sm rounded-pill px-3" type="button" data-bs-toggle="dropdown">
              <i class="fa-solid fa-bars-staggered"></i>
            </button>
            <ul class="dropdown-menu">
              <li>
                <button class="dropdown-item view-btn" data-index="${start + idx}" data-id="${emp.id}">
                  <i class="fa-solid fa-eye"></i> View
                </button>
              </li>
              <li>
                <button class="dropdown-item edit-btn" data-index="${start + idx}" data-id="${emp.id}">
                  <i class="fa-solid fa-pen-to-square"></i> Edit
                </button>
              </li>
              <li>
                <button class="dropdown-item delete-btn text-danger" data-index="${start + idx}" data-id="${emp.id}">
                  <i class="fa-solid fa-trash"></i> Delete
                </button>
              </li>
            </ul>
          </div>
        </td>
      </tr>`;
  }).join("");
}

// ---- Render pagination controls --------------------------------------------
function renderPaginationControls() {
  if (!pagination) return;
  pagination.innerHTML = "";

  const pageCount = Math.max(1, Math.ceil(employeesData.length / rowsPerPage));

  // Prev
  const prevLi = document.createElement("li");
  prevLi.className = `page-item ${currentPage === 1 ? "disabled" : ""}`;
  prevLi.innerHTML = `<a class="page-link" href="#">Previous</a>`;
  prevLi.addEventListener("click", e => {
    e.preventDefault();
    if (currentPage > 1) { currentPage--; renderPage(currentPage); renderPaginationControls(); }
  });
  pagination.appendChild(prevLi);

  // Page numbers
  for (let i = 1; i <= pageCount; i++) {
    const li = document.createElement("li");
    li.className = `page-item ${currentPage === i ? "active" : ""}`;
    li.innerHTML = `<a class="page-link" href="#">${i}</a>`;
    li.addEventListener("click", e => {
      e.preventDefault();
      currentPage = i;
      renderPage(currentPage);
      renderPaginationControls();
    });
    pagination.appendChild(li);
  }

  // Next
  const nextLi = document.createElement("li");
  nextLi.className = `page-item ${currentPage === pageCount ? "disabled" : ""}`;
  nextLi.innerHTML = `<a class="page-link" href="#">Next</a>`;
  nextLi.addEventListener("click", e => {
    e.preventDefault();
    if (currentPage < pageCount) { currentPage++; renderPage(currentPage); renderPaginationControls(); }
  });
  pagination.appendChild(nextLi);
}

// ---- Build rows-per-page dropdown dynamically -----------------------------
function buildRowsDropdown(total) {
  if (!rowsDropdownMenu || !rowsDropdownBtn) return;

  rowsDropdownMenu.innerHTML = ""; // clear existing

  // Base options
  const baseOptions = [1, 3, 5, 10];
  baseOptions.forEach(num => {
    if (num < total) {
      const li = document.createElement("li");
      li.innerHTML = `<a class="dropdown-item" href="#" data-rows="${num}">${num}</a>`;
      rowsDropdownMenu.appendChild(li);
    }
  });

  // Always add "All" option
  const liAll = document.createElement("li");
  liAll.innerHTML = `<a class="dropdown-item" href="#" data-rows="all">All (${total})</a>`;
  rowsDropdownMenu.appendChild(liAll);
}

// ---- Rows per page dropdown -------------------------------------------------
if (rowsDropdownMenu && rowsDropdownBtn) {
  rowsDropdownMenu.addEventListener("click", ev => {
    const item = ev.target.closest("a[data-rows]");
    if (!item) return;

    const rowsValue = item.dataset.rows;

    if (rowsValue === "all") {
      rowsPerPage = employeesData.length; // show all
      rowsDropdownBtn.textContent = `All (${employeesData.length})`;
    } else {
      const nr = parseInt(rowsValue, 10);
      if (!isNaN(nr) && nr > 0) {
        rowsPerPage = nr;
        rowsDropdownBtn.textContent = `${rowsPerPage} Rows`;
      }
    }

    currentPage = 1;
    renderPage(currentPage);
    renderPaginationControls();
  });
}

// ---- Manual refresh for other scripts --------------------------------------
window.paginationRefresh = function () {
  fetchEmployeesAndInit();
};

// ---- Init ------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", fetchEmployeesAndInit);

let employeesCache = [];

// ================= GET EMPLOYEES ================= //
function getEmployees() {
  fetch("http://localhost:3000/employees")
    .then(res => res.json())
    .then(data => {
      console.log(data);
      employeesCache = data;
      const tablebody = document.getElementById("tbody");
      let rows = "";
      data.forEach((employee, i) => {
        rows += `
          <tr>
            <td>${i + 1}</td>
            <td><img src="http://localhost:3000/employees/${employee.id}/avatar" alt="Avatar" class="rounded-circle me-2" style="width:40px; height:40px; object-fit:cover;">
            ${employee.salutation} ${employee.firstName} ${employee.lastName}</td>
            <td>${employee.email}</td>
            <td>${employee.phone}</td>
            <td>${employee.gender}</td>
            <td>${formatDateDisplay(employee.dob)}</td>
            <td>${employee.country}</td>
            <td>
              <div class="dropdown">
                <button 
                  class="btn btn-outline-primary btn-sm rounded-pill px-3 shadow-sm d-flex align-items-center gap-2 w-50 justify-content-center"
                  type="button"
                  id="dropdownMenu${i}"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <i class="fa-solid fa-bars-staggered"></i>
                </button>
               <ul class="dropdown-menu" aria-labelledby="dropdownMenu${i}">
                 <li>
                   <button class="dropdown-item view-btn" data-index="${i}" data-id="${employee.id}">
                     <i class="fa-solid fa-eye" style="color: #d9d9d9;"></i> View
                   </button>
                 </li>
                 <li>
                   <button class="dropdown-item edit-btn" data-id="${employee.id}" data-index="${i}">
                     <i class="fa-solid fa-pencil" style="color: #624decff;"></i> Edit
                   </button>
                 </li>
                 <li>
                   <button class="dropdown-item delete-btn text-danger" data-id="${employee.id}" data-index="${i}">
                     <i class="fa-solid fa-trash" style="color: #ba1313ff;"></i> Delete
                   </button>
                 </li>
               </ul>
              </div>
            </td>
          </tr>
        `;
      });
      tablebody.innerHTML = rows;
    });
}

// ✅ Auto-refresh if coming from view.html after update/delete
if (localStorage.getItem("refreshEmployees") === "true") {
  localStorage.removeItem("refreshEmployees");
  console.log("🔄 Refreshing employee list after update/delete...");
  window.location.reload(true);
} else {
  getEmployees();
}

// ================= SEARCH FILTER ================= //
document.getElementById("searchInput").addEventListener("input", function(e) {
  const searchTerm = e.target.value.toLowerCase();
  document.querySelectorAll("#tbody tr").forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(searchTerm) ? "" : "none";
  });
});

// ================= RESET MODAL ================= //
document.querySelectorAll(".btn-close").forEach(btn => {
  btn.addEventListener("click", () => {
    const modalEl = document.getElementById("addEmployeeModal");
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.hide();
    document.getElementById("employeeForm").reset();
  });
});

// ================= HELPER VALIDATION FUNCTIONS ================= //
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validatePhone(phone) {
  const phoneRegex = /^\d{10}$/;
  return phoneRegex.test(phone);
}

function validatePassword(password) {
  if (!password) return false;
  const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/; // P3
  return pwdRegex.test(password);
}

function validatePin(pin) {
  const pinRegex = /^\d{6}$/;
  return pinRegex.test(pin);
}

function showError(inputId, message) {
  const inputEl = document.getElementById(inputId);
  const errorEl = inputEl.nextElementSibling;
  if (errorEl) errorEl.textContent = message;
}

function clearError(inputId) {
  const inputEl = document.getElementById(inputId);
  const errorEl = inputEl.nextElementSibling;
  if (errorEl) errorEl.textContent = "";
}

// ================= VALIDATE FIELDS ================= //
function validateEmployeeFields(employee) {
  let valid = true;

  if (!employee.firstName || employee.firstName.length < 2) {
    showError("firstName", "First Name is required (min 2 chars)");
    valid = false;
  } else clearError("firstName");

  if (!employee.email) {
    showError("email", "Email is required");
    valid = false;
  } else if (!validateEmail(employee.email)) {
    showError("email", "Invalid email format");
    valid = false;
  } else clearError("email");

  if (!employee.phone) {
    showError("mobile", "Phone is required");
    valid = false;
  } else if (!validatePhone(employee.phone)) {
    showError("mobile", "Phone must be 10 digits");
    valid = false;
  } else clearError("mobile");

  if (!employee.gender) {
    const genderEl = document.querySelector('input[name="gender"]').closest(".gender-options");
    if (genderEl) {
      let errorDiv = genderEl.querySelector(".error-msg");
      if (!errorDiv) {
        errorDiv = document.createElement("div");
        errorDiv.className = "error-msg text-danger small mt-1";
        genderEl.appendChild(errorDiv);
      }
      errorDiv.textContent = "Gender is required";
    }
    valid = false;
  } else {
    const genderError = document.querySelector('input[name="gender"]').closest(".gender-options")?.querySelector(".error-msg");
    if (genderError) genderError.textContent = "";
  }

  if (!employee.username || employee.username.length < 4) {
    showError("username", "Username is required (min 4 chars)");
    valid = false;
  } else clearError("username");

  if (!employee.password || !validatePassword(employee.password)) {
    showError("password", "Password must be min 8 chars, 1 uppercase, 1 lowercase, 1 number");
    valid = false;
  } else clearError("password");

  if (!employee.zip) {
    showError("zip", "PIN is required");
    valid = false;
  } else if (!validatePin(employee.zip)) {
    showError("zip", "PIN must be exactly 6 digits");
    valid = false;
  } else clearError("zip");

  return valid;
}

// ================= LIVE CLEAR ERRORS ================= //
["firstName","email","mobile","username","password","zip"].forEach(id => {
  document.getElementById(id).addEventListener("input", () => clearError(id));
});

document.querySelectorAll('input[name="gender"]').forEach(el => {
  el.addEventListener("change", () => {
    const genderError = el.closest(".gender-options")?.querySelector(".error-msg");
    if (genderError) genderError.textContent = "";
  });
});

// ================= ADD EMPLOYEE FUNCTION ================= //
function addEmployee() {
  const dobValue = document.getElementById("dob").value; 
  const [year, month, day] = dobValue.split("-");
  const formatDob = `${day}-${month}-${year}`;

  const employeeData = {
    salutation: document.getElementById("salutation").value,
    firstName: document.getElementById("firstName").value.trim(),
    lastName: document.getElementById("lastName").value.trim(),
    email: document.getElementById("email").value.trim(), 
    phone: document.getElementById("mobile").value.trim(),
    dob: formatDob,
    gender: document.querySelector('input[name="gender"]:checked')?.value || "",
    qualifications: document.getElementById("qualifications").value.trim(),
    address: document.getElementById("address").value.trim(),
    country: document.getElementById("country").value,
    state: document.getElementById("state").value,
    city: document.getElementById("city").value.trim(),
    zip: document.getElementById("zip").value.trim(),
    username: document.getElementById("username").value.trim(),
    password: document.getElementById("password").value.trim()
  };

  fetch("http://localhost:3000/employees", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(employeeData)
  })
  .then(res => res.ok ? res.json() : res.json().then(err => Promise.reject(err)))
  .then(employee => {
    const avatarFile = document.getElementById("avatar").files[0];
    if (avatarFile) {
      const formData = new FormData();
      formData.append("avatar", avatarFile);
      return fetch(`http://localhost:3000/employees/${employee.id}/avatar`, {
        method: "POST",
        body: formData
      }).then(res => res.json()).then(result => {
        if (!result.success) console.warn("Avatar upload failed");
      });
    }
  })
  .then(() => {
    bootstrap.Modal.getOrCreateInstance(document.getElementById("addEmployeeModal")).hide();
    document.getElementById("employeeForm").reset();

    const modalBody = document.getElementById("successModalBody");
    modalBody.textContent = "Employee added successfully!";
    const successModal = new bootstrap.Modal(document.getElementById("successModal"));
    successModal.show();

    getEmployees();
  })
  .catch(error => {
    const modalBody = document.getElementById("successModalBody");
    modalBody.textContent = "Error adding employee: " + (error.errors?.join(", ") || "Something went wrong.");
    const successModal = new bootstrap.Modal(document.getElementById("successModal"));
    successModal.show();
  });
}

// ================= FORM SUBMIT WITH VALIDATION ================= //
document.getElementById("employeeForm").addEventListener("submit", e => {
  e.preventDefault();

  const dobValue = document.getElementById("dob").value; 
  const [year, month, day] = dobValue.split("-");
  const formatDob = `${day}-${month}-${year}`;

  const employeeData = {
    salutation: document.getElementById("salutation").value,
    firstName: document.getElementById("firstName").value.trim(),
    lastName: document.getElementById("lastName").value.trim(),
    email: document.getElementById("email").value.trim(), 
    phone: document.getElementById("mobile").value.trim(),
    dob: formatDob,
    gender: document.querySelector('input[name="gender"]:checked')?.value || "",
    qualifications: document.getElementById("qualifications").value.trim(),
    address: document.getElementById("address").value.trim(),
    country: document.getElementById("country").value,
    state: document.getElementById("state").value,
    city: document.getElementById("city").value.trim(),
    zip: document.getElementById("zip").value.trim(),
    username: document.getElementById("username").value.trim(),
    password: document.getElementById("password").value.trim()
  };

  if (!validateEmployeeFields(employeeData)) return;

  addEmployee();
});

// ================= VIEW BUTTON ================= //
document.getElementById("tbody").addEventListener("click", function (event) {
  const viewBtn = event.target.closest(".view-btn");
  if (viewBtn) {
    const index = viewBtn.getAttribute("data-index");
    const employee = employeesCache[index];
    localStorage.setItem("viewEmployee", JSON.stringify(employee));
    window.location.href = "view.html";
  }
});

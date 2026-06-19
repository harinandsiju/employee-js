// ✅ view.js
document.addEventListener("DOMContentLoaded", async function () {
  const employee = JSON.parse(localStorage.getItem("viewEmployee"));
  if (!employee || !employee.id) {
    alert("No employee data found.");
    window.location.href = "index.html";
    return;
  }

  // 🧩 Load employee data
  let data;
  try {
    const res = await fetch(`http://localhost:3000/employees/${employee.id}`);
    if (!res.ok) throw new Error("Failed to fetch employee details");
    data = await res.json();
    renderEmployee(data);
  } catch (err) {
    alert("Error fetching employee details: " + err.message);
    window.location.href = "index.html";
    return;
  }

  // 🧩 Fill the card info
  function renderEmployee(emp) {
    const fill = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value || "-";
    };

    fill("view-salutation", emp.salutation);
    fill("view-firstName", emp.firstName);
    fill("view-lastName", emp.lastName);
    fill("view-email", emp.email);
    fill("view-phone", emp.phone);
    fill("view-dob", emp.dob);
    fill("view-gender", emp.gender);
    fill("view-qualifications", emp.qualifications);
    fill("view-address", emp.address);
    fill("view-country", emp.country);
    fill("view-state", emp.state);
    fill("view-city", emp.city);
    fill("view-zip", emp.zip);
    fill("view-username", emp.username);

    const avatarEl = document.getElementById("view-profile-pic");
    if (avatarEl) {
      avatarEl.src = `http://localhost:3000/employees/${emp.id}/avatar?${Date.now()}`;
    }
  }

  // 🧩 Delete button → funny modal
  const deleteBtn = document.querySelector(".btn-delete");
  if (deleteBtn) {
    deleteBtn.addEventListener("click", () => {
      const deleteModal = new bootstrap.Modal(document.getElementById("deleteConfirmModal"));
      deleteModal.show();

      const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
      confirmDeleteBtn.onclick = async function () {
        try {
          const res = await fetch(`http://localhost:3000/employees/${data.id}`, {
            method: "DELETE",
          });
          if (!res.ok) throw new Error("Failed to delete employee");
          deleteModal.hide();
          alert(`😔 ${data.firstName} ${data.lastName} has been kicked out.`);
          localStorage.removeItem("viewEmployee");
          localStorage.setItem("refreshEmployees", "true");
          window.location.href = "index.html";
        } catch (err) {
          alert("Error deleting employee: " + err.message);
        }
      };
    });
  }

  // 🧩 Edit button → open modal with data
  const editBtn = document.querySelector(".btn-edit");
  if (editBtn) {
    editBtn.addEventListener("click", () => {
      openEditModalFromView(data);
    });
  }

  // 🧩 Open edit modal with pre-filled data
  function openEditModalFromView(emp) {
    const form = document.forms["editEmployeeForm"];
    if (!form) return;

    const formatDateForInput = (dob) => {
      if (!dob) return "";
      const [day, month, year] = dob.split("-");
      return `${year}-${month}-${day}`;
    };

    Array.from(form.elements).forEach((element) => {
      if (!element.name || element.type === "file") return;
      if (element.type === "radio") {
        element.checked = emp[element.name] === element.value;
      } else if (element.name === "dob") {
        element.value = formatDateForInput(emp.dob);
      } else if (element.name === "qualification") {
        element.value = emp.qualifications || "";
      } else {
        element.value = emp[element.name] || "";
      }
    });

    const avatarImg = document.getElementById("edit-avatar-image");
    if (avatarImg) {
      avatarImg.src = `http://localhost:3000/employees/${emp.id}/avatar?${Date.now()}`;
    }

    form.dataset.id = emp.id;

    const modalEl = document.getElementById("editEmployeeModal");
    const editModal = new bootstrap.Modal(modalEl);
    editModal.show();

    // Handle form submit
    form.onsubmit = async (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const updated = {};

      formData.forEach((v, k) => {
        if (k === "avatar") return;
        updated[k] = v;
      });

      updated.qualifications = updated.qualification?.trim() || "";
      delete updated.qualification;

      if (updated.dob) {
        const [year, month, day] = updated.dob.split("-");
        updated.dob = `${day}-${month}-${year}`;
      }

      updated.gender = form.querySelector('input[name="gender"]:checked')?.value || "";

      try {
        const res = await fetch(`http://localhost:3000/employees/${emp.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updated),
        });

        if (!res.ok) throw new Error("Failed to update employee");
        const updatedEmp = await res.json();

// Update local + re-render
renderEmployee(updatedEmp);
editModal.hide();

// ✅ Store refresh flag so index.html reloads updated data
localStorage.setItem("refreshEmployees", "true");

// ✅ Refresh this page (view.html) after short delay for smooth effect
setTimeout(() => {
  alert("✅ Employee details updated successfully!");
  window.location.reload();
}, 400);


      }
      
      catch (err) {
        alert("Error updating employee: " + err.message);
      }
    };
  }
});

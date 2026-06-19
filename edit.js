// ================================
// ✅ Format date for input field (yyyy-mm-dd)
function formatDateForInput(dob) {
  if (!dob) return "";
  const [day, month, year] = dob.split("-");
  return `${year}-${month}-${day}`;
}

// ✅ Format date for display (dd-mm-yyyy)
function formatDateDisplay(dob) {
  if (!dob) return "";
  const [day, month, year] = dob.split("-");
  return `${day}-${month}-${year}`;
}

// ================================
// ✅ Show reusable message modal
function showMessageModal(title, message, type = "info") {
  const modalTitle = document.getElementById("messageModalTitle");
  const modalBody = document.getElementById("messageModalBody");
  const modalHeader = modalTitle.closest(".modal-header");

  // Set title + message
  modalTitle.textContent = title;
  modalBody.textContent = message;

  // Reset header color
  modalHeader.className = "modal-header text-white";

  // Change color based on type
  if (type === "success") modalHeader.classList.add("bg-success");
  else if (type === "error") modalHeader.classList.add("bg-danger");
  else modalHeader.classList.add("bg-info");

  const msgModal = new bootstrap.Modal(document.getElementById("messageModal"));
  msgModal.show();
  console.log("ℹ️ Message Modal:", title, message);
}

// ================================
// 🔹 Listen for Edit button clicks
document.addEventListener("click", (e) => {
  const editBtn = e.target.closest(".edit-btn");
  if (editBtn) {
    // Debug log (remove if you want)
    console.log("✅ Edit button clicked!");
    const id = editBtn.getAttribute("data-id");
    const index = editBtn.getAttribute("data-index");
    openEditModal(id, index);
  }
});

// ================================
// ✅ Open Edit Modal and fill form (skips file inputs)
function openEditModal(id, index) {
  const employee = employeesCache[index];
  if (!employee) return;

  const form = document.forms["editEmployeeForm"];
  if (!form) return;

  Array.from(form.elements).forEach((element) => {
    if (!element.name) return;

    // ✅ Skip file inputs (prevent InvalidStateError)
    if (element.type === "file") return;

    if (element.type === "radio") {
      element.checked = employee[element.name] === element.value;
    } else if (element.name === "dob") {
      element.value = formatDateForInput(employee.dob);
    } else if (element.name === "qualification") {
      element.value = employee.qualifications || "";
    } else {
      element.value = employee[element.name] || "";
    }
  });

  // ✅ Show current avatar (use endpoint that your server serves)
  const avatarImg = document.getElementById("edit-avatar-image");
  if (avatarImg) {
    avatarImg.src = `http://localhost:3000/employees/${employee.id}/avatar`;
  }

  form.dataset.id = id;
  form.dataset.index = index;

  // ✅ Show modal
  const modalEl = document.getElementById("editEmployeeModal");
  const editModal = new bootstrap.Modal(modalEl);
  editModal.show();
}

// ================================
// ✅ Avatar "Change" button handler with ARIA fix (blur before file picker)
// This finds the Change button that sits next to #edit-avatar-image and wires it up.
// It creates an invisible file input, previews the image, and uploads immediately.
(function setupEditAvatarChange() {
  const avatarImage = document.getElementById("edit-avatar-image");
  if (!avatarImage) return;

  const parentDiv = avatarImage.closest("div");
  if (!parentDiv) return;

  const changeBtn = parentDiv.querySelector("button");
  if (!changeBtn) return;

  changeBtn.addEventListener("click", (e) => {
    // ✅ Remove focus from the button before opening file dialog to avoid ARIA warning
    try {
      e.target.blur();
    } catch (err) {
      // ignore if blur fails for any reason
    }

    // Create a one-time file input
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.style.display = "none";

    // When file chosen → preview + upload
    fileInput.addEventListener("change", () => {
      const file = fileInput.files[0];
      if (!file) {
        fileInput.remove();
        return;
      }

      // Live preview
      const reader = new FileReader();
      reader.onload = (ev) => {
        avatarImage.src = ev.target.result;
      };
      reader.readAsDataURL(file);

      // Upload to backend
      const form = document.forms["editEmployeeForm"];
      if (!form) {
        showMessageModal("Error", "Edit form not found", "error");
        fileInput.remove();
        return;
      }
      const id = form.dataset.id;
      if (!id) {
        showMessageModal("Error", "No employee selected to update avatar", "error");
        fileInput.remove();
        return;
      }

      const fd = new FormData();
      fd.append("avatar", file);

      fetch(`http://localhost:3000/employees/${id}/avatar`, {
        method: "POST",
        body: fd,
      })
        .then(async (res) => {
          // Try to parse JSON body; handle both ok and non-ok responses
          let body;
          try {
            body = await res.json();
          } catch (e) {
            body = null;
          }
          if (!res.ok) {
            const msg = (body && (body.message || body.error || (body.errors && body.errors.join(", ")))) || "Avatar upload failed";
            throw new Error(msg);
          }
          return body;
        })
        .then((body) => {
          // show success; body may contain extra info depending on your API
          showMessageModal("Success", "Avatar uploaded successfully!", "success");

          // optional: if your API returns avatar path in body.avatar, update cache
          // and/or keep preview as-is (we already set preview)
          // Example:
          // if (body && body.avatar && form.dataset.index !== undefined) {
          //   const idx = form.dataset.index;
          //   if (employeesCache[idx]) employeesCache[idx].avatar = body.avatar;
          // }
        })
        .catch((err) => {
          console.error("Avatar upload error:", err);
          showMessageModal("Error", "Error uploading avatar: " + (err.message || "Unknown error"), "error");
        })
        .finally(() => {
          // cleanup
          fileInput.remove();
        });
    });

    // Append to body (so click works reliably), then open picker
    document.body.appendChild(fileInput);
    fileInput.click();
  });
})();

// ================================
// ✅ Handle form submit (update employee fields)
(function setupEditFormSubmit() {
  const editForm = document.getElementById("editEmployeeForm");
  if (!editForm) return;

  editForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const form = this;

    if (!form.checkValidity()) {
      e.stopPropagation();
      form.classList.add("was-validated");
      return;
    }
    form.classList.remove("was-validated");

    const id = form.dataset.id;
    const index = form.dataset.index;
    if (!id) {
      showMessageModal("Error", "No employee selected", "error");
      return;
    }

    const formData = new FormData(form);
    const updatedEmployee = {};

    formData.forEach((value, key) => {
      // Skip file inputs if any (we handle avatar separately)
      if (key === "avatar") return;
      updatedEmployee[key] = value;
    });

    // Map qualification → qualifications for backend
    updatedEmployee.qualifications = updatedEmployee.qualification?.trim() || "";
    delete updatedEmployee.qualification;

    // Convert date back to dd-mm-yyyy if present
    if (updatedEmployee.dob) {
      const [year, month, day] = updatedEmployee.dob.split("-");
      updatedEmployee.dob = `${day}-${month}-${year}`;
    }

    updatedEmployee.gender =
      form.querySelector('input[name="gender"]:checked')?.value || "";

    fetch(`http://localhost:3000/employees/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedEmployee),
    })
      .then(async (res) => {
        let body;
        try {
          body = await res.json();
        } catch (e) {
          body = null;
        }
        if (!res.ok) {
          const msg = (body && (body.message || body.error || (body.errors && body.errors.join(", ")))) || "Update failed";
          throw new Error(msg);
        }
        return body;
      })
      .then((data) => {
        const modal = bootstrap.Modal.getOrCreateInstance(
          document.getElementById("editEmployeeModal")
        );
        modal.hide();



        // Update cache
        if (typeof index !== "undefined" && employeesCache[index]) {
          employeesCache[index] = data;
        }

        showMessageModal("Success", "Employee updated successfully!", "success");


        // Refresh table to keep layout + dropdowns + delete buttons intact
        if (typeof getEmployees === "function") getEmployees();

        
      })
      .catch((error) => {
        console.error("Update error:", error);
        showMessageModal(
          "Error",
          "Error updating employee: " + (error.message || "Unknown error occurred"),
          "error"
        );
      });
  });
})();

// ✅ Auto-open edit modal if redirected from view.html
document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  if (params.get("edit") === "true") {
    const editEmployee = JSON.parse(localStorage.getItem("editEmployee"));
    if (editEmployee) {
      // Find the index in the employeesCache
      const index = employeesCache.findIndex(e => e.id === editEmployee.id);

      if (index !== -1) {
        openEditModal(editEmployee.id, index);
      } else {
        // Fallback: directly fill form from localStorage data
        fillEditFormDirectly(editEmployee);
      }

      localStorage.removeItem("editEmployee");
    }
  }
});

// // ✅ Fallback if employeeCache isn’t loaded yet
// function fillEditFormDirectly(employee) {
//   const form = document.forms["editEmployeeForm"];
//   if (!form) return;

//   Array.from(form.elements).forEach((element) => {
//     if (!element.name || element.type === "file") return;

//     if (element.type === "radio") {
//       element.checked = employee[element.name] === element.value;
//     } else if (element.name === "dob") {
//       element.value = formatDateForInput(employee.dob);
//     } else if (element.name === "qualification") {
//       element.value = employee.qualifications || "";
//     } else {
//       element.value = employee[element.name] || "";
//     }
//   });

//   const avatarImg = document.getElementById("edit-avatar-image");
//   if (avatarImg) {
//     avatarImg.src = `http://localhost:3000/employees/${employee.id}/avatar`;
//   }

//   const modalEl = document.getElementById("editEmployeeModal");
//   const editModal = new bootstrap.Modal(modalEl);
//   editModal.show();
// }


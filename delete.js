document.getElementById("tbody").addEventListener("click", function (event) {
  const deleteBtn = event.target.closest(".delete-btn");
  if (!deleteBtn) return;

  const deleteId = deleteBtn.getAttribute("data-id");
  if (!deleteId) return;

  // ⚡ SweetAlert2 confirmation dialog
  Swal.fire({
    title: "Delete Employee?",
    text: "Are you sure you want to delete this employee?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes, delete it",
    cancelButtonText: "Cancel",
  }).then((result) => {
    if (result.isConfirmed) {
      // 🔥 Delete employee from backend
      fetch(`http://localhost:3000/employees/${deleteId}`, {
        method: "DELETE",
      })
        .then((res) => {
          if (!res.ok) throw new Error("Failed to delete employee");

          // ✅ Mark in localStorage that delete was successful
          localStorage.setItem("showDeleteToast", "true");

          // 🔄 Refresh the page
          window.location.reload();
        })
        .catch((error) => {
          console.error("Error deleting employee:", error);
          Swal.fire({
            icon: "error",
            title: "Error!",
            text: "Error deleting employee: " + error.message,
          });
        });
    }
  });
});

// ✅ Show toast after refresh
document.addEventListener("DOMContentLoaded", function () {
  if (localStorage.getItem("showDeleteToast") === "true") {
    localStorage.removeItem("showDeleteToast");
    showDeleteToast();
  }
});

// ✅ Toast Notification
function showDeleteToast() {
  const toastContainer = document.createElement("div");
  toastContainer.className = "position-fixed bottom-0 end-0 p-3";
  toastContainer.style.zIndex = "9999";

  toastContainer.innerHTML = `
    <div class="toast align-items-center text-bg-danger border-0 show" role="alert">
      <div class="d-flex">
        <div class="toast-body">
          Employee deleted successfully.
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    </div>
  `;

  document.body.appendChild(toastContainer);
  setTimeout(() => toastContainer.remove(), 3000);
}

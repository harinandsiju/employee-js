// // ================= EMAIL VALIDATION ================= //
// function validateEmail(email) {
//   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//   return emailRegex.test(email);
// }

// // ================= PHONE VALIDATION ================= //
// function validatePhone(phone) {
//   const phoneRegex = /^\d{10}$/;
//   return phoneRegex.test(phone);
// }

// // ================= PASSWORD VALIDATION (P3) ================= //
// function validatePassword(password) {
//   if (!password) return false;
//   const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
//   return pwdRegex.test(password);
// }

// // ================= PIN VALIDATION ================= //
// function validatePin(pin) {
//   const pinRegex = /^\d{6}$/;
//   return pinRegex.test(pin);
// }

// // ================= ERROR HELPERS ================= //
// function showError(inputId, message) {
//   const inputEl = document.getElementById(inputId);
//   if (!inputEl) return;

//   let errorEl = inputEl.nextElementSibling;
//   if (!errorEl || !errorEl.classList.contains("error-msg")) {
//     errorEl = document.createElement("div");
//     errorEl.className = "error-msg text-danger small mt-1";
//     inputEl.insertAdjacentElement("afterend", errorEl);
//   }

//   errorEl.textContent = message;
// }

// function clearError(inputId) {
//   const inputEl = document.getElementById(inputId);
//   if (!inputEl) return;

//   const errorEl = inputEl.nextElementSibling;
//   if (errorEl && errorEl.classList.contains("error-msg")) {
//     errorEl.textContent = "";
//   }
// }

// // ================= GENDER ERROR HANDLER ================= //
// function showGenderError(message) {
//   const genderEl = document.querySelector(".gender-options");
//   if (genderEl) {
//     let errorDiv = genderEl.querySelector(".error-msg");
//     if (!errorDiv) {
//       errorDiv = document.createElement("div");
//       errorDiv.className = "error-msg text-danger small mt-1";
//       genderEl.appendChild(errorDiv);
//     }
//     errorDiv.textContent = message;
//   }
// }

// function clearGenderError() {
//   const errorDiv = document.querySelector(".gender-options .error-msg");
//   if (errorDiv) errorDiv.textContent = "";
// }

// // ================= MASTER VALIDATION ================= //
// function validateEmployeeFields(employee) {
//   let valid = true;

//   // First name
//   if (!employee.firstName || employee.firstName.length < 2) {
//     showError("firstName", "First Name is required (min 2 chars)");
//     valid = false;
//   } else clearError("firstName");

//   // Email
//   if (!employee.email) {
//     showError("email", "Email is required");
//     valid = false;
//   } else if (!validateEmail(employee.email)) {
//     showError("email", "Invalid email format");
//     valid = false;
//   } else clearError("email");

//   // Phone
//   if (!employee.phone) {
//     showError("mobile", "Phone is required");
//     valid = false;
//   } else if (!validatePhone(employee.phone)) {
//     showError("mobile", "Phone must be 10 digits");
//     valid = false;
//   } else clearError("mobile");

//   // Gender
//   if (!employee.gender) {
//     showGenderError("Gender is required");
//     valid = false;
//   } else clearGenderError();

//   // Username
//   if (!employee.username || employee.username.length < 4) {
//     showError("username", "Username is required (min 4 chars)");
//     valid = false;
//   } else clearError("username");

//   // Password
//   if (!employee.password || !validatePassword(employee.password)) {
//     showError("password", "Password must be min 8 chars, 1 uppercase, 1 lowercase, 1 number");
//     valid = false;
//   } else clearError("password");

//   // PIN
//   if (!employee.zip) {
//     showError("zip", "PIN is required");
//     valid = false;
//   } else if (!validatePin(employee.zip)) {
//     showError("zip", "PIN must be exactly 6 digits");
//     valid = false;
//   } else clearError("zip");

//   return valid;
// }

// // ================= LIVE ERROR CLEARING ================= //
// document.addEventListener("DOMContentLoaded", () => {
//   ["firstName", "email", "mobile", "username", "password", "zip"].forEach(id => {
//     const input = document.getElementById(id);
//     if (input) input.addEventListener("input", () => clearError(id));
//   });

//   document.querySelectorAll('input[name="gender"]').forEach(el => {
//     el.addEventListener("change", () => clearGenderError());
//   });
// });

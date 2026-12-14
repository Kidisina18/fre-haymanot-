/* ==========================================================================
   FRE HAYMANOT SUNDAY SCHOOL - Core Frontend Logic
   ========================================================================== */

let currentLang = localStorage.getItem("fh_lang") || "am";

document.addEventListener("DOMContentLoaded", () => {
  applyLanguage(currentLang);
  setupNavigation();
  setupRegistrationForm();
});

function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem("fh_lang", lang);
  document.documentElement.lang = lang;

  const dict = TRANSLATIONS[lang] || TRANSLATIONS.am;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });
}

function toggleLanguage() {
  const nextLang = currentLang === "am" ? "en" : "am";
  applyLanguage(nextLang);
}

function setupNavigation() {
  const toggleBtn = document.getElementById("mobile-toggle");
  const navLinks = document.getElementById("nav-links");

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => navLinks.classList.remove("open"));
    });
  }

  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((link) => {
    if (link.getAttribute("href") === currentPage) {
      link.classList.add("active");
    }
  });
}

function setupRegistrationForm() {
  const form = document.getElementById("registration-form");
  if (!form) return;

  let isSubmitting = false;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const alertBox = document.getElementById("form-alert");
    const submitBtn = document.getElementById("submit-btn");
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.am;

    const payload = {
      id: Date.now(),
      full_name: document.getElementById("full_name").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      email: document.getElementById("email").value.trim() || null,
      gender: document.getElementById("gender").value || null,
      age_group: document.getElementById("age_group").value,
      parish: document.getElementById("parish").value.trim(),
      department: document.getElementById("department").value,
      address: document.getElementById("address").value.trim() || null,
      reason: document.getElementById("reason").value.trim(),
      consent: document.getElementById("consent").checked,
      created_at: new Date().toISOString()
    };

    if (!payload.full_name || payload.full_name.length < 3 || !payload.parish || !payload.age_group || !payload.department || !payload.reason) {
      showAlert(alertBox, dict.msg_reg_error, "error");
      return;
    }

    const phoneRegex = /^(\+251|0)[79]\d{8}$/;
    if (!phoneRegex.test(payload.phone.replace(/\s+/g, ""))) {
      showAlert(
        alertBox,
        currentLang === "am"
          ? "እባክዎ ትክክለኛ የኢትዮጵያ ስልክ ቁጥር ያስገቡ (ለምሳሌ፦ 0911223344 ወይም +251911223344)።"
          : "Please enter a valid Ethiopian phone number (e.g., 0911223344 or +251911223344).",
        "error"
      );
      return;
    }

    if (!payload.consent) {
      showAlert(
        alertBox,
        currentLang === "am"
          ? "እባክዎ የስምምነት ሳጥኑን ምልክት ያድርጉ።"
          : "Please check the consent box to proceed.",
        "error"
      );
      return;
    }

    isSubmitting = true;
    submitBtn.disabled = true;
    submitBtn.textContent = dict.msg_submitting;
    alertBox.className = "alert";

    setTimeout(() => {
      try {
        const existing = JSON.parse(localStorage.getItem("fh_registrations") || "[]");
        existing.unshift(payload);
        localStorage.setItem("fh_registrations", JSON.stringify(existing));

        showAlert(alertBox, dict.msg_reg_success, "success");
        form.reset();
      } catch (_) {
        showAlert(alertBox, dict.msg_reg_error, "error");
      } finally {
        isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.textContent = dict.btn_submit_reg;
      }
    }, 350);
  });
}

function showAlert(el, message, type) {
  if (!el) return;
  el.textContent = message;
  el.className = `alert show ${type === "success" ? "alert-success" : "alert-error"}`;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
}

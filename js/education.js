document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("educationInquiryForm");
  if (!form) return;

  const link = document.getElementById("educationWhatsappLink");
  const status = document.getElementById("educationFormStatus");
  const baseUrl = "https://wa.me/rai.med.elamine";

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const level = form.elements.educationLevel.value;
    const service = form.elements.requestedService.value;
    const subject = form.elements.subjectProject.value.trim();
    const requirements = form.elements.additionalRequirements.value.trim();
    const minorGuardian = form.elements.minorGuardian.checked;

    const lines = [
      "Bonjour iComputer, je souhaite obtenir des informations sur iComputer Éducation.",
      `Niveau éducatif : ${level}`,
      `Service demandé : ${service}`,
      `Matière / projet : ${subject || "À préciser"}`,
      `Besoins complémentaires : ${requirements || "À préciser"}`,
      minorGuardian ? "Demande effectuée par un parent ou tuteur légal." : "Demande pour un étudiant ou adulte."
    ];

    link.href = `${baseUrl}?text=${encodeURIComponent(lines.join("\n"))}`;
    status.hidden = false;
    link.hidden = false;
  });

  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.addEventListener("click", () => {
      const language = button.dataset.lang;
      document.documentElement.lang = language;
      document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
      document.querySelectorAll("[data-lang]").forEach((item) => {
        item.classList.toggle("active", item.dataset.lang === language);
        item.setAttribute("aria-pressed", String(item.dataset.lang === language));
      });
    });
  });
});

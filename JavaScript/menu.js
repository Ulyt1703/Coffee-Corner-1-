let menuToggle = document.getElementById("menuToggle");
let mainNav = document.getElementById("mainNav");
let filterButtons = document.querySelectorAll(".filter-btn");
let drinkCards = document.querySelectorAll(".menu-grid-four .drink-card");
let drinksSection = document.getElementById("drinksSection");
let bakerySection = document.getElementById("bakerySection");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", function () {
    if (mainNav.classList.contains("open")) {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    } else {
      mainNav.classList.add("open");
      menuToggle.setAttribute("aria-expanded", "true");
    }
  });

  document.addEventListener("click", function (event) {
    if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
}

for (let i = 0; i < filterButtons.length; i++) {
  filterButtons[i].addEventListener("click", function () {
    let selectedFilter = this.getAttribute("data-filter");

    for (let j = 0; j < filterButtons.length; j++) {
      filterButtons[j].classList.remove("active");
    }
    this.classList.add("active");

    if (selectedFilter === "gebak") {
      drinksSection.classList.add("is-hidden");
      bakerySection.classList.remove("is-hidden");
      return;
    }

    drinksSection.classList.remove("is-hidden");

    if (selectedFilter === "koffie") {
      bakerySection.classList.remove("is-hidden");
    } else {
      bakerySection.classList.add("is-hidden");
    }

    for (let k = 0; k < drinkCards.length; k++) {
      let card = drinkCards[k];
      let categories = card.getAttribute("data-categories").split(" ");

      if (categories.includes(selectedFilter)) {
        card.classList.remove("is-hidden");
      } else {
        card.classList.add("is-hidden");
      }
    }
  });
}

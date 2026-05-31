const pages = {
  dashboard: "../manager/dashboard/dashboard.html",
  products: "../manager/product/prodcut.html",
};

const frame = document.getElementById("content-frame");
const navButtons = document.querySelectorAll(".nav-item");

function openPage(view) {
  const pageUrl = pages[view];

  if (pageUrl) {
    frame.src = pageUrl;
  }

  navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
}

navButtons.forEach((button) => {
  button.addEventListener("click", function () {
    const view = button.dataset.view;
    openPage(view);
  });
});

openPage("dashboard");

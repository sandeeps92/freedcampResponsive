function loadComponent(id, url) {
  return fetch(url)
    .then(res => res.text())
    .then(html => {
      document.getElementById(id).innerHTML = html;
    })
    .catch(err => console.error(`Error loading ${url}:`, err));
}

function loadStyle(href) {
  return new Promise((resolve, reject) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.onload = resolve;
    link.onerror = reject;
    document.head.appendChild(link);
  });
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.defer = true;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  try {
    // Load styles first
    await Promise.all([
      loadStyle("assets/css/bootstrap.min.css"),
      loadStyle("assets/css/style.css"),
      loadStyle("https://cdn.jsdelivr.net/npm/choices.js/public/assets/styles/choices.min.css"),
    ]);

    // Load HTML components
    // await Promise.all([
    //   loadComponent("appHeader", "components/appHeader.html"),
    //   loadComponent("seoTag", "components/seoTag.html"),
    //   loadComponent("appSidebar", "components/appSidebar.html"),
    // ]);

    // Load appHeader first and wait for it
    await loadComponent("appHeader", "components/appHeader.html");
    // Now DOM is available — set UI elements based on `pageConfig`
    const {
      title,
      icon,
      quote,
      showFilter,
      showSearch,
      showGroupBy,
      showBulkEdit,
      showNoChooseProject,
      showAddButton,
      showCustomize,
      showManageSystem,
      showHeaderSettingBtn,
      addButtonText,
      addButtonLink,
    } = typeof pageConfig !== "undefined" ? pageConfig : {};

    // Title
    const titleEl = document.getElementById("pageTitle");
    const titleWrapper = document.getElementById("pageTitleWrapper") || titleEl;
    if (titleEl) {
      if (title) {
        titleEl.textContent = title;
        if (titleWrapper) titleWrapper.style.display = "block";
      } else {
        if (titleWrapper) titleWrapper.style.display = "none";
      }
    }

    // Icon
    const iconEl = document.getElementById("pageIcon");
    const iconWrapper = document.getElementById("pageIconWrapper") || iconEl;
    if (iconEl) {
      if (icon) {
        iconEl.innerHTML = icon;
        if (iconWrapper) iconWrapper.style.display = "block";
      } else {
        if (iconWrapper) iconWrapper.style.display = "none";
      }
    }

    // Quote
    const quoteEl = document.getElementById("pageQuote");
    const quoteWrapper = document.getElementById("pageQuoteWrapper") || quoteEl;
    if (quoteWrapper && quoteEl) {
      if (quote !== false) {
        quoteEl.textContent = quote || "";
        quoteWrapper.style.display = "inline";
      } else {
        quoteWrapper.style.display = "none";
      }
    }

    // Buttons
    if (document.getElementById("filterBox") && showFilter)
      document.getElementById("filterBox").classList.remove("d-none");

    if (document.getElementById("searchBox") && showSearch)
      document.getElementById("searchBox").classList.remove("d-none");

    if (document.getElementById("groupBy") && showGroupBy)
      document.getElementById("groupBy").classList.remove("d-none");

    if (document.getElementById("bulkEdit") && showBulkEdit)
      document.getElementById("bulkEdit").classList.remove("d-none");

    if (document.getElementById("noChooseProject") && showNoChooseProject)
      document.getElementById("noChooseProject").classList.remove("d-none");

    if (document.getElementById("customizeDropdown") && showCustomize)
      document.getElementById("customizeDropdown").classList.remove("d-none");

    if (document.getElementById("manageSystemBtn") && showManageSystem)
      document.getElementById("manageSystemBtn").classList.remove("d-none");

    const addBtn = document.getElementById("addProjectBtn");
    if (addBtn && showAddButton) {
      addBtn.classList.remove("d-none");
      if (addButtonText)
        addBtn.querySelector("span").insertAdjacentText("beforeend", " " + addButtonText);
      if (addButtonLink) addBtn.setAttribute("data-bs-target", addButtonLink);
    }

    if (document.getElementById("settingsBtn") && showHeaderSettingBtn)
      document.getElementById("settingsBtn").classList.remove("d-none");

    // Load other components
    await Promise.all([
      loadComponent("seoTag", "components/seoTag.html"),
      // loadComponent("appSidebar", "components/appSidebar.html"),
    ]);

    await loadComponent("appSidebar", "components/appSidebar.html");

    // === Swap Calendar and Widgets Links on widgets.html ===
    function swapSidebarLinksIfWidgetsPage() {
      const currentPage = window.location.pathname.split('/').pop().replace('.html', '').toLowerCase();

      const hiddenBox = document.querySelector('.top-icons-hidden-box');
      if (!hiddenBox) return;

      let swaps = [];

      // Set swaps based on current page
      if (currentPage === 'widgets') {
        swaps = [['calendar-link', 'widgets-link']];
      } else if (currentPage === 'reports') {
        swaps = [['calendar-link', 'reports-link']];
      }

      swaps.forEach(([hideId, showId]) => {
        const hideEl = document.getElementById(hideId);
        const showEl = document.getElementById(showId);

        if (hideEl && showEl) {
          const hideParent = hideEl.parentNode;
          const showParent = showEl.parentNode;
          const hideNextSibling = hideEl.nextSibling;

          // Move the visible link to where the hidden one was
          hideParent.insertBefore(showEl, hideNextSibling);

          // Move the old link to the hidden box
          showParent.appendChild(hideEl);

          // Ensure hidden box is visible
          hiddenBox.style.display = 'flex';
        }
      });
    }

    swapSidebarLinksIfWidgetsPage();
    // === End Swap ===

    // === Sidebar Active Link Logic ===
    function setupSidebarActiveLinks() {
      const sidebarLinks = document.querySelectorAll('.top-icons a[data-page], .top-icons-hidden-box a[data-page]');
      let currentPage = window.location.pathname.split('/').pop().replace('.html', '').toLowerCase();

      // Handle no page (e.g., http://localhost/) or index.html
      if (!currentPage || currentPage === '' || currentPage === 'index') {
        currentPage = 'index';
      }

      sidebarLinks.forEach(link => {
        const linkPage = (link.getAttribute('data-page') || '').toLowerCase();

        // ✅ Apply active class if linkPage matches currentPage
        link.classList.toggle('active', linkPage === currentPage);

        // Optional: re-apply on click
        link.addEventListener('click', function () {
          sidebarLinks.forEach(l => l.classList.remove('active'));
          this.classList.add('active');
        });
      });
    }


    setupSidebarActiveLinks();
    // === End Sidebar Active Link Logic ===

    setupTopIconsLogic();

    // Load JavaScript
    await loadScript("assets/js/bootstrap.bundle.min.js");
    await loadScript("https://cdn.jsdelivr.net/npm/choices.js/public/assets/scripts/choices.min.js");

    // ✅ Initialize Bootstrap dropdowns
    document.querySelectorAll('[data-bs-toggle="dropdown"]').forEach(el => {
      new bootstrap.Dropdown(el);
    });

    // ✅ Now initialize Choices.js on any select element
    document.querySelectorAll('.choices-select').forEach(el => {
      new Choices(el, {
        removeItemButton: true,
        searchEnabled: true,
        placeholderValue: '',
        shouldSort: false,
      });
    });

    // ✅ ACTIVE CLASS & TOOLTIP — PLACE HERE
    // const currentPage = window.location.pathname.split("/").pop().replace(".html", "").toLowerCase();
    // document.querySelectorAll(".top-icons a").forEach(link => {
    //   const linkPage = (link.getAttribute("data-page") || "").toLowerCase();
    //   if (linkPage === currentPage) {
    //     link.classList.add("active");
    //   }
    // });
    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltipTriggerList.forEach(el => new bootstrap.Tooltip(el));

    // ✅ Show the app once everything is ready
    document.getElementById("appWrapper").style.display = "flex";

    //
    // setActiveNavLink();

    // Only run after appSidebar is loaded
    function setupTopIconsLogic() {
      const topIconsShow = document.querySelector(".top-icons-show");
      const hiddenBox = document.querySelector(".top-icons-hidden-box");

      if (!topIconsShow || !hiddenBox) return;

      // ✅ Set .active class on page load
      const currentPage = window.location.pathname.split("/").pop().replace(".html", "").toLowerCase();
      document.querySelectorAll("a[data-page]").forEach(link => {
        const linkPage = (link.getAttribute("data-page") || "").toLowerCase();
        link.classList.toggle("active", linkPage === currentPage);
      });

      // Show/hide logic
      topIconsShow.addEventListener("click", () => {
        hiddenBox.style.display = hiddenBox.style.display === "flex" ? "none" : "flex";
      });

      topIconsShow.addEventListener("mouseenter", () => {
        hiddenBox.style.display = "flex";
      });

      hiddenBox.addEventListener("mouseleave", () => {
        hiddenBox.style.display = "none";
      });


    }

  } catch (error) {
    console.error("App load failed:", error);
  }
});



// <!-- Your HTML structure should include these IDs: -->
// <!-- calendarBody, monthLabel, previousWeekBtn, nextWeekBtn, previousDayBtn, nextDayBtn -->

const calendarBody = document.getElementById('calendarBody');
const monthLabel = document.getElementById('monthLabel');

let currentDate = new Date();

const tasksByDate = {
  '2025-07-04': [
    {
      icon: '👤',
      title: 'asdfasdf afa a af',
      tag: 'SS',
      due: 'Jul 4'
    },
    {
      icon: '📊',
      title: 'asfasdf',
      tag: 'SS',
      due: 'Jul 4'
    }
  ]
};

function formatDateKey(date) {
  return date.toISOString().split('T')[0];
}

function renderWeek(startDate) {
  if (!calendarBody || !monthLabel) return;
  calendarBody.innerHTML = '';
  const today = new Date();
  const start = new Date(startDate);

  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  for (let i = 0; i < 7; i++) {
    const day = new Date(start);
    day.setDate(start.getDate() + i);
    const dayKey = formatDateKey(day);
    const isToday = day.toDateString() === today.toDateString();

    const row = document.createElement('div');
    row.className = 'calendar-row';
    if (day.getDay() === 0 || day.getDay() === 6) row.classList.add('off-day');
    if (isToday) row.classList.add('today');

    const plus = document.createElement('div');
    plus.className = 'plus-icon';
    plus.innerHTML = `<button class="plus-icon-btn" type="button" data-bs-toggle="dropdown" aria-expanded="false"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24">
      <path fill="currentColor" d="M18 12.998h-5v5a1 1 0 0 1-2 0v-5H6a1 1 0 0 1 0-2h5v-5a1 1 0 0 1 2 0v5h5a1 1 0 0 1 0 2"/>
    </svg></button>
    <ul class="dropdown-menu customize-btn-menu w-100">
      <div class="dropdonw-header">
          Quick Add
          <button type="button" class="close-offcanvas" data-bs-dismiss="offcanvas"
              aria-label="Close">
              <span>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">
                      <path fill="currentColor" fill-rule="evenodd"
                          d="M4.28 3.22a.75.75 0 0 0-1.06 1.06L6.94 8l-3.72 3.72a.75.75 0 1 0 1.06 1.06L8 9.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L9.06 8l3.72-3.72a.75.75 0 0 0-1.06-1.06L8 6.94z"
                          clip-rule="evenodd" />
                  </svg>
              </span>
          </button>
      </div>
      <li>
          <div class="dropdown-item d-flex align-items-center">
              <a class="" href="javascript:void(0)" data-bs-toggle="tooltip" data-bs-placement="bottom" data-bs-title="Task">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">
                      <path fill="currentColor"
                          d="M2 4.5A2.5 2.5 0 0 1 4.5 2h7A2.5 2.5 0 0 1 14 4.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 2 11.5zM4.5 3A1.5 1.5 0 0 0 3 4.5v7A1.5 1.5 0 0 0 4.5 13h7a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 11.5 3zm4 7.5A.5.5 0 0 1 9 10h2.25a.5.5 0 0 1 0 1H9a.5.5 0 0 1-.5-.5M9 6a.5.5 0 0 0 0 1h2.25a.5.5 0 0 0 0-1zM7.354 9.146a.5.5 0 0 1 0 .708l-1.5 1.5a.5.5 0 0 1-.708 0l-.748-.748a.5.5 0 1 1 .708-.708l.394.395l1.146-1.147a.5.5 0 0 1 .708 0m0-3.292a.5.5 0 1 0-.708-.708L5.5 6.293l-.394-.395a.5.5 0 0 0-.708.708l.748.748a.5.5 0 0 0 .708 0z">
                      </path>
                  </svg>
              </a>
              <a class="color-danger" href="javascript:void(0)" data-bs-toggle="tooltip" data-bs-placement="bottom" data-bs-title="Issue">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                      <g fill="none" stroke="currentColor" stroke-width="1.5">
                          <path
                              d="M19 15v-3.062A3.94 3.94 0 0 0 15.063 8H8.936A3.94 3.94 0 0 0 5 11.938V15a7 7 0 1 0 14 0Z">
                          </path>
                          <path d="M16.5 8.5v-1a4.5 4.5 0 1 0-9 0v1"></path>
                          <path stroke-linecap="round"
                              d="M19 14h3M5 14H2M14.5 3.5L17 2M9.5 3.5L7 2m13.5 18l-2-.8m2-11.2l-2 .8M3.5 20l2-.8M3.5 8l2 .8M12 21.5V15">
                          </path>
                      </g>
                  </svg>
              </a>
              <a href="javascript:void(0)" data-bs-toggle="tooltip" data-bs-placement="bottom" data-bs-title="Calendar Event">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M19.5 4h-3V2.5a.5.5 0 0 0-1 0V4h-7V2.5a.5.5 0 0 0-1 0V4h-3A2.503 2.503 0 0 0 2 6.5v13A2.503 2.503 0 0 0 4.5 22h15a2.5 2.5 0 0 0 2.5-2.5v-13A2.5 2.5 0 0 0 19.5 4M21 19.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5V11h18zm0-9.5H3V6.5C3 5.672 3.67 5 4.5 5h3v1.5a.5.5 0 0 0 1 0V5h7v1.5a.5.5 0 0 0 1 0V5h3A1.5 1.5 0 0 1 21 6.5z"></path>
                </svg>
              </a>
          </div>
      </li>
    </ul>
    `;

    const label = document.createElement('div');
    label.className = 'day-label-vertical';
    label.innerHTML = `
      <div class="day-name">${days[day.getDay()]}</div>
      <div class="day-number${isToday ? ' active-date' : ''}">${day.getDate()}</div>
    `;

    const tasksContainer = document.createElement('div');
    tasksContainer.className = 'task-list';

    (tasksByDate[dayKey] || []).forEach(task => {
      const taskEl = document.createElement('div');
      taskEl.className = 'task-row';
      taskEl.innerHTML = `
        <div class="task-icon">${task.icon}</div>
        <div class="task-title">${task.title}</div>
        <div class="task-tag">${task.tag}</div>
        <div class="task-due">
          <span class="due-icon">📅</span>
          <span class="due-text">Due ${task.due}</span>
        </div>
      `;
      tasksContainer.appendChild(taskEl);
    });

    row.appendChild(label);
    row.appendChild(plus);
    row.appendChild(tasksContainer);
    calendarBody.appendChild(row);
  }

  // Show the month name of the first date
  monthLabel.textContent = start.toLocaleString('default', { month: 'long' });
}

// Navigation buttons
// document.getElementById('previousWeekBtn').onclick = () => {
//   currentDate.setDate(currentDate.getDate() - 7);
//   renderWeek(currentDate);
// };
const prevWeek = document.getElementById('previousWeekBtn');
if (prevWeek) {
  prevWeek.onclick = () => {
    currentDate.setDate(currentDate.getDate() - 7);
    renderWeek(currentDate);
  };
}
// document.getElementById('nextWeekBtn').onclick = () => {
//   currentDate.setDate(currentDate.getDate() + 7);
//   renderWeek(currentDate);
// };
const nextWeek = document.getElementById('nextWeekBtn');
if (nextWeek) {
  nextWeek.onclick = () => {
    currentDate.setDate(currentDate.getDate() + 7);
    renderWeek(currentDate);
  };
}
// document.getElementById('previousDayBtn').onclick = () => {
//   currentDate.setDate(currentDate.getDate() - 1);
//   renderWeek(currentDate);
// };
const previousDayBtn = document.getElementById('previousDayBtn');
if (previousDayBtn) {
  previousDayBtn.onclick = () => {
    currentDate.setDate(currentDate.getDate() - 1);
    renderWeek(currentDate);
  };
}
// document.getElementById('nextDayBtn').onclick = () => {
//   currentDate.setDate(currentDate.getDate() + 1);
//   renderWeek(currentDate);
// };
const nextDayBtn = document.getElementById('nextDayBtn');
if (nextDayBtn) {
  nextDayBtn.onclick = () => {
    currentDate.setDate(currentDate.getDate() + 1);
    renderWeek(currentDate);
  };
}

// Initial render
renderWeek(currentDate);

// <!-- Your HTML structure should include these IDs: -->
// <!-- calendarBody, monthLabel, previousWeekBtn, nextWeekBtn, previousDayBtn, nextDayBtn -->
// <!-- End -->

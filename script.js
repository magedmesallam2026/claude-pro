/* =========================================================
   نبراس أكاديمي — Page behaviour
   1. Course data (edit this array to add/remove courses)
   2. Rendering the cards
   3. Live search
   4. Dark-mode toggle (remembers your choice)
   5. Mobile menu
   6. Floating chatbot button
   ========================================================= */

/* ---------- 1. COURSE DATA ----------
   To add a course, copy one object and change its values:
     title      – course name (shown on the image and under it)
     instructor – instructor name
     duration   – text like "7س 38د"
     isNew      – true shows the yellow "جديد" badge
     hue        – optional color shade for the image (0–360, ~210–230 = blue)
*/
const COURSES = [
  { title: "أساسيات تصميم واجهات المستخدم",            instructor: "سارة المنصوري", duration: "7س 38د",  isNew: true,  hue: 218 },
  { title: "البرمجة بلغة بايثون من الصفر إلى الاحتراف", instructor: "خالد العتيبي",  duration: "12س 05د", isNew: false, hue: 225 },
  { title: "التسويق الرقمي وإدارة الحملات الإعلانية",    instructor: "ليلى حداد",     duration: "5س 20د",  isNew: true,  hue: 210 },
  { title: "تحليل البيانات باستخدام إكسل",              instructor: "عمر الشامي",    duration: "4س 45د",  isNew: false, hue: 230 },
  { title: "مهارات العرض والتقديم بثقة أمام الجمهور",    instructor: "نور الهدى",     duration: "3س 10د",  isNew: false, hue: 205 },
  { title: "مقدمة في الذكاء الاصطناعي وتعلّم الآلة",     instructor: "يوسف القحطاني", duration: "9س 52د",  isNew: true,  hue: 235 },
  { title: "إدارة المشاريع بأسلوب أجايل وسكرم",          instructor: "ريم الزهراني",  duration: "6س 15د",  isNew: false, hue: 215 },
  { title: "التصوير بالهاتف وتحرير الفيديو القصير",      instructor: "مازن فاروق",    duration: "2س 48د",  isNew: false, hue: 222 },
  { title: "الكتابة الإبداعية وصناعة المحتوى",           instructor: "هبة السيد",     duration: "4س 02د",  isNew: false, hue: 212 },
  { title: "تطوير مواقع الويب باستخدام HTML و CSS",     instructor: "أحمد ناصر",     duration: "8س 30د",  isNew: true,  hue: 228 },
];

/* Small inline SVG icons used inside each card */
const ICON_PERSON = `<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 21a8 8 0 0 1 16 0z" fill="currentColor"/></svg>`;
const ICON_CLOCK  = `<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;

/* Grab the page elements we work with */
const grid        = document.getElementById("courseGrid");
const emptyState  = document.getElementById("emptyState");
const countEl     = document.getElementById("courseCount");
const searchInput = document.getElementById("searchInput");

/* Escape text before putting it into HTML (safe if titles ever contain < or &) */
function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}

/* Random photo for each card, from the free service picsum.photos.
   The "seed" gives every course its own photo, and the same photo
   every time (so cards don't change while you search).
   To use your own image later, return its path here instead. */
function coursePhoto(course) {
  const id = COURSES.indexOf(course);   // position in the full list, not the filtered one
  return `https://picsum.photos/seed/nibras-${id}/640/400`;
}

/* ---------- 2. RENDER CARDS ----------
   Builds the HTML for a list of courses and puts it in the grid. */
function renderCourses(list) {
  grid.innerHTML = list.map((course) => {
    const title = escapeHTML(course.title);
    return `
      <article class="card">
        <div class="card__image" style="--hue:${Number(course.hue) || 218}">
          <!-- Photo; if it fails to load (e.g. offline) it is removed and the gradient shows -->
          <img class="card__photo" src="${coursePhoto(course)}" alt="" loading="lazy" onerror="this.remove()" />
          ${course.isNew ? '<span class="badge">جديد</span>' : ""}
          <span>${title}</span>
        </div>
        <div class="card__body">
          <h3 class="card__title" title="${title}">${title}</h3>
          <hr class="card__divider" />
          <div class="card__meta">
            <span>${ICON_PERSON}${escapeHTML(course.instructor)}</span>
            <span>${ICON_CLOCK}${escapeHTML(course.duration)}</span>
          </div>
        </div>
      </article>`;
  }).join("");

  // Show the "no results" message when the list is empty
  emptyState.hidden = list.length > 0;
  countEl.textContent = list.length;
}

/* ---------- 3. LIVE SEARCH ----------
   Normalises Arabic letters so e.g. "اساسيات" also matches "أساسيات". */
function normalize(text) {
  return text
    .toLowerCase()
    .replace(/[ً-ْ]/g, "")   // remove harakat (diacritics)
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim();
}

searchInput.addEventListener("input", () => {
  const query = normalize(searchInput.value);
  const filtered = COURSES.filter((c) => normalize(c.title).includes(query));
  renderCourses(filtered);
});

/* ---------- 4. DARK MODE ----------
   Adds data-theme="dark" to <html>; CSS variables do the rest.
   The choice is saved in localStorage so it survives a page reload. */
const themeToggle = document.getElementById("themeToggle");
const root = document.documentElement;

function applyTheme(theme) {
  if (theme === "dark") root.setAttribute("data-theme", "dark");
  else root.removeAttribute("data-theme");
}

// On load: use the saved choice, otherwise follow the device setting
const savedTheme = localStorage.getItem("theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
  localStorage.setItem("theme", next);
});

/* ---------- 5. MOBILE MENU ---------- */
const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

menuToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", isOpen);
});

/* ---------- 6. CHATBOT BUTTON ----------
   Shows a small "قريباً" bubble for 2.5 seconds. */
const chatFab = document.getElementById("chatFab");
const chatToast = document.getElementById("chatToast");
let toastTimer;

chatFab.addEventListener("click", () => {
  chatToast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (chatToast.hidden = true), 2500);
});

/* ---------- START: render all courses on page load ---------- */
renderCourses(COURSES);

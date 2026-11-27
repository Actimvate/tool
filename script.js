/* ============================================================================
   ACTIMVATED — script.js
   One small shared script. No libraries. Nothing is tracked and nothing is
   sent anywhere: the three answers a visitor gives stay in their own browser.

     1. The three questions. The answers are saved on the phone, they switch on
        the "for you" text, they build the "Your Plan" page, and they are
        placed inside every WhatsApp message, so the visitor only adds a name.
     2. Honest Answers: topic buttons, a search box, and the visitor's own
        worry moved to the top.
     3. The full-screen page list.
     4. WhatsApp messages, ready to send.
     5. Videos: a picture first, the player only after a tap.
     6. Your logo and leader photos, if the files are added (see README.md).
     7. A quiet fade-in for headings further down, the gold coins that begin to
        drop when their box comes into view, and the year in the footer.

   The website works without this file too: every question, every page and
   every WhatsApp link is ordinary HTML on the page.
   ========================================================================== */

var WA_NUMBER = "2347040540908";
var PROFILE_KEY = "actimvated-profile";

/* ----------------------------------------------------------------------------
   The three questions, and the text that depends on the answers
   ---------------------------------------------------------------------------- */
var QUESTIONS = [
  { key: "who", title: "First, which of these sounds most like you right now?", two: false, opts: [
    ["worker", "I have a job", "I earn a salary, but I want more security"],
    ["student", "I am in school", "University, polytechnic or college"],
    ["waiting", "I am waiting", "For admission, NYSC or a job reply"],
    ["trader", "I run a small business", "A shop, a trade or a side hustle"],
    ["idle", "Nothing much is happening", "I am ready for something to change"],
  ] },
  { key: "want", title: "What would make the biggest difference to you this year?", two: true, opts: [
    ["income", "More money coming in", "Something extra, every month"],
    ["skill", "A skill people pay for", "Something nobody can take from me"],
    ["time", "Control over my time", "Not trading every hour for money"],
    ["family", "Taking care of family", "So the people I love can lean on me"],
  ] },
  { key: "worry", title: "And honestly, what worries you most about something like this?", two: true, opts: [
    ["scam", "Is this a scam?", "I have been burned before"],
    ["money", "I have no money to start", "Things are tight right now"],
    ["time", "I do not have time", "My days are already full"],
    ["selling", "I cannot sell to people", "I do not like begging friends"],
    ["people", "What will people say?", "Family, friends, church, school"],
  ] },
];

// Shown on the Home page after the third answer.
var RESULT = {
  worker: ["You have a job. Let it be your starting point, not your finish line.",
           "You do not need to quit anything. Learn a skill in your free hours, earn with it, then build the NeoLife business step by step, so your salary is not the only thing you have."],
  student: ["School comes first. But a skill can grow beside it.",
            "You can learn between lectures and leave school with something people already pay for. The training is free, so it costs you nothing."],
  waiting: ["Waiting time can be growing time.",
            "Admission, NYSC or a job reply can take long. The training is free, so you can start learning this week while you wait."],
  trader: ["You already earn. Now let a skill bring more customers.",
           "The free training teaches you to reach people online. Later, you can look at the NeoLife products as one more thing your customers buy again."],
  idle: ["No shame here. A blank page is a good place to start.",
         "You do not need money or experience to begin. The training is free, and a real person guides you one step at a time."],
};
var WORRY_LINE = {
  scam: "You asked if this is a scam. Good. We answer that question honestly, and we do not hide the part that is network marketing.",
  money: "You said money is tight. The training costs nothing. Only the NeoLife business has a registration cost, and you see the exact amount before you pay anything.",
  time: "You said your days are full. A few hours each week is enough to start, and there is no deadline.",
  selling: "You said you cannot sell. Then start with a skill. Selling is only part of Stage 3, and Stage 3 is your choice.",
  people: "You wonder what people will say. You never have to bring anyone, and a no from you is always respected.",
};

// Added inside every WhatsApp message, after "I just went through the Actimvated website."
var WHO_LINE = {
  worker: "I have a job, but I want something more secure.",
  student: "I am a student and I want to learn a skill while I am in school.",
  waiting: "I am waiting for admission, NYSC or a job, and I want to use this time well.",
  trader: "I run a small business and I want to grow it.",
  idle: "Nothing much is happening for me right now, and I am ready to start something.",
};

// What the visitor is asking for. Every green button names one of these in
// data-wa="start" (understand, rally, question, invite).
var INTENT = {
  start: "I would like to start the free training. What is the next step?",
  understand: "Someone told me about this, and I want to understand it first.",
  rally: "Please tell me the date and location of the Cheque Rally near me. I am in ____ state.",
  question: "I have a question: ",
  invite: "I would like to invite someone. Can you help me?",
};

(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function all(selector, scope) {
    return Array.prototype.slice.call((scope || doc).querySelectorAll(selector));
  }
  function esc(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function focusHeading(el) {
    var heading = el && el.querySelector("h2");
    if (heading) heading.focus({ preventScroll: true });
  }
  function scrollToEl(el, block) {
    if (!el) return;
    if (el.scrollIntoView) el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: block || "start" });
  }

  root.classList.add("js");

  /* ---------- 1. The saved answers ---------- */
  var KNOWN = /^(worker|student|waiting|trader|idle|income|skill|time|family|scam|money|selling|people)$/;

  function clean(value) { return KNOWN.test(value || "") ? value : ""; }

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
      if (saved && clean(saved.who)) return { who: clean(saved.who), want: clean(saved.want), worry: clean(saved.worry) };
    } catch (e) { /* storage can be blocked; the site then simply works without saved answers */ }
    return null;
  }
  function save(p) { try { localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch (e) {} }
  function clear() { try { localStorage.removeItem(PROFILE_KEY); } catch (e) {} }

  var profile = load();

  /* Shows the text that fits the visitor and hides the rest. The page itself
     also carries these classes from a tiny script in <head>, so a saved
     profile is applied before the page is painted. */
  function apply(p) {
    var classes = root.className.split(/\s+/).filter(function (c) {
      return c && !/^(who|want|worry)-/.test(c) && c !== "has-profile";
    });
    if (p) {
      classes.push("has-profile", "who-" + p.who);
      if (p.want) classes.push("want-" + p.want);
      if (p.worry) classes.push("worry-" + p.worry);
    }
    root.className = classes.join(" ");
    buildWhatsApp(p);
    orderQuestions(p);
  }

  /* ---------- 2. The three questions ---------- */
  function Quiz(el) {
    var answers = {};
    var step = 0;
    var mode = el.getAttribute("data-quiz"); // "home" shows a short result card, "plan" reveals the plan below

    function render() {
      var q = QUESTIONS[step];
      var pct = Math.round(((step + 1) / QUESTIONS.length) * 100);
      el.innerHTML =
        '<div class="quiz-top"><span>Question ' + (step + 1) + " of " + QUESTIONS.length + "</span>" +
        '<span class="quiz-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span></div>' +
        '<div class="quiz-step"><h2 class="q" id="' + el.id + '-q" tabindex="-1">' + esc(q.title) + "</h2>" +
        '<div class="opts' + (q.two ? " two" : "") + '" role="group" aria-labelledby="' + el.id + '-q">' +
        q.opts.map(function (o) {
          return '<button type="button" class="opt" data-v="' + o[0] + '" aria-pressed="' + (answers[q.key] === o[0]) + '">' +
            '<span class="dot" aria-hidden="true"></span><span>' + esc(o[1]) + "<small>" + esc(o[2]) + "</small></span></button>";
        }).join("") + "</div></div>" +
        '<div class="quiz-nav">' + (step > 0
          ? '<button type="button" class="linkbtn" data-back>Back</button>'
          : '<span class="small">Takes 20 seconds. Your answers stay on your phone.</span>') + "</div>";
    }

    function result() {
      var r = RESULT[answers.who] || RESULT.idle;
      var worry = WORRY_LINE[answers.worry];
      el.innerHTML = '<div class="quiz-step result" aria-live="polite">' +
        '<div class="quiz-top"><span>Here is what we heard</span><span class="quiz-bar" aria-hidden="true"><i style="width:100%"></i></span></div>' +
        "<h2>" + esc(r[0]) + "</h2><p>" + esc(r[1]) + "</p>" + (worry ? "<p>" + esc(worry) + "</p>" : "") +
        '<div class="btn-row"><a class="btn" href="your-plan.html">See your plan</a>' +
        '<button type="button" class="linkbtn" data-reset>Change my answers</button></div></div>';
      focusHeading(el);
    }

    el.addEventListener("click", function (e) {
      var opt = e.target.closest(".opt");
      if (opt) {
        answers[QUESTIONS[step].key] = opt.getAttribute("data-v");
        all(".opt", el).forEach(function (o) { o.setAttribute("aria-pressed", String(o === opt)); });
        setTimeout(function () {
          if (step < QUESTIONS.length - 1) {
            step++;
            render();
            focusHeading(el);
          } else {
            profile = { who: answers.who, want: answers.want, worry: answers.worry };
            save(profile);
            apply(profile);
            if (mode === "plan") {
              scrollToEl(doc.getElementById("plan-start"));
            } else {
              result();
            }
          }
        }, calm ? 0 : 220);
        return;
      }
      if (e.target.closest("[data-back]")) {
        step = Math.max(0, step - 1);
        render();
        focusHeading(el);
      }
    });

    this.reset = function () { answers = {}; step = 0; render(); };
    if (profile && mode !== "plan") {
      answers = { who: profile.who, want: profile.want, worry: profile.worry };
      result();
    } else {
      render();
    }
  }

  var quizzes = all("[data-quiz]").map(function (el) { return new Quiz(el); });

  /* "Change my answers" / "Retake the three questions" */
  doc.addEventListener("click", function (e) {
    if (!e.target.closest("[data-reset]")) return;
    e.preventDefault();
    clear();
    profile = null;
    apply(null);
    quizzes.forEach(function (q) { q.reset(); });
    var target = doc.querySelector("[data-quiz]");
    if (target) {
      scrollToEl(target, "center");
      focusHeading(target);
    } else {
      location.href = "your-plan.html";
    }
  });

  /* ---------- 3. WhatsApp messages that already know the visitor ---------- */
  function message(p, intent) {
    var text = "Hello! My name is ____. I just went through the Actimvated website. ";
    if (p && WHO_LINE[p.who]) text += WHO_LINE[p.who] + " ";
    return text + (INTENT[intent] || INTENT.start);
  }

  function buildWhatsApp(p) {
    all("a[data-wa]").forEach(function (a) {
      a.href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(message(p, a.getAttribute("data-wa")));
      a.target = "_blank";
      a.rel = "noopener";
    });
    /* the page can show the message of its closing button before it is sent */
    all("[data-wa-preview]").forEach(function (box) {
      var main = doc.querySelector('.cta a[data-wa="start"]') || doc.querySelector(".cta a[data-wa]");
      box.textContent = "\u201C" + message(p, main ? main.getAttribute("data-wa") : "start") + "\u201D";
    });
  }

  /* ---------- 4. Honest Answers: your worry first, topics, search ---------- */
  var faq = doc.querySelector("[data-faq]");
  /* where every question started, so it can go back when the answers change */
  var homes = all(".qa", faq).map(function (q) {
    return { q: q, parent: q.parentNode, next: q.nextSibling };
  });
  var chips = all("[data-topic]");
  var search = doc.getElementById("faq-search");
  var empty = doc.querySelector(".empty");
  var topic = "all";

  function orderQuestions(p) {
    if (!faq) return;
    var mineBox = faq.querySelector(".faq__mine");
    var first = null;

    /* every question goes back to its own group (last one first, so the order stays) */
    for (var i = homes.length - 1; i >= 0; i--) {
      var h = homes[i];
      if (h.q.parentNode !== h.parent) {
        h.parent.insertBefore(h.q, h.next && h.next.parentNode === h.parent ? h.next : null);
      }
      h.q.classList.remove("mine");
    }
    /* then the ones about the visitor's own worry move to the top */
    if (p && p.worry && mineBox) {
      homes.forEach(function (h) {
        if ((" " + (h.q.getAttribute("data-for") || "") + " ").indexOf(" " + p.worry + " ") < 0) return;
        h.q.classList.add("mine");
        mineBox.appendChild(h.q);
        if (!first) first = h.q;
      });
    }
    homes.forEach(function (h) { h.q.open = false; });
    if (mineBox) mineBox.hidden = !first;
    if (first) first.open = true;
    else if (homes.length) homes[0].q.open = true;
  }

  function filterQuestions() {
    if (!faq) return;
    var term = (search ? search.value : "").trim().toLowerCase();
    var shown = 0;
    all(".qa", faq).forEach(function (q) {
      var tags = " " + (q.getAttribute("data-t") || "") + " ";
      var ok = (topic === "all" || tags.indexOf(" " + topic + " ") > -1) &&
               (!term || q.textContent.toLowerCase().indexOf(term) > -1);
      q.hidden = !ok;
      if (ok) shown++;
    });
    /* a group with nothing left in it hides its title too */
    all(".faq__group", faq).forEach(function (group) {
      if (!group.classList.contains("faq__mine")) group.hidden = !group.querySelector(".qa:not([hidden])");
    });
    if (empty) empty.hidden = shown > 0;
  }

  function setTopic(name) {
    topic = name;
    chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-topic") === name)); });
    filterQuestions();
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () { setTopic(chip.getAttribute("data-topic")); });
  });
  if (search) search.addEventListener("input", filterQuestions);

  /* a link can open one question directly, for example faq.html#pyramid */
  function openLinkedQuestion() {
    if (!location.hash || !faq) return;
    var target = doc.getElementById(location.hash.slice(1));
    if (!target || target.tagName !== "DETAILS") return;
    if (target.hidden) { // it was filtered out: show everything again
      if (search) search.value = "";
      setTopic("all");
    }
    target.open = true;
  }

  apply(profile);
  openLinkedQuestion();
  window.addEventListener("hashchange", openLinkedQuestion);

  /* ---------- 5. The full-screen menu ---------- */
  var menu = doc.getElementById("menu");
  var openBtn = doc.querySelector("[data-menu-open]");

  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle("open", open);
    menu.setAttribute("aria-hidden", String(!open));
    if (openBtn) openBtn.setAttribute("aria-expanded", String(open));
    doc.body.style.overflow = open ? "hidden" : "";
    if (open) {
      var close = menu.querySelector("[data-menu-close]");
      if (close) close.focus();
    } else if (openBtn) {
      openBtn.focus();
    }
  }

  if (menu && openBtn) {
    openBtn.addEventListener("click", function () { setMenu(true); });
    all("[data-menu-close]").forEach(function (b) { b.addEventListener("click", function () { setMenu(false); }); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    doc.addEventListener("keydown", function (e) {
      if (!menu.classList.contains("open")) return;
      if (e.key === "Escape") { setMenu(false); return; }
      /* keep the keyboard inside the open menu */
      if (e.key === "Tab") {
        var items = all("a[href], button", menu).filter(function (el) { return el.offsetParent !== null; });
        if (!items.length) return;
        var firstItem = items[0], lastItem = items[items.length - 1];
        if (e.shiftKey && doc.activeElement === firstItem) { e.preventDefault(); lastItem.focus(); }
        else if (!e.shiftKey && doc.activeElement === lastItem) { e.preventDefault(); firstItem.focus(); }
      }
    });
  }

  /* ---------- 6. Header line and the floating WhatsApp button ---------- */
  var top = doc.querySelector(".top");
  var floatWa = doc.querySelector(".float-wa");
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (top) top.classList.toggle("scrolled", y > 8);
    if (floatWa) floatWa.classList.toggle("show", y > 500);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 7. Optional pictures: logo and leader photos ---------- */
  /* Each <img data-swap> lies on top of a fallback that is already on the page
     (the word "Actimvated", or a person's initials). */
  function showPicture(img) {
    img.classList.add("is-on");
    var brand = img.closest(".brand");
    if (brand) {
      brand.classList.add("has-logo");
      /* a wide logo usually already contains the name, so the word is hidden */
      if (img.naturalWidth / img.naturalHeight >= 2.4) brand.classList.add("logo-wide");
    }
  }
  function hidePicture(img) {
    /* the browser can still fire "error" after the image is gone, so check first */
    if (img.parentNode) img.parentNode.removeChild(img);
  }
  all("img[data-swap]").forEach(function (img) {
    img.addEventListener("load", function () { showPicture(img); });
    img.addEventListener("error", function () { hidePicture(img); });
    if (img.complete) {
      if (img.naturalWidth > 0) showPicture(img);
      else hidePicture(img);
    }
  });

  /* ---------- 8. Videos: a picture first, the player only after a tap ---------- */
  function youtubeId(value) {
    var id = String(value || "").trim();
    var bare = /^[A-Za-z0-9_-]{11}$/.exec(id);
    if (bare) return bare[0];
    var inLink = /(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/.exec(id);
    return inLink ? inLink[1] : "";
  }

  all("a.video[href]").forEach(function (link) {
    var id = youtubeId(link.getAttribute("href"));
    if (!id) return;
    var title = (link.getAttribute("aria-label") || "Video").replace(/^Play video: /, "");

    /* the cover picture comes from YouTube and is loaded only when it is near the screen */
    var cover = doc.createElement("img");
    cover.alt = "";
    cover.loading = "lazy";
    cover.decoding = "async";
    cover.src = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
    cover.addEventListener("error", function () { if (cover.parentNode) cover.parentNode.removeChild(cover); });
    link.insertBefore(cover, link.firstChild);

    link.addEventListener("click", function (e) {
      /* a long press, or a click meant for a new tab, still opens YouTube normally */
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      var player = doc.createElement("iframe");
      player.title = title;
      player.loading = "lazy";
      player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen; web-share";
      player.allowFullscreen = true;
      player.referrerPolicy = "strict-origin-when-cross-origin";
      player.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
      link.innerHTML = "";
      link.appendChild(player);
      link.classList.add("is-playing");
      link.removeAttribute("href");
      link.removeAttribute("target");
      link.removeAttribute("rel");
      link.removeAttribute("aria-label");
    });
  });

  /* ---------- 9. Invite page: copy and share ---------- */
  var toast = doc.querySelector(".toast");
  function say(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(say.timer);
    say.timer = setTimeout(function () { toast.classList.remove("show"); }, 2200);
  }
  /* every ready-made message ends with the address of the site */
  var site = location.href.replace(/[^/]*([?#].*)?$/, "");
  all("[data-msg]").forEach(function (p) { p.textContent = p.textContent.trim() + "\n\n" + site; });

  all("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var text = doc.getElementById(button.getAttribute("data-copy")).textContent;
      var fallback = function () { say("Press and hold the message to copy it"); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { say("Message copied"); }, fallback);
      } else {
        fallback();
      }
    });
  });
  all("a[data-share]").forEach(function (a) {
    var text = doc.getElementById(a.getAttribute("data-share")).textContent;
    a.href = "https://wa.me/?text=" + encodeURIComponent(text);
    a.target = "_blank";
    a.rel = "noopener";
  });

  /* ---------- 10. A quiet fade-in for headings further down ---------- */
  if (!calm && "IntersectionObserver" in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          seen.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -4% 0px" });
    all("main h2, main .stage, main .card, main .msg, main .video-card, main .leader, main .talk, main .links-list").forEach(function (el) {
      /* anything already on the first screen is left alone, so it can never stay hidden */
      if (el.getBoundingClientRect().top < window.innerHeight * 0.96) return;
      el.classList.add("reveal");
      seen.observe(el);
    });
  }

  /* ---------- 10b. The gold coins begin to drop when their box comes into view ---------- */
  var art = doc.querySelector(".hero-art");
  if (art) {
    if (!calm && "IntersectionObserver" in window) {
      var artSeen = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          art.classList.add("is-inview");
          artSeen.disconnect();
        });
      }, { threshold: 0.15 });
      artSeen.observe(art);
    } else {
      /* without the observer (or without movement) the page shows the coins at once */
      art.classList.add("is-inview");
    }

    /* On wide screens the box moves down with the page while the coins wait at
       the top, so the distance a coin falls changes as you scroll. This keeps
       that distance measured, so each coin reaches the slit just in time. */
    var drop = art.querySelector(".coin-drop");
    var box = art.querySelector(".path-card");
    var wide = window.matchMedia ? window.matchMedia("(min-width: 980px)") : null;
    var queued = false;
    function measureFall() {
      queued = false;
      if (!drop || !box) return;
      if (wide && wide.matches) {
        var fall = box.getBoundingClientRect().top - drop.getBoundingClientRect().top;
        drop.style.setProperty("--fall", Math.max(0, Math.round(fall)) + "px");
      } else {
        drop.style.removeProperty("--fall");
      }
    }
    function queueFall() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(measureFall);
    }
    measureFall();
    window.addEventListener("scroll", queueFall, { passive: true });
    window.addEventListener("resize", queueFall);
    window.addEventListener("load", queueFall);
  }

  /* ---------- 11. Year in the footer ---------- */
  all("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
})();

/*
 * Free-quote form on /contact/ (markup copied from the Fluent Forms form on
 * baycoastbros.com). Replaces the WordPress plugin's JavaScript:
 *  - shows the follow-up option groups for the chosen service (Fluent's
 *    conditional logic, same rules as the live form)
 *  - required-field validation with Fluent's inline error markup
 *  - submits to Gravity Forms form 1283 (the form's `action` in
 *    src/content/pages/contact.md is its REST submissions URL) and shows the
 *    success message, or Gravity Forms' validation errors next to the fields.
 *    With an empty `action`, submitting shows an error and sends nothing.
 */
(function () {
  var form = document.getElementById("fluentform_3");
  if (!form) return;
  form.classList.remove("ff-form-loading");
  form.classList.add("ff-form-loaded");

  var ANY = "A few of the above…";
  var conditions = {
    window_options: ["Window Cleaning", ANY],
    pressure_options: ["Pressure & Soft Wash", ANY],
    paver_options: ["Paver Sealing", ANY],
  };
  var rules = {
    first_name: "First Name is required",
    email: "Email is required",
    service_needed: "Please choose what you need help with",
    sms_consent: "Please choose Yes or No for text messages",
  };

  function groupOf(name) {
    var el = form.querySelector('[data-name="' + name + '"]');
    return el && el.closest(".ff-el-group");
  }
  function value(name) {
    var checked = form.querySelector('[name="' + name + '"]:checked');
    if (checked) return checked.value;
    var el = form.querySelector('[name="' + name + '"]:not([type=radio]):not([type=checkbox])');
    return el ? el.value.trim() : "";
  }

  function applyConditions() {
    var chosen = value("service_needed");
    Object.keys(conditions).forEach(function (name) {
      var group = groupOf(name);
      if (!group) return;
      var show = conditions[name].indexOf(chosen) !== -1;
      group.style.display = show ? "block" : "";
      group.classList.toggle("ff_excluded", !show);
    });
  }
  form.addEventListener("change", applyConditions);
  applyConditions();

  function setError(name, message) {
    var group = groupOf(name);
    if (!group) return;
    var old = group.querySelector(".error.text-danger");
    if (old) old.remove();
    group.classList.toggle("ff-el-is-error", !!message);
    if (message) {
      var div = document.createElement("div");
      div.className = "error text-danger";
      div.textContent = message;
      (group.querySelector(".ff-el-input--content") || group).appendChild(div);
    }
  }

  function validate() {
    var ok = true;
    Object.keys(rules).forEach(function (name) {
      var missing = !value(name);
      if (missing) ok = false;
      setError(name, missing ? rules[name] : "");
    });
    var email = value("email");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("email", "Please enter a valid email");
      ok = false;
    }
    return ok;
  }

  function showStack(message) {
    var stack = form.parentNode.querySelector(".ff-errors-in-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.className = "ff-errors-in-stack";
      form.parentNode.insertBefore(stack, form.nextSibling);
    }
    stack.style.display = "block";
    stack.innerHTML = '<div class="error text-danger"></div>';
    stack.firstChild.textContent = message;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) {
      var first = form.querySelector(".ff-el-is-error");
      if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    var endpoint = form.getAttribute("action");
    if (!endpoint) {
      showStack("Sorry, online quote requests aren't connected yet. Please call or text (813) 407-1210.");
      return;
    }
    var button = form.querySelector(".ff-btn-submit");
    if (button) button.classList.add("ff-working", "disabled");
    fetch(endpoint, { method: "POST", body: toGravityForms(), headers: { Accept: "application/json" } })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (res.ok && data.is_valid !== false) return data;
          // Gravity Forms validation errors come back keyed by field id.
          var messages = data.validation_messages || {};
          Object.keys(messages).forEach(function (id) {
            if (GF_NAME[id]) setError(GF_NAME[id], messages[id]);
          });
          throw new Error(String(res.status));
        });
      })
      .then(function () {
        var done = document.createElement("div");
        done.className = "ff-message-success";
        done.setAttribute("role", "status");
        done.textContent = "Thanks! We got your request and will reach out shortly.";
        form.replaceWith(done);
      })
      .catch(function () {
        if (button) button.classList.remove("ff-working", "disabled");
        showStack("Sorry, something went wrong sending your request. Please call or text (813) 407-1210.");
      });
  });

  // Gravity Forms form 1283 ("Bay Coast Bros Exterior Solutions - Free Quote
  // Request") on onboarding.apexveterinarymarketing.com. The form's `action` is
  // that form's REST submissions endpoint, which takes input_<field id> values.
  // Checkbox options post as input_<field>_<n>, where n skips multiples of 10
  // (Gravity Forms numbering). If a field is added or reordered in Gravity
  // Forms, update this map.
  var GF_FIELDS = {
    first_name: 1, last_name: 2, email: 3, phone: 4, address: 5, service_needed: 6,
    "window_options[]": 7, "pressure_options[]": 8, "paver_options[]": 9, "bonus_options[]": 10,
    message: 11, sms_consent: 12,
  };
  var PAGE_URL_FIELD = 13;
  var GF_NAME = {};
  Object.keys(GF_FIELDS).forEach(function (name) { GF_NAME[GF_FIELDS[name]] = name.replace("[]", ""); });

  function choiceNumber(index) {
    var n = 0;
    for (var i = 0; i <= index; i++) { n++; if (n % 10 === 0) n++; }
    return n;
  }

  function toGravityForms() {
    var body = new URLSearchParams();
    Object.keys(GF_FIELDS).forEach(function (name) {
      var id = GF_FIELDS[name];
      var inputs = form.querySelectorAll('[name="' + name + '"]');
      if (!inputs.length) return;
      if (inputs[0].type === "checkbox") {
        Array.prototype.forEach.call(inputs, function (input, i) {
          if (input.checked) body.append("input_" + id + "_" + choiceNumber(i), input.value);
        });
      } else {
        var v = value(name);
        if (v) body.append("input_" + id, v);
      }
    });
    body.append("input_" + PAGE_URL_FIELD, location.href);
    return body;
  }
})();

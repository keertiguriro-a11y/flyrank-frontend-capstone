"""Browser tests. Run: python3 tests/settings-form.test.py  (needs Playwright + Chromium)"""
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parent.parent / "src/components/SettingsForm.html").as_uri()
MSG = {
    "fullName": "Full name is required",
    "email": "Please enter a valid email address",
    "phone": "Enter a valid 10-digit phone number",
    "address": "Delivery address is required",
}
VALID = {"fullName": "Ayesha Khan", "email": "ayesha@example.com",
         "phone": "0300 1234567", "address": "12 Mall Road, Lahore"}
INVALID = {
    "fullName": ["", "   "],
    "address": ["", "   ", "\n\n"],
    "email": ["", "   ", "plain", "user@", "@example.com", "user@domain",
              "user@.com", "user@domain.", "user@a..com", "a b@example.com", "a@@example.com"],
    "phone": ["", "   ", "1", "123456789", "123-456-789", "(030) 012-345",
              "abcdefghij", "03001234abc567"],
}
ALSO_VALID = {
    "email": ["a.b+tag@shop.co.uk", "  padded@example.com  "],
    "phone": ["0300123456", "+92 300 1234567", "(030) 0123-4567"],
}
results = []

def check(label, ok):
    results.append(ok)
    print(("PASS " if ok else "FAIL ") + label)

def submit(page, **override):
    page.goto(URL)
    for k, v in {**VALID, **override}.items():
        page.fill(f"#{k}", v)
    page.click("button[type=submit]")

def errors(page):
    return {k: page.inner_text(f"#{k}-error") if page.is_visible(f"#{k}-error") else "" for k in MSG}

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    js_errors = []
    page.on("pageerror", lambda e: js_errors.append(str(e)))

    submit(page, **{k: "" for k in MSG})
    check("all empty: every error shows", errors(page) == MSG)
    check("all empty: focus moves to first bad field", page.evaluate("document.activeElement.id") == "fullName")
    check("all empty: no success message", page.inner_text("body").find("passed all checks") == -1)

    for field, values in INVALID.items():
        for value in values:
            submit(page, **{field: value})
            expected = {k: (MSG[k] if k == field else "") for k in MSG}
            ok = (errors(page) == expected
                  and page.get_attribute(f"#{field}", "aria-invalid") == "true"
                  and not page.is_visible("#status"))
            check(f"invalid {field} {value!r}", ok)

    for field, values in ALSO_VALID.items():
        for value in values:
            submit(page, **{field: value})
            check(f"valid {field} {value!r}", not any(errors(page).values()) and page.is_visible("#status"))

    submit(page, email="bad")
    page.fill("#email", "good@example.com")
    check("error clears once corrected", errors(page)["email"] == "")

    for width, height in [(375, 812), (1280, 800)]:
        page.set_viewport_size({"width": width, "height": height})
        submit(page, **{k: "" for k in MSG})
        check(f"{width}px: no horizontal scroll",
              page.evaluate("document.documentElement.scrollWidth <= innerWidth"))
        below = True
        for k in MSG:
            i, e = page.locator(f"#{k}").bounding_box(), page.locator(f"#{k}-error").bounding_box()
            below &= 0 <= e["y"] - (i["y"] + i["height"]) <= 12 and abs(e["x"] - i["x"]) < 1
        check(f"{width}px: each error sits right below its input", below)
        check(f"{width}px: labels visible",
              all(page.is_visible(f"label[for={k}]") for k in MSG))
        page.screenshot(path=f"/tmp/form-{width}.png", full_page=True)

    page.goto(URL)
    order = []
    for _ in range(5):
        page.keyboard.press("Tab")
        order.append(page.evaluate(
            "[document.activeElement.id || document.activeElement.type, getComputedStyle(document.activeElement).outlineStyle, getComputedStyle(document.activeElement).outlineWidth]"))
    check("Tab order is name, email, phone, address, button",
          [o[0] for o in order] == ["fullName", "email", "phone", "address", "submit"])
    check("every stop has a 3px focus outline", all(o[1:] == ["solid", "3px"] for o in order))
    page.keyboard.press("Enter")
    check("keyboard submit triggers all errors", errors(page) == MSG)
    check("no JavaScript errors", not js_errors)
    browser.close()

print(f"\n{sum(results)}/{len(results)} passed")
raise SystemExit(0 if all(results) else 1)
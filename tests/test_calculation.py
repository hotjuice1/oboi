"""Calculator regression cases; run with python tests/test_calculation.py."""
from pathlib import Path
import os
from threading import Thread
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"), args=["--no-sandbox"])
    page = browser.new_page(viewport={"width":390,"height":844}, is_mobile=True, has_touch=True)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(url)
    def fill(**data):
        for name,value in data.items():
            page.locator("#"+name).fill(str(value))
    def select(name,index):
        page.locator("#"+name).select_option(index=index)
    def total(text):
        actual=page.locator("#total").inner_text()
        assert actual==text,(actual,text,page.locator("#hint").inner_text())
    def breakdown(text):
        assert text in page.locator("#breakdown").inner_text(),page.locator("#breakdown").inner_text()
    def reset():
        page.evaluate("restore()")
    # Documented calculation: 25m perimeter, 0.53m rolls, height 2.75m, rapport .63m.
    page.locator("#types button").nth(1).click()
    fill(p=25,h=2.75,w=53,l=8.2,r=63)
    total("24 рул.")
    # Existing meter calculation.
    reset()
    fill(p=12,h=2.8,w=137,r=68)
    total("31 пог. м")
    # Complex walls: independent rounding vs explicit carry through a compatible corner.
    reset()
    select("shape",2)
    fill(h=2.5,w=100,r=50,wall1=1.2)
    page.locator("#add-wall").click()
    fill(wall2=0.8)
    total("8 пог. м")
    breakdown("Полос по стенам — 3")
    select("carry2",1)
    total("5 пог. м")
    breakdown("Полос по стенам — 2")
    # Persistence of wall widths, carry and current mode.
    page.reload()
    total("5 пог. м")
    assert page.locator("#wall2").input_value()=="0.8"
    assert page.locator("#carry2").evaluate("(e)=>e.selectedIndex")==1
    page.locator("#save").click()
    fill(project="Тест",space="Комната")
    page.locator("#confirm").click()
    page.locator("#nav button").nth(1).click()
    assert page.get_by_role("heading",name="Комната",exact=True).is_visible()
    page.locator("#list").get_by_role("button",name="Открыть").click()
    total("5 пог. м")
    # Reserve only when selected, calculated as whole strips.
    page.locator("#extras summary").click()
    fill(reserve=10)
    total("8 пог. м")
    breakdown("2 + 1 в запас")
    # Full size opening on second wall; no deduction if it crosses a corner.
    fill(reserve=0)
    select("carry2",0)
    page.locator("#holes summary").click()
    page.locator("#add").click()
    fill(x1=1.2,y1=80,z1=250,s1=0)
    total("5 пог. м")
    fill(x1=1)
    total("Проверьте проёмы")
    # Shifted match uses the same long cut on each full strip.
    reset()
    select("match",2)
    fill(p=3,h=2.3,w=100,r=60,shift=30)
    total("9 пог. м")
    breakdown("3 × 3 м")
    # Direct match without a repeat still works and switches modes cleanly.
    reset()
    select("match",1)
    fill(p=5,h=2.5,w=100)
    total("13 пог. м")
    select("shape",1)
    fill(a=3,b=2)
    total("25 пог. м")
    # Ensure no horizontal overflow on the phone and card nav still works.
    select("shape",2)
    fill(wall1=2)
    page.locator("#wall1").blur()  # Navigation returns after the keyboard closes.
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("#nav button").nth(1).click()
    assert page.locator("#title").inner_text()=="Проекты"
    assert not errors,errors
    browser.close()
server.shutdown()
print("All calculator regression cases passed")

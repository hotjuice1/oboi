"""Run with CHROMIUM_PATH=/path/to/chromium python tests/test_mascot.py."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect

server = ThreadingHTTPServer(("127.0.0.1", 0), partial(
    SimpleHTTPRequestHandler, directory=str(Path(__file__).resolve().parents[1])))
Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
    page = browser.new_page(viewport={"width":390,"height":844}, is_mobile=True, has_touch=True)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.clock.install()
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    choice = page.locator("#mascot-choice")
    frog = page.locator("#frog")
    cat = page.locator("#scene")
    expect(choice).to_have_value("cat")
    page.tap("#demo")
    page.fill("#p","12.0")
    page.locator("#p").blur()
    expect(page.locator("#total")).to_have_text("31 пог. м")
    page.tap("#pet")
    expect(cat).to_have_attribute("data-scene","17")
    choice.select_option("frog")
    expect(frog).to_have_attribute("data-scene","wave")
    expect(page.locator("#pet,#scene,#cat-lunch-bubble,#shake-toggle")).to_have_count(0)
    expect(page.locator("#kitten")).to_be_hidden()
    page.tap("#frog")
    expect(frog).to_have_attribute("data-scene","twins")
    choice.select_option("cat")
    expect(frog).to_have_count(0)
    expect(cat).to_have_count(1)
    box = page.locator("#pet").bounding_box()
    x,y = box["x"]+box["width"]/2,box["y"]+box["height"]/2
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+20,y)
    expect(cat).to_have_attribute("data-scene","20")
    choice.select_option("frog")
    page.mouse.up()
    page.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    page.context.set_offline(True)
    page.reload()
    expect(choice).to_have_value("frog")
    expect(frog).to_have_attribute("data-scene","wave")
    expect(page.locator("#total")).to_have_text("31 пог. м")
    # Force a stretch after the greeting and check that input wins immediately.
    page.evaluate("window.realRandom = Math.random; Math.random = () => .9")
    page.clock.fast_forward(1800)
    expect(frog).to_have_attribute("data-scene","idle")
    frame = frog.locator("canvas").evaluate("c=>c.toDataURL()")
    page.clock.run_for(1100)
    assert frog.locator("canvas").evaluate("c=>c.toDataURL()") != frame
    page.clock.fast_forward(5000)
    expect(frog).to_have_attribute("data-scene","stretch")
    page.evaluate("Math.random = window.realRandom")
    page.tap("#frog")
    expect(frog).to_have_attribute("data-scene","twins")
    page.emulate_media(reduced_motion="reduce")
    expect(frog).to_have_attribute("data-scene","idle")
    frame = frog.locator("canvas").evaluate("c=>c.toDataURL()")
    page.clock.run_for(5500)
    assert frog.locator("canvas").evaluate("c=>c.toDataURL()") == frame
    page.emulate_media(reduced_motion="no-preference")
    page.wait_for_function("matchMedia('(prefers-reduced-motion: no-preference)').matches")
    # Taps advance the sequence offline, including during another scene.
    for story in ("firefly", "ufo", "hop", "twins"):
        page.tap("#frog")
        expect(frog).to_have_attribute("data-scene",story)
        frame = frog.locator("canvas").evaluate("c=>c.toDataURL()")
        page.clock.run_for(640)
        assert frog.locator("canvas").evaluate("c=>c.toDataURL()") != frame
        expect(cat).to_have_count(0)
    page.clock.fast_forward(3500)
    expect(frog).to_have_attribute("data-scene","idle")
    page.evaluate("location.hash='cat=1'")
    for _ in range(20):
        page.clock.fast_forward(6000)
        assert frog.get_attribute("data-scene") not in ("twins", "firefly", "ufo")
    expect(frog).to_have_attribute("data-scene","sleep")
    expect(cat).to_have_count(0)
    expect(page.locator("#visitor")).to_be_hidden()
    page.tap("#frog")
    expect(frog).to_have_attribute("data-scene","wave")
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+15,y)
    page.mouse.up()
    expect(frog).to_have_attribute("data-scene","love")
    page.evaluate("location.hash=''")
    choice.select_option("cat")
    page.reload()
    expect(choice).to_have_value("cat")
    expect(cat).to_have_count(1)
    expect(frog).to_have_count(0)
    assert not errors,errors
    browser.close()
server.shutdown()
print("Mascot switch, gestures, offline restore and sleep passed")

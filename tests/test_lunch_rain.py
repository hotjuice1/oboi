"""Desktop lunch decoration: run with CHROMIUM_PATH=/path/to/chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

url = (Path(__file__).resolve().parents[1] / 'index.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1366, 'height': 850}, timezone_id='Europe/Moscow')
    page.clock.install(time='2026-12-30T12:59:58+03:00')
    page.goto(url)
    rain = page.locator('#lunch-rain')
    expect(rain).to_have_count(0)
    before = page.locator('main').bounding_box()
    page.clock.fast_forward(2500)
    expect(rain).to_have_count(1)
    expect(rain.locator('svg')).to_have_count(12)
    assert page.locator('main').bounding_box() == before
    for kind in ['burger','pizza','fries']:
        expect(rain.locator(f'[data-food={kind}]')).to_have_count(4)
    assert rain.evaluate("e=>getComputedStyle(e).pointerEvents") == 'none'
    for lane in rain.locator('.lunch-lane').all():
        box = lane.bounding_box()
        assert box['x'] + box['width'] <= before['x'] or box['x'] >= before['x'] + before['width']
    page.locator('#demo').click()
    expect(page.locator('#total')).not_to_be_empty()
    page.locator('#theme').click()
    expect(rain).to_have_count(1)
    page.locator('#nav button').nth(1).click()
    expect(rain).to_have_count(0)
    page.locator('#nav button').nth(0).click()
    expect(rain).to_have_count(1)
    page.emulate_media(reduced_motion='reduce')
    expect(rain).to_have_count(0)
    page.emulate_media(reduced_motion='no-preference')
    expect(rain).to_have_count(1)
    page.clock.set_system_time('2026-12-30T14:00:00+03:00')
    page.clock.fast_forward(61000)
    expect(rain).to_have_count(0)
    mobile = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True,has_touch=True,timezone_id='Europe/Moscow')
    mobile.clock.install(time='2026-12-30T13:15:00+03:00')
    mobile.goto(url)
    expect(mobile.locator('#lunch-rain')).to_have_count(0)
    tablet = browser.new_page(viewport={'width':1280,'height':800},has_touch=True,is_mobile=True,timezone_id='Europe/Moscow')
    tablet.clock.install(time='2026-12-30T13:15:00+03:00')
    tablet.goto(url)
    expect(tablet.locator('#lunch-rain')).to_have_count(0)
    browser.close()
print('Lunch rain: time boundary, pixel items, lane isolation, themes, navigation, motion preference and touch devices passed.')

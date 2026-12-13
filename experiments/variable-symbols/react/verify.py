from io import BytesIO
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

page_data = Path('out/static-icons.html').read_bytes()
assert b'<script' not in page_data.lower()
with sync_playwright() as driver:
    browser = driver.chromium.launch(executable_path='/usr/bin/chromium', headless=True)
    context = browser.new_context(java_script_enabled=False, offline=True,
                                  viewport={'width': 1000, 'height': 600})
    page = context.new_page()
    requests = []
    page.on('request', lambda req: requests.append(req.url.split(':')[0]))
    page.set_content(page_data.decode())
    assert page.locator('script').count() == 0
    assert page.locator('svg > path').count() == 3
    for width in [1000, 375]:
        page.set_viewport_size({'width': width, 'height': 790})
        counts = []
        for svg in page.locator('svg').all():
            assert svg.is_visible()
            image = Image.open(BytesIO(svg.screenshot())).convert('RGB')
            total = sum(r > g + 60 and r > b + 50 for r,g,b in image.get_flattened_data())
            assert total > 400
            counts.append(total)
        print(width, counts)
        page.screenshot(path='out/checked-'+str(width)+'.png', full_page=True)
    assert not any(x in ('http','https') for x in requests)
    print('JS disabled, offline, external requests 0')
    browser.close()

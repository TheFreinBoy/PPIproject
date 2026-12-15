"""End-to-end checks in an isolated browser profile."""
import csv
import os
from datetime import datetime, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]


def run(browser, width):
    context = browser.new_context(viewport={'width': width, 'height': 840},
                                  timezone_id='America/New_York')
    p = context.new_page()
    p.set_default_timeout(2800)
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.clock.set_fixed_time(datetime(2026, 1, 20, 10, tzinfo=timezone.utc))
    p.goto((ROOT / 'index.html').as_uri())
    loc = p.locator
    click = p.click
    submit = 'dialog button[type=submit]'
    nav = '#side ' if width > 940 else '#mobile '
    assert p.evaluate("document.body.scrollWidth") == width
    assert loc('article').count() == 8
    click(nav + '[data-page=profile]')
    click('[data-act=cleanup]')
    click(submit)
    assert loc('progress').get_attribute('value') == '0'
    click('.heading [data-act=add]')
    click(submit)
    assert 'Вкажіть назву' in loc('#error').inner_text()
    name = 'Звіт, "Тест" <А>'
    p.fill('[name=name]', name)
    p.fill('[name=desc]', 'Опис завдання')
    p.select_option('[name=course]', '+new')
    p.fill('[name=custom]', 'Мережі')
    p.fill('[name=day]', '2026-01-21')
    p.fill('[name=time]', '12:00')
    click(submit)
    assert loc('article').count() == 1
    p.reload()
    assert loc('#modalTitle').inner_text() == 'Нагадування'
    assert loc('dialog strong').inner_text() == name
    click('[data-act=close]')
    p.reload()
    assert not loc('dialog').is_visible()
    assert loc('.due').inner_text().endswith('12:00')
    p.fill('input[type=search]', 'зВіТ')
    click('.task')
    assert loc('.desc').inner_text() == 'Опис завдання'
    click('[data-act=toggle].primary')
    p.reload()
    assert loc('.badge').inner_text() == 'Виконано'
    click(nav+'[data-page=stats]')
    assert loc('progress').get_attribute('value') == '100'
    click(nav+'[data-page=calendar]')
    click('[data-date="2026-01-21"]')
    click('.tick')
    click('.task')
    click('[data-act=edit]')
    p.fill('[name=time]', '11:45')
    click(submit)
    p.reload()
    assert loc('#modalTitle').inner_text() == 'Нагадування'
    click('[data-act=close]')
    click('[data-act=filters]')
    p.select_option('[name=course]', 'Мережі')
    p.select_option('[name=state]', 'done')
    click(submit)
    assert 'Нічого не знайдено' in loc('#results').inner_text()
    with p.expect_download() as down:
        click('header [data-act=export]')
    with down.value.path().open(encoding='utf-8-sig', newline='') as file:
        assert list(csv.reader(file))[1] == [name, 'Мережі', 'Нове', '2026-01-21 11:45']
    click('.tags [data-act=reset]')
    click('.task')
    click('[data-act=edit]')
    click('[data-act=clearDate]')
    click(submit)
    p.reload()
    assert 'Без дедлайну' in loc('.due').inner_text()
    click('[data-act=actions]')
    click('[data-act=delete]')
    click('.actions [data-act=close]')
    assert loc('article').count() == 1
    click('.task')
    click('[data-act=delete]')
    click(submit)
    p.reload()
    assert 'Завдань поки немає' in loc('#results').inner_text()
    assert not errors, errors
    print(f'{width}px: OK')
    context.close()


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv("EDUTASK_CHROME"))
        for size in [1366, 390, 320]:
            run(browser, size)
        browser.close()


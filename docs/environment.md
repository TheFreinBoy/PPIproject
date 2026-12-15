# Середовище

| | |
|---|---|
| ОС | Windows 11 Pro (10.0.26300) |
| Python | 3.13.5 (CI: 3.12) |
| Node.js | 24.13.0 (CI: 22) |
| Тести | pytest 8.4.2, node:test |
| Mock / stub | unittest.mock |
| Покриття | pytest-cov 6.3.0 (coverage 7.10.7), node --experimental-test-coverage |
| E2E | Playwright 1.66.0, Chromium |
| IDE | PyCharm |

Друга ОС: GitHub Actions, ubuntu-latest і macos-latest (див. .github/workflows/check.yml).

## Мутаційна перевірка

| Зміна | Результат |
|---|---|
| reminder.py: `remaining <= DAY` → `< DAY` | впало 2: test_window_edge[86400], test_arguments |
| model.py: `now > task.due` → `>=` | впав test_at_deadline |

Обидві помилки знайдено, код повернуто, 35 тестів знову зелені.

## Баг-репорт (чернетка)

- ID: BUG-1 (у Jira: EDU-20, тип Bug)
- Назва: нагадування не з'являється, коли до дедлайну рівно 24 години
- Кроки: дедлайн через 86 400 с, нагадування увімкнено, відкрити застосунок
- Очікується: нагадування є (EDU-9 / EDU-20)
- Фактично: нагадування немає
- Серйозність: High
- Виявив: test_window_edge[86400]

# Lumos Veritas

Статический архив ежедневной газеты волшебного и обычного миров.

Сайт публикуется через GitHub Pages из ветки `main`:

- сайт: https://dsrvhs.github.io/lumos-veritas/
- workflow: `.github/workflows/deploy.yml`
- базовые файлы сайта: `lumos-veritas-site.zip`
- новые выпуски и обновлённый индекс архива: `site-overlay/`
- ежедневный запуск GitHub Pages deployment: 06:00 МСК

Workflow распаковывает базовый архив, затем накладывает `site-overlay/`. При добавлении выпуска нужно сохранять прежние страницы и все записи `archive.json`.

Не добавляйте в публичный репозиторий пароли, токены и другие секреты.


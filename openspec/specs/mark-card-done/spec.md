# mark-card-done Specification

## Purpose
TBD - created by archiving change mark-card-done. Update Purpose after archive.

## Requirements

### Requirement: 1. Изменение отметки
Система SHALL вернуть 200 с обновлённой карточкой; true и false сохраняются до следующего запроса и обновления страницы.

#### Scenario: PATCH /cards/:id с boolean isDone
- **WHEN** PATCH /cards/:id с boolean isDone
- **THEN** вернуть 200 с обновлённой карточкой; true и false сохраняются до следующего запроса и обновления страницы

### Requirement: 2. Валидация
Система SHALL вернуть 400 из middleware без изменения карточки.

#### Scenario: isDone отсутствует или имеет тип, отличный от boolean
- **WHEN** isDone отсутствует или имеет тип, отличный от boolean
- **THEN** вернуть 400 из middleware без изменения карточки

### Requirement: 3. Отсутствующая карточка
Система SHALL вернуть 404 из контроллера; сервис сообщает null.

#### Scenario: обновление неизвестного id
- **WHEN** обновление неизвестного id
- **THEN** вернуть 404 из контроллера; сервис сообщает null

### Requirement: 4. Управление на карточке
Система SHALL отправить PATCH и обновить кэш React Query; при ошибке показать сообщение и сохранить прежнее состояние.

#### Scenario: нажатие переключателя выполнения
- **WHEN** нажатие переключателя выполнения
- **THEN** отправить PATCH и обновить кэш React Query; при ошибке показать сообщение и сохранить прежнее состояние

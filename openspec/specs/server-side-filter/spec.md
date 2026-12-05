# server-side-filter Specification

## Purpose
TBD - created by archiving change server-side-filter. Update Purpose after archive.

## Requirements

### Requirement: 1. Параметр фильтра
Система SHALL вернуть только невыполненные карточки, отобранные базой с параметром $1.

#### Scenario: GET /cards?hideDone=true
- **WHEN** GET /cards?hideDone=true
- **THEN** вернуть только невыполненные карточки, отобранные базой с параметром $1

### Requirement: 2. Выключенный фильтр
Система SHALL вернуть все карточки; SQL не содержит WHERE.

#### Scenario: параметр отсутствует либо hideDone=false
- **WHEN** параметр отсутствует либо hideDone=false
- **THEN** вернуть все карточки; SQL не содержит WHERE

### Requirement: 3. Неверный фильтр
Система SHALL вернуть 400 без запроса к базе.

#### Scenario: параметр повторён, вложен или отличен от true и false
- **WHEN** параметр повторён, вложен или отличен от true и false
- **THEN** вернуть 400 без запроса к базе

### Requirement: 4. Пустой результат
Система SHALL вернуть 200 и пустой массив.

#### Scenario: все карточки выполнены и фильтр включён
- **WHEN** все карточки выполнены и фильтр включён
- **THEN** вернуть 200 и пустой массив

### Requirement: 5. Обновление доски
Система SHALL изменить ключ React Query и отправить новый запрос; клиент не фильтрует результат.

#### Scenario: переключение hideDone
- **WHEN** переключение hideDone
- **THEN** изменить ключ React Query и отправить новый запрос; клиент не фильтрует результат

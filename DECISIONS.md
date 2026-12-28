# Decisions

Why this project is built the way it is, in the owner's own words. Each
`<!-- OWNER: ... -->` block is for you to replace with your answer.


## Money type

Chosen: `amount` is `Float` / `DOUBLE PRECISION`.

Я поменял в базе тип на NUMERIC с фиксированными 2 знаками после запятой, поскольку фиатные валюты имеют такую точность округления. При агрегировании сумм с типом Float появлялись огрехи в вычислениях значений balance и available. 


## Primary keys and seed data

Chosen: `SERIAL` ids.

Изначально, при первой вставке происходила ошибка, поскольку запись создавалась с id=1, а такой идентификатор уже использовался. Для решения данной проблемы в миграцию с первичными данными после добавления записей в таблицу транзакций была добавлена следующая команда:

`SELECT setval('transactions_id_seq', (SELECT MAX(id) FROM transactions));`


## Balance and available

Chosen: _not decided yet_

Баланс формируется из транзакций в статусе COMPLETED (из общей суммы входящих вычитается общая сумма исходящих). Available пресдставляет собой баланс за вычетом общей суммы исходящих транзакций в статусе HELD.


## Monthly stats

Chosen: _not decided yet_

Месяц извлекается из даты в формате 'YYYY-MM', перед этим даты в формате TIMESTAMPTZ переводятся в единую таймзону, которая берётся из переменных окружения, а по умолчанию равна 'UTC'. Для первой реплики я оставил значение по умолчанию, а для второй указал 'Europe/Moscow'.

Income - сумма входящих транзакций в статусе COMPLETED. Expense - сумма исходящих транзакций в статусе COMPLETED. Count - количество всех транзакций в статусе COMPLETED. При этом, переводы самому себе не учитываются ни в одном из этих показателей.

Суммы в разных валютах складываются путём конвертации всех валют в доллар. Курсы валют к доллару хранятся в созданной для этого таблице rates.


## Mutations and concurrency

Chosen: _not decided yet_

Значение available для аккаунтов пользователя проверяется дважды:
1) Проверяется перед проведением перевода/вывода. Операция проводится, если сумма на счету (или нескольких счетах) достаточна.
2) Создаются одна или более транзакций в статусе HELD. Больше одной транзакции создаётся, если один аккаунт не покрывает всю сумму списания, но общая сума на нескольких аккаунтах покрывает. 
3) Ещё раз проверяется значение available для аккаунтов пользователя в выбранной валюте. Если какой-то аккаунт ушёл в минус, переводим созданные транзакции в статус FAILED и выбрасываем ошибку. Если у всех аккаунтов значение available не отрицательное, то переводим транзакции в статус COMPLETED.


## Nested data in GraphQL

Chosen: _not decided yet_

Пример для пользователя Alice:

1) Получение пользователя по его имени:
```sql
SELECT * FROM users u WHERE u.name = 'Alice'
```

2) Получение списка аккаунтов (только если поле accounts запрошено):
```sql
SELECT a.id as id, a.currency as currency,
  SUM(CASE WHEN t.account_from = a.id THEN -t.amount ELSE t.amount END)
    FILTER (WHERE t.status = 'COMPLETED') as balance,
  SUM(CASE WHEN t.account_from = a.id THEN -t.amount ELSE t.amount END)
    FILTER (WHERE t.status = 'COMPLETED' OR (t.status = 'HELD' AND t.account_from = a.id)) as available
FROM accounts a LEFT JOIN transactions t ON a.id = t.account_from OR a.id = t.account_to
WHERE a.user_id = 1 GROUP BY a.id
```

3) Получение списка транзакций для аккаунтов (если запрошено поле accounts и в нём transactions):
```sql
SELECT * FROM transactions t WHERE ((t.account_from IN (101, 102, 103, 104) OR t.account_to IN (101, 102, 103, 104)) AND t.status = 'COMPLETED') ORDER BY t.created_at ASC
```

4) Получение помесячноый статистики (только если запрошено поле monthlyStats):
```sql
SELECT to_char(t.created_at AT TIME ZONE 'UTC', 'YYYY-MM') as month,
  TRUNC(SUM(
    CASE WHEN a_to.user_id = 1
      THEN CASE WHEN r.currency IS NULL THEN t.amount ELSE t.amount * r.rate END
      ELSE 0
    END
  ), 2) as income,
  TRUNC(SUM(
    CASE WHEN a_from.user_id = 1
      THEN CASE WHEN r.currency IS NULL THEN t.amount ELSE t.amount * r.rate END
      ELSE 0
    END
  ), 2) as expense,
  CAST(COUNT(t.id) AS integer) as count
FROM transactions t
LEFT JOIN accounts a_from ON (t.account_from = a_from.id)
LEFT JOIN accounts a_to ON (t.account_to = a_to.id)
LEFT JOIN rates r ON ((a_from.id IS NOT NULL AND a_from.currency = r.currency) OR (a_from.id IS NULL AND a_to.currency = r.currency))
WHERE t.status = 'COMPLETED' AND (a_from.user_id = 1 OR a_to.user_id = 1) AND a_from.user_id <> a_to.user_id
GROUP BY to_char(t.created_at AT TIME ZONE 'UTC', 'YYYY-MM')
```


## Database initialization

Chosen: _not decided yet_

Миграции запускаются при старте Node.JS-приложения при помощи встроенного в Prisma механизма применения миграций. Контроль однократного применения миграций осуществляется средствами Prisma: таблицы _prisma_migrations и установки advisory lock.


## Dockerfile

Chosen: _not decided yet_

Docker image включает в себя базовый образ node:alpine, исходный TS код, файл .env (копию .env.example), подтянутые пакеты NPM, сбилженный JS код и команду запуска приложения с предварительным применением миграций в БД. Размер образа - 734 Мб. Контейнер app стартует за 2 секунды примерно, вся система целиком с Postgres и Nginx - за 8.


## Template conventions

Chosen: _not decided yet_

Не трогал ничего по части Claude, по заданию нельзя было использовать ИИ.


## What I delegated

Chosen: _not decided yet_

Ничего не делегировал, по заданию нельзя было использовать ИИ.

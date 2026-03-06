## Приложение для оформления вывода средств

Мини-приложение на **Next.js 16 (App Router)** с формой вывода средств, API и Zustand.

## Как запустить

- Установка зависимостей:

```bash
npm install
```

- Дев-сервер:

```bash
npm run dev
```

  Логин: `admin@test.com`, пароль: `1234`

- Линтер:

```bash
npm run lint
```

- Тесты:

```bash
npx vitest run
```

- Продакшн-сборка:

```bash
npm run build
npm start
```

## Ключевые решения

- Next.js 16 (App Router)  
  - Страницы в `src/app`, главная в `src/app/page.tsx` (форма вывода + статусы).  
  - API-роуты:
    - `POST /api/v1/withdrawals` - создание заявки с простой идемпотентностью через `Map`.
    - `GET /api/v1/withdrawals/[id]` - демо-эндпоинт получения заявки по id.

- Zustand  
  - Хранилище `src/store/withdrawStore.ts` с полями `status`, `withdrawal`, `error`, `idempotencyKey`.  
  - Метод `submit` отправляет запрос на API, сохраняет результат или ошибку.

- Форма и статус  
  - `WithdrawForm` (`src/forms/WithdrawForm.tsx`) - валидация суммы и назначения, сброс при успешном ответе.  
  - `WithdrawStatus` (`src/components/WithdrawStatus.tsx`) - отображение загрузки, ошибки или успешной заявки.
  - `LastWithdrawalStatus` (`src/components/LastWithdrawalStatus.tsx`) - запрашивает последнюю заявку через GET, показывает ее после перезагрузки. Id хранится в `localStorage` с привязкой к `userId`; при logout данные очищаются (`src/lib/lastWithdrawalStorage.ts`).

- Оптимизации  
  - Узкие селекторы Zustand с `useShallow` вместо подписки на весь store.  
  - `resetForm` и `handleSubmit` мемоизированы через `useCallback`, валидация вынесена за компонент.


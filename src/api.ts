import { Book } from './task1-types';

const API_URL = 'https://6b088d7958419b87a439b0f1.mockapi.io/api/books';

// Шаг 4: DTO — «транспортный» формат: что реально отдаёт сервер
interface BookDTO {
  id: string;
  title: string;
  author: string;
  year: number;
  rating: number;
}

// Шаг 5: Маппинг: сервер -> приложение
function mapFromServer(dto: BookDTO): Book {
  return {
    id: dto.id,
    title: dto.title,
    authors: dto.author ? [dto.author] : [],
    year: dto.year,
    rating: dto.rating,
  };
}

// Маппинг: приложение -> сервер (готово, не менять)
function mapToServer(book: Book): BookDTO {
  return {
    id: book.id,
    title: book.title,
    author: book.authors[0] ?? '',
    year: book.year,
    rating: book.rating,
  };
}

// Шаг 6: Загрузка книг: настоящий GET-запрос к серверу
export async function fetchBooks(): Promise<Book[]> {
  // 1. Отправляем запрос и получаем «конверт» Response
  const response = await fetch(API_URL);

  // 2. Проверяем статус: 404 и 500 в catch не попадут,
  //    поэтому бросаем ошибку сами
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  // 3. Читаем тело ответа: json() асинхронный, нужен await
  const dtos: BookDTO[] = await response.json();

  // 4. Преобразуем каждый DTO во внутренний формат Book
  return dtos.map(mapFromServer);
}

// Шаг 7: Создание книги: POST-запрос одной записи
export async function saveBook(book: Book): Promise<Book> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(mapToServer(book)),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  // Сервер вернул созданный объект с присвоенным id
  const dto: BookDTO = await response.json();
  return mapFromServer(dto);
}

// Шаг 8: Удаление книги: DELETE-запрос по адресу записи
export async function deleteBook(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  // Тело ответа пустое — читать нечего
}


// Задание 2

// url: https://6b088d7958419b87a439b0f1.mockapi.io/api/books
// Действие в UI	                    Метод	     URL	             Статус	     Что было в теле ответа
// Загрузка страницы (список книг)		GET	       (url сверху)      200	       [ { "title": "title 1", "author": "author 1", "year": 74, "rating": 72, "id": "1" }, { "title": "title 2", "author": "author 2", "year": 34, "rating": 51, "id": "2" }, { "title": "title 3", "author": "author 3", "year": 49, "rating": 42, "id": "3" }, { "title": "title 5", "author": "author 5", "year": 60, "rating": 4, "id": "5" }, { "title": "title 7", "author": "author 7", "year": 16, "rating": 84, "id": "7" } ]
// Добавление книги через форму				POST	     (url сверху)      201	       {"title":"йцу","author":"уцй","year":231,"rating":2,"id":"8"}
// Удаление книги				              DELETE	   (url сверху)/3    200	       {"title":"title 3","author":"author 3","year":49,"rating":42,"id":"3"}

// Эксперимент 1: В консоли мы видим ошибку:
//                api.ts:39  GET https://6b088d7958419b87a439b0f1.mockapi.io/api/books123 404 (Not Found)
//                А на на странице каталога книг мы видим ошибку "dtos.map is not a function".
//                Без проверки response.ok приложение не замечает ошибку 404 от сервера. 
//                Оно пытается обработать ответ как массив книг и падает с ошибкой dtos.map is not a function. 
//                В итоге пользователь видит непонятный технический сбой вместо понятного сообщения «Страница не найдена».

// Эксперимент 2: В консоли ошибок нет, но на странице каталога книг мы видим ошибку "dtos.map is not a function".
//                Без await переменная dtos содержит не массив, а Promise (обещание). 
//                У Promise нет метода .map(), поэтому на сайте видим эту ошибку. 
//                Запрос к серверу прошёл успешно (статус 200, данные пришли), 
//                но мы не дождались результата и попытались работать с "обещанием" вместо реальных данных.

// Эксперимент 3: Мои данные не были сохранены. В консоли ошибок нет, код 201, но на странице каталога мы видим книгу с дефолтными значениями.
//                Без заголовка Content-Type: application/json браузер отправляет тело запроса как обычный текст. 
//                Сервер не может распарсить данные корректно и создаёт запись с пустыми/дефолтными значениями полей. 

// Эксперимент 4: В VS Code строка подчёркивается с ошибкой "Type 'string' is not assignable to type 'string[]'.ts(2322)"
//                 Если всё же запустить приложение, оно падает в рантайме с ошибкой "book.authors.join is not a function" - потому что у строки нет метода .join().

// Вопросы 13-17:
// 13) Вернулся путой массив [], когда нет книг. [{"title":"title 1","author":"author 1","year":76,"rating":61,"id":"1"}] - 1 книга 
// 14) Метод DELETE, URL https://6b088d7958419b87a439b0f1.mockapi.io/api/books/3 . Статус 200.
// 15) Статус 201. Это стандартный статус для POST-запроса, который создал новый ресурс.
// 16) Открыть URL ресурса в режиме инкогнито - книга должна быть видна. Либо обновить страницу в обычном режиме - данные подтянутся с сервера, а не из localStorage.
// 17) CORS — механизм, который разрешает браузеру делать запросы на домен, отличный от того, с которого загружена страница. Убедились тем, что наш localhost успешно получил данные с mockapi.io
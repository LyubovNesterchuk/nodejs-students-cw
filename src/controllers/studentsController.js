import createHttpError from 'http-errors';

import { Student } from '../models/student.js';


// Отримати список усіх студентів
export const getStudents = async (req, res) => {
  // const students = await Student.find();
  // res.status(200).json(students);

  // Отримуємо пара метри пагінації
  const { 
    page = 1, 
    perPage = 10,  
    gender, 
    minAvgMark, 
    search,
    sortBy = "_id", 
    sortOrder = "asc", 
  } = req.query;
  
  // скільки записів потрібно пропустити перед тим, як відібрати дані для поточної сторінки: якщо page = 1 → пропускаємо 0 записів, якщо page = 2 → пропускаємо perPage записів;
  const skip = (page - 1) * perPage; 

  // Створюємо базовий запит до колекції
  // const studentsQuery = Student.find();
  // Додаємо критерій пошуку тільки студентів поточного користувача
   const studentsQuery = Student.find({ userId: req.user._id });

  // Текстовий пошук по name (працює лише якщо створено текстовий індекс)
  if (search) {
    studentsQuery.where({ 
	  $text: { $search: search } 
	});
  }

   // Будуємо фільтр
  if (gender) {
    //  додає умову для фільтрації за статтю, якщо параметр переданий.
    studentsQuery.where("gender").equals(gender);
  }
  if (minAvgMark) {
    // додає умову для фільтрації за середнім балом
    studentsQuery.where("avgMark").gte(minAvgMark);
  }

  // Виконуємо одразу два запити паралельно
  const [totalItems, students] = await Promise.all([
    // У Mongoose один і той самий запит не можна виконати двічі. 
    // Тому перед повторним використанням його потрібно «клонувати».
    // підраховує загальну кількість студентів у колекції
    studentsQuery.clone().countDocuments(),
    // повертає тільки ту частину студентів, яка відповідає потрібній сторінці.
    studentsQuery.skip(skip).limit(perPage)
    // Додамєдо сортування в ланцюжок методів квері
      .sort({ [sortBy]: sortOrder }),
      // Якщо клієнт не передає параметри → 
      // студенти повертаються відсортованими по _id у зростаючому порядку
  ]);
	
	// Обчислюємо загальну кількість «сторінок»
  const totalPages = Math.ceil(totalItems / perPage);

  res.status(200).json({
    page,
    perPage,
    totalItems,
    totalPages,
    students,
  });
};

// Отримати одного студента за id
export const getStudentById = async (req, res, next) => {
  const { studentId } = req.params;

  // const student = await Student.findById(studentId);
  // Нам потрібно знайти конкретний документ за двома умовами: _id студента і userId власника.
    const student = await Student.findById({
    _id: studentId,
    userId: req.user._id,
  });

  // Якщо хоча б одна з умов не виконується (нема такого студента або він належить іншому
  // користувачу— отримаємо null і повернемо 404. Це захищає приватні дані.
  if (!student) {
    next(createHttpError(404, 'Student not found'));
    return;
  }

  res.status(200).json(student);
};


export const createStudent = async (req, res) => {
  const student = await Student.create({
    ...req.body,
    // Додаємо властивість userId
    userId: req.user._id,
  });

  res.status(201).json(student);
};



export const deleteStudent = async (req, res, next) => {
  const { studentId } = req.params;

  // findOneAndDelete з подвійною умовою (_id + userId).
  //  користувач не може видалити чужого студента навіть якщо знає його id
  const student = await Student.findOneAndDelete({
    _id: studentId,
    // Критерій пошуку по userId
    userId: req.user._id,
  });

  if (!student) {
    next(createHttpError(404, "Student not found"));
    return;
  }

  res.status(200).send(student);
};


export const updateStudent = async (req, res, next) => {
  const { studentId } = req.params;

  const student = await Student.findOneAndUpdate(
    // Оновлюємо лише той документ, який одночасно відповідає studentId 
    // і належить поточному користувачу (userId).
    { _id: studentId, userId: req.user._id },
    req.body,
    { new: true }, // повертаємо оновлений документ
  );

  if (!student) {
    next(createHttpError(404, 'Student not found'));
    return;
  }

  res.status(200).json(student);
};
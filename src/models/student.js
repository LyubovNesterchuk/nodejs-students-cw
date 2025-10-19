import { Schema } from 'mongoose';
import { model } from 'mongoose';


const studentSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      // щоб записати в бд без пробілів на початку і в кінці
      trim:true,
    },
    age: {
      type: Number,
      required: true,
    },
    gender: {
      type: String,
      required: true,
      enum: ['male', 'female', 'other'],
    },
    avgMark: {
      type: Number,
      required: true,
    },
    onDuty: {
      type: Boolean,
      required: true,
      default: false,
    },
    userId: {
      type: Schema.Types.ObjectId,
      // ref: "User" означає, що поле userId посилається на інший документ у колекції users.
      // Таким чином ми встановлюємо зв’язок між колекціями: кожен студент належить певному 
      // користувачу.Це дозволяє виконувати запити з використанням методу populate
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Додаємо текстовий індекс: кажемо MongoDB, що по полю name можна робити $text
studentSchema.index(
  { name: "text" },
  {
    // Це назва індексу в базі даних, а не поле колекції.
    name: "StudentTextIndex",
    // Використовується, коли текстовий індекс створюється на кілька полів одночасно. 
    // Кожному полю можна задати вагу (пріоритет) для розрахунку релевантності під час пошуку.
    weights: { name: 10 },
    default_language: "english",
  }
);

export const Student = model('Student', studentSchema);
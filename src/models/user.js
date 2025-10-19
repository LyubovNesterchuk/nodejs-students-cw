import { model, Schema } from 'mongoose';

const userSchema = new Schema(
  {
    username: { type: String, required: false },
    // використовуємо email як унікальний ідентифікатор користувача. 
    // Тому додаємо до цього поля unique: true
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    // можливість користувачеві змінювати аватар
    avatar: { type: String, required: false, 
      default: "<https://ac.goit.global/fullstack/react/default-avatar.jpg>",
    },
  },
  { timestamps: true, versionKey: false },
);

// використовуємо pre-hook Schema.pre("save"), 
// який виконується перед збереженням користувача
// username — необов’язкове поле. За замовчуванням воно дорівнює email користувача. 
// У майбутньому користувач зможе змінити ім’я у профілі.
userSchema.pre('save', function (next) {
  if (!this.username) {
    this.username = this.email;
  }
  next();
});

// Перевизначаємо метод toJSON
// Тепер, коли ми відправляємо користувача через res.json(), 
// поле password автоматично видаляється.
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export const User = model('User', userSchema);
import { Readable } from 'node:stream';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  secure: true,
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// export async function saveFileToCloudinary(buffer) {
//   return new Promise((resolve, reject) => {
//     const uploadStream = cloudinary.uploader.upload_stream(
//       {
//         folder: 'students-app/avatars',
//         resource_type: 'image',
//         overwrite: true,
//         unique_filename: true,
//         use_filename: false,
//       },
//       (err, result) => (err ? reject(err) : resolve(result)),
//     );

//     Readable.from(buffer).pipe(uploadStream);
//   });
// }

// cloudinary.image("me/rc/portrait-1.png", {transformation: [
//   {aspect_ratio: "1:1", gravity: "auto", width: 500, crop: "auto"},
//   {radius: "max"}
//   ]})
  export async function saveFileToCloudinary(buffer) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'students-app/avatars',
        resource_type: 'image',
        overwrite: true,
        unique_filename: true,
        use_filename: false,

        // ✨ Робимо зображення круглим
        transformation: [
          { aspect_ratio: '1:1', gravity: 'auto', width: 500, crop: 'auto' },
          { radius: 'max' }, // це і створює коло
        ],
      },
      (err, result) => (err ? reject(err) : resolve(result)),
    );

    Readable.from(buffer).pipe(uploadStream);
  });
}
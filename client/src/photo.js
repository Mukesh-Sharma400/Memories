const MAX_SIZE = 1600;

/* A chosen photo as a JPEG data URL, small enough to upload. Drawing it again
   also leaves out hidden details, such as where it was taken. */
export const readPhoto = async (file) => {
  let image;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw new Error("This file can't be opened as a photo. Try a JPEG or PNG.");
  }
  const scale = Math.min(1, MAX_SIZE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL("image/jpeg", 0.85);
};

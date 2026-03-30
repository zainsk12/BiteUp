// Automatically import all images from items folder
const modules = import.meta.glob("../assets/items/*.png", { eager: true });

const itemImages = {};

for (const path in modules) {
  // Extract file name from path
  const fileName = path.split("/").pop().replace(".png", "");

  // Map filename to image URL
  itemImages[fileName] = modules[path].default;
}

export { itemImages };

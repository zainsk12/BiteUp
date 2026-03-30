const modules = import.meta.glob("/src/assets/restaurant/*.{png,jpg,jpeg}", { eager: true });

const restaurantImages = {};

for (const path in modules) {
  const fileName = path.split("/").pop().split(".")[0];
  restaurantImages[fileName] = modules[path].default;
}

export { restaurantImages };
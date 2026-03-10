import { prisma } from "@/common/lib/prisma";

async function seed() {
	const response = await fetch("https://dummyjson.com/recipes?limit=50");
	const { recipes } = await response.json();

	for (const recipe of recipes) {
		const category = await prisma.category.upsert({
			where: { name: recipe.cuisine },
			update: {},
			create: { name: recipe.cuisine },
		});

		// 1. THE RED LIST (Strict Non-Veg)
		const redList = [
			"chicken",
			"beef",
			"mutton",
			"lamb",
			"pork",
			"fish",
			"shrimp",
			"meat",
			"steak",
			"bacon",
			"ham",
			"salmon",
			"tuna",
			"turkey",
			"salami",
			"pepperoni",
			"egg",
			"anchovy",
			"prawn",
			"gelatin",
			"lard",
			"duck",
		];

		// 2. THE GREEN LIST (Confirmed Veg)
		const greenList = [
			"vegetarian",
			"vegan",
			"salad",
			"vegetable",
			"paneer",
			"cheese",
			"tofu",
		];

		const searchStr =
			`${recipe.name} ${recipe.instructions.join(" ")} ${recipe.tags.join(" ")}`.toLowerCase();

		// STEP 1: If it contains ANY red list item, it is definitely NOT Veg.
		const containsMeat = redList.some((item) => searchStr.includes(item));

		// STEP 2: If it has NO meat AND contains a green list item, it IS Veg.
		const isStrictlyVeg =
			!containsMeat && greenList.some((item) => searchStr.includes(item));

		await prisma.menuItem.create({
			data: {
				name: recipe.name,
				description: recipe.instructions.join(" ").substring(0, 199),
				price: (Math.random() * (500 - 150) + 150).toFixed(2),
				image: recipe.image,
				isVeg: isStrictlyVeg, // Strict Boolean result
				categoryId: category.id,
			},
		});
	}
	console.log("✅ Seeded with Maximum Strictness (Meat Red-List applied)!");
}

seed();

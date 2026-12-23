import { prisma } from "@/common/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

type SeedVariant = {
	name: string;
	price: number;
	displayOrder: number;
};

type SeedMenuItem = {
	name: string;
	sku: string;
	price: number | null;
	isVeg: boolean;
	description?: string;
	variants?: SeedVariant[];
	suspiciousLowBelow?: number;
};

type SeedCategory = {
	name: string;
	displayOrder: number;
	fallbackRange: [number, number];
	items: SeedMenuItem[];
};

const randomFallbackPrice = (min = 120, max = 450) =>
	Math.round((Math.random() * (max - min) + min) / 10) * 10;

function resolvePrice(
	rawPrice: number | null,
	range: [number, number],
	label: string,
	suspiciousLowBelow?: number,
) {
	if (rawPrice === null || !Number.isFinite(rawPrice) || rawPrice <= 0) {
		const fallback = randomFallbackPrice(range[0], range[1]);
		console.warn(
			`⚠️ Missing price for "${label}" -> fallback RS ${fallback} (isAvailable: false)`,
		);
		return { price: new Prisma.Decimal(fallback.toFixed(2)), isEstimated: true };
	}

	if (suspiciousLowBelow !== undefined && rawPrice < suspiciousLowBelow) {
		console.warn(
			`⚠️ Low price check for "${label}" -> RS ${rawPrice} (verify manually)`,
		);
	}

	return { price: new Prisma.Decimal(rawPrice.toFixed(2)), isEstimated: false };
}

const MENU_DATA: SeedCategory[] = [
	{
		name: "MILKSHAKE",
		displayOrder: 1,
		fallbackRange: [150, 300],
		items: [
			{
				name: "Flavour Milkshake",
				sku: "MSH-FLAVOUR",
				price: 200,
				isVeg: true,
				variants: [
					{ name: "Chocolate", price: 200, displayOrder: 1 },
					{ name: "Vanilla", price: 200, displayOrder: 2 },
					{ name: "Strawberry", price: 200, displayOrder: 3 },
				],
			},
			{ name: "Oreo Shake", sku: "MSH-OREO", price: 270, isVeg: true },
			{ name: "Oats Milkshake", sku: "MSH-OATS", price: 170, isVeg: true },
			{
				name: "Gemours",
				sku: "MSH-GEMOURS",
				price: 250,
				isVeg: true,
				variants: [
					{ name: "Banana", price: 250, displayOrder: 1 },
					{ name: "Peanuts", price: 250, displayOrder: 2 },
					{ name: "Butterscotch", price: 250, displayOrder: 3 },
				],
			},
		],
	},
	{
		name: "LASSI",
		displayOrder: 2,
		fallbackRange: [100, 220],
		items: [
			{ name: "Plain Lassi", sku: "LAS-PLAIN", price: 100, isVeg: true },
			{ name: "Sweet Lassi", sku: "LAS-SWEET", price: 120, isVeg: true },
			{ name: "Banana Lassi", sku: "LAS-BANANA", price: 150, isVeg: true },
			{ name: "Mix Fruits Lassi", sku: "LAS-MIX-FRUIT", price: 200, isVeg: true },
			{
				name: "Flavour Lassi",
				sku: "LAS-FLAVOUR",
				price: 160,
				isVeg: true,
				variants: [
					{ name: "Chocolate", price: 160, displayOrder: 1 },
					{ name: "Vanilla", price: 160, displayOrder: 2 },
					{ name: "Strawberry", price: 160, displayOrder: 3 },
				],
			},
			{ name: "Oreo Lassi", sku: "LAS-OREO", price: 160, isVeg: true },
		],
	},
	{
		name: "BEVERAGES",
		displayOrder: 3,
		fallbackRange: [100, 320],
		items: [
			{
				name: "Coke/Fanta/Sprite (1.5 ltr)",
				sku: "BEV-15L-ASSORTED",
				price: 220,
				isVeg: true,
				variants: [
					{ name: "Coke", price: 220, displayOrder: 1 },
					{ name: "Fanta", price: 220, displayOrder: 2 },
					{ name: "Sprite", price: 220, displayOrder: 3 },
				],
			},
			{ name: "Coke (2.5 ltr)", sku: "BEV-COKE-25L", price: 300, isVeg: true },
			{ name: "Xtreme", sku: "BEV-XTREME", price: 140, isVeg: true },
			{ name: "Red Bull", sku: "BEV-REDBULL", price: 210, isVeg: true },
			{ name: "Blue Bull", sku: "BEV-BLUEBULL", price: 120, isVeg: true },
			{ name: "Badam Juice", sku: "BEV-BADAM", price: 120, isVeg: true },
			{ name: "Masala Coke", sku: "BEV-MASALA-COKE", price: 100, isVeg: true },
		],
	},
	{
		name: "TEA",
		displayOrder: 4,
		fallbackRange: [40, 160],
		items: [
			{ name: "Milk Tea", sku: "TEA-MILK", price: 40, isVeg: true },
			{ name: "Black Tea", sku: "TEA-BLACK", price: 30, isVeg: true },
			{ name: "Lemon Tea", sku: "TEA-LEMON", price: 50, isVeg: true },
			{ name: "Hot Lemon With Honey", sku: "TEA-HONEY-LEMON", price: 100, isVeg: true },
			{ name: "Hot Chocolate", sku: "TEA-HOT-CHOCO", price: 150, isVeg: true },
			{ name: "Ice Lemon", sku: "TEA-ICE-LEMON", price: 60, isVeg: true },
			{ name: "Peach Ice Tea", sku: "TEA-PEACH-ICE", price: 150, isVeg: true },
			{ name: "Green Tea", sku: "TEA-GREEN", price: 70, isVeg: true },
			{ name: "Lemonade", sku: "TEA-LEMONADE", price: 150, isVeg: true },
		],
	},
	{
		name: "ICE CREAM",
		displayOrder: 5,
		fallbackRange: [80, 150],
		items: [{ name: "Ice Cream (Per Scoop)", sku: "ICE-SCOOP", price: 80, isVeg: true }],
	},
	{
		name: "BREAKFAST",
		displayOrder: 6,
		fallbackRange: [60, 200],
		items: [
			{ name: "Toast (2 Pieces)", sku: "BRK-TOAST-2", price: 50, isVeg: true },
			{ name: "Toast With (Jam/Honey/Peanut Butter)", sku: "BRK-TOAST-SPREAD", price: 100, isVeg: true },
			{ name: "Egg Boil", sku: "BRK-EGG-BOIL", price: 100, isVeg: false },
			{ name: "Plain Omelette", sku: "BRK-OMELETTE-PLAIN", price: 80, isVeg: false },
			{ name: "Masala Omelette", sku: "BRK-OMELETTE-MASALA", price: 95, isVeg: false },
			{ name: "One Side Egg", sku: "BRK-EGG-ONE", price: 50, isVeg: false },
			{ name: "Both Side Egg", sku: "BRK-EGG-BOTH", price: 50, isVeg: false },
			{ name: "Egg Toast", sku: "BRK-EGG-TOAST", price: 120, isVeg: false },
			{ name: "Fruits Toast", sku: "BRK-FRUITS-TOAST", price: 100, isVeg: true },
			{ name: "Oats With Nuts", sku: "BRK-OATS-NUTS", price: 190, isVeg: true },
		],
	},
	{
		name: "SANDWICH",
		displayOrder: 7,
		fallbackRange: [140, 220],
		items: [
			{ name: "Veg Sandwich", sku: "SND-VEG", price: 150, isVeg: true },
			{ name: "Chicken Sandwich", sku: "SND-CHICKEN", price: 180, isVeg: false },
		],
	},
	{
		name: "GREEN SALAD",
		displayOrder: 8,
		fallbackRange: [150, 300],
		items: [
			{ name: "Green Salad", sku: "SAL-GREEN", price: 180, isVeg: true },
			{ name: "Fruits Salad", sku: "SAL-FRUITS", price: 245, isVeg: true },
			{ name: "Mix Salad", sku: "SAL-MIX", price: 300, isVeg: true },
		],
	},
	{
		name: "Noodles",
		displayOrder: 9,
		fallbackRange: [140, 260],
		items: [
			{ name: "Chicken Keema Noodles", sku: "NDL-KEEMA", price: 250, isVeg: false },
			{ name: "Current Noodles", sku: "NDL-CURRENT", price: 150, isVeg: true },
		],
	},
	{
		name: "PAKAUDA",
		displayOrder: 10,
		fallbackRange: [110, 290],
		items: [
			{ name: "Veg Pakauda", sku: "PAK-VEG", price: 110, isVeg: true },
			{ name: "Onion Pakauda", sku: "PAK-ONION", price: 145, isVeg: true },
			{ name: "Paneer Pakauda", sku: "PAK-PANEER", price: 290, isVeg: true },
		],
	},
	{
		name: "SADEKO(VEG)",
		displayOrder: 11,
		fallbackRange: [120, 260],
		items: [
			{ name: "Wai-Wai Sadeko", sku: "SAD-WAIWAI", price: 100, isVeg: true },
			{ name: "Bhatmas Sadeko", sku: "SAD-BHATMAS", price: 160, isVeg: true },
			{ name: "Peanuts Sadeko", sku: "SAD-PEANUTS", price: 160, isVeg: true },
			{ name: "Chicken Sadeko", sku: "SAD-CHICKEN", price: null, isVeg: false },
		],
	},
	{
		name: "CHATPATE",
		displayOrder: 12,
		fallbackRange: [50, 120],
		items: [
			{ name: "Chatpate", sku: "CHT-MAIN", price: 80, isVeg: true },
			{ name: "Bhatmas Chiura", sku: "CHT-BHATMAS-CHIURA", price: 50, isVeg: true },
		],
	},
	{
		name: "VEG AND ONS",
		displayOrder: 13,
		fallbackRange: [100, 280],
		items: [
			{ name: "French Fries", sku: "VEG-FRIES", price: 140, isVeg: true },
			{ name: "Plain Papad", sku: "VEG-PAPAD-PLAIN", price: 110, isVeg: true },
			{ name: "Masala Papad", sku: "VEG-PAPAD-MASALA", price: 170, isVeg: true },
			{ name: "Plain Peanuts", sku: "VEG-PEANUTS", price: 90, isVeg: true },
			{ name: "Paneer Roll", sku: "VEG-PANEER-ROLL", price: 180, isVeg: true },
			{ name: "Mustang Aalu", sku: "VEG-MUSTANG-AALU", price: 280, isVeg: true },
			{ name: "Mix Veg Boil", sku: "VEG-MIX-BOIL", price: 250, isVeg: true },
		],
	},
	{
		name: "FRIED RICE",
		displayOrder: 14,
		fallbackRange: [140, 260],
		items: [
			{ name: "Veg Fry Rice", sku: "FR-VEG", price: 145, isVeg: true },
			{ name: "Egg Fry Rice", sku: "FR-EGG", price: 170, isVeg: false },
			{ name: "Chicken Fry Rice", sku: "FR-CHICKEN", price: 190, isVeg: false },
			{ name: "Mix Fry Rice", sku: "FR-MIX", price: 250, isVeg: false },
		],
	},
	{
		name: "BIRYANI",
		displayOrder: 15,
		fallbackRange: [280, 450],
		items: [
			{ name: "Veg Biryani", sku: "BIR-VEG", price: 290, isVeg: true },
			{ name: "Chicken Biryani", sku: "BIR-CHICKEN", price: 400, isVeg: false },
			{ name: "Mutton Biryani", sku: "BIR-MUTTON", price: 450, isVeg: false },
		],
	},
	{
		name: "SOUP",
		displayOrder: 16,
		fallbackRange: [110, 200],
		items: [
			{ name: "Veg Soup", sku: "SOP-VEG", price: 110, isVeg: true },
			{ name: "Chicken Soup", sku: "SOP-CHICKEN", price: 190, isVeg: false },
			{ name: "Mushroom Soup", sku: "SOP-MUSHROOM", price: 150, isVeg: true },
		],
	},
	{
		name: "CHILLIES",
		displayOrder: 17,
		fallbackRange: [190, 290],
		items: [
			{ name: "Mushroom Chilly", sku: "CHL-MUSHROOM", price: 250, isVeg: true },
			{ name: "Paneer Chilly", sku: "CHL-PANEER", price: 250, isVeg: true },
			{ name: "Chips Chilly", sku: "CHL-CHIPS", price: 195, isVeg: true },
			{ name: "Chicken Chilly", sku: "CHL-CHICKEN", price: 240, isVeg: false },
			{ name: "Sausages Chilly", sku: "CHL-SAUSAGES", price: 275, isVeg: false },
		],
	},
	{
		name: "PASTA",
		displayOrder: 18,
		fallbackRange: [120, 300],
		items: [
			{ name: "Veg Pasta", sku: "PST-VEG", price: 140, isVeg: true },
			{ name: "Egg Pasta", sku: "PST-EGG", price: 160, isVeg: false },
			{ name: "Chicken Pasta", sku: "PST-CHICKEN", price: 200, isVeg: false },
			{ name: "Mix Pasta", sku: "PST-MIX", price: 295, isVeg: false },
			{ name: "Extra Cheese (Pasta)", sku: "PST-EXTRA-CHEESE", price: 50, isVeg: true },
		],
	},
	{
		name: "CHAUMIN",
		displayOrder: 19,
		fallbackRange: [100, 210],
		items: [
			{ name: "Veg Chowmein", sku: "CHM-VEG", price: 100, isVeg: true },
			{ name: "Egg Chowmein", sku: "CHM-EGG", price: 120, isVeg: false },
			{ name: "Paneer Chowmin", sku: "CHM-PANEER", price: 145, isVeg: true },
			{ name: "Chicken Chowmein", sku: "CHM-CHICKEN", price: 120, isVeg: false },
			{ name: "Buff Sukuti Chowmein", sku: "CHM-BUFF-SUKUTI", price: 150, isVeg: false },
			{ name: "Chicken Chowmein Mix", sku: "CHM-CHICKEN-MIX", price: 195, isVeg: false },
		],
	},
	{
		name: "MOMO",
		displayOrder: 20,
		fallbackRange: [120, 210],
		items: [
			{ name: "Veg Momo", sku: "MMO-VEG", price: 120, isVeg: true },
			{ name: "Veg Fried Momo", sku: "MMO-VEG-FRIED", price: 155, isVeg: true },
			{ name: "Veg Kothey Momo", sku: "MMO-VEG-KOTHEY", price: 155, isVeg: true },
			{ name: "Veg Jhol Momo", sku: "MMO-VEG-JHOL", price: 150, isVeg: true },
			{ name: "Veg C Momo", sku: "MMO-VEG-C", price: 180, isVeg: true },
			{ name: "Chicken Momo", sku: "MMO-CHK", price: 140, isVeg: false },
			{ name: "Chicken Fried Momo", sku: "MMO-CHK-FRIED", price: 170, isVeg: false },
			{ name: "Chicken Kothey Momo", sku: "MMO-CHK-KOTHEY", price: 185, isVeg: false },
			{ name: "Chicken Jhol Momo", sku: "MMO-CHK-JHOL", price: 180, isVeg: false },
			{ name: "Chicken C Momo", sku: "MMO-CHK-C", price: 195, isVeg: false },
		],
	},
	{
		name: "THUPPA",
		displayOrder: 21,
		fallbackRange: [110, 220],
		items: [
			{ name: "Veg Thuppa", sku: "THP-VEG", price: 110, isVeg: true },
			{ name: "Egg Thuppa", sku: "THP-EGG", price: 125, isVeg: false },
			{ name: "Chicken Thuppa", sku: "THP-CHICKEN", price: 150, isVeg: false },
			{ name: "Buff Thuppa", sku: "THP-BUFF", price: 160, isVeg: false },
			{ name: "Mix Thuppa", sku: "THP-MIX", price: 200, isVeg: false },
		],
	},
	{
		name: "BURGER",
		displayOrder: 22,
		fallbackRange: [180, 320],
		items: [
			{ name: "Veg Burger", sku: "BRG-VEG", price: 190, isVeg: true },
			{ name: "Chicken Burger", sku: "BRG-CHICKEN", price: 245, isVeg: false },
			{ name: "Special Chicken Burger", sku: "BRG-CHK-SPECIAL", price: 280, isVeg: false },
			{ name: "Dreams Cafe Special Burger", sku: "BRG-CAFE-SPECIAL", price: 300, isVeg: false },
		],
	},
	{
		name: "PIZZA",
		displayOrder: 23,
		fallbackRange: [350, 650],
		items: [
			{ name: "Margherita Pizza", sku: "PZZ-MARGHERITA", price: null, isVeg: true },
			{ name: "Cheese Pizza", sku: "PZZ-CHEESE", price: 450, isVeg: true },
			{ name: "Hawaiian Pizza", sku: "PZZ-HAWAIIAN", price: null, isVeg: false },
			{ name: "Meat Lovers Pizza", sku: "PZZ-MEAT-LOVERS", price: null, isVeg: false },
			{ name: "Extra Cheese (Pizza)", sku: "PZZ-EXTRA-CHEESE", price: 100, isVeg: true },
		],
	},
	{
		name: "CHICKEN ROLL",
		displayOrder: 24,
		fallbackRange: [120, 200],
		items: [
			{ name: "Veg Katti Roll", sku: "ROL-VEG", price: 115, isVeg: true },
			{ name: "Chicken Katti Roll", sku: "ROL-CHICKEN", price: 170, isVeg: false },
			{ name: "Egg Katti Roll", sku: "ROL-EGG", price: 145, isVeg: false },
			{ name: "Paneer Katti Roll", sku: "ROL-PANEER", price: 180, isVeg: true },
		],
	},
	{
		name: "SUKUTI",
		displayOrder: 25,
		fallbackRange: [280, 380],
		items: [
			{ name: "Buff Sukuti Sadeko", sku: "SUK-SADEKO", price: 300, isVeg: false },
			{ name: "Buff Sukuti Chiura", sku: "SUK-CHIURA", price: 290, isVeg: false },
			{ name: "Buff Sukuti + Bhatmas Chiura", sku: "SUK-CHIURA-COMBO", price: 360, isVeg: false },
		],
	},
	{
		name: "NON-VEG",
		displayOrder: 26,
		fallbackRange: [180, 380],
		items: [
			{ name: "Chicken Drumstick", sku: "NV-DRUMSTICK", price: 250, isVeg: false },
			{ name: "Chicken Lolipop", sku: "NV-LOLIPOP", price: 290, isVeg: false },
			{ name: "Chicken Wings (1 pc)", sku: "NV-WINGS-1", price: 170, isVeg: false },
			{ name: "Chicken Wings (3 pcs)", sku: "NV-WINGS-3", price: 300, isVeg: false },
			{ name: "Chicken Nuggets", sku: "NV-NUGGETS", price: 300, isVeg: false },
			{ name: "Chicken Dameko", sku: "NV-DAMEKO", price: 250, isVeg: false },
			{ name: "Chicken Breast Boil", sku: "NV-BREAST-BOIL", price: 190, isVeg: false },
			{ name: "Chicken Boil Sadeko", sku: "NV-BOIL-SADEKO", price: 245, isVeg: false },
			{ name: "Chicken Leg Roast", sku: "NV-LEG-ROAST", price: 290, isVeg: false },
			{ name: "Chicken Leg Boil", sku: "NV-LEG-BOIL", price: 245, isVeg: false },
			{ name: "Chicken Grill", sku: "NV-GRILL", price: 290, isVeg: false },
			{ name: "Chicken Chilly (Non-Veg)", sku: "NV-CHILLY", price: 275, isVeg: false },
			{ name: "Chicken Curry", sku: "NV-CURRY", price: 300, isVeg: false },
			{ name: "Peri-Peri Chicken", sku: "NV-PERI-PERI", price: 345, isVeg: false },
			{ name: "Dragon Chicken", sku: "NV-DRAGON", price: 350, isVeg: false },
			{ name: "Jimur Chicken", sku: "NV-JIMUR", price: 350, isVeg: false },
			{ name: "Sausages Fry", sku: "NV-SAUSAGE-FRY", price: 200, isVeg: false },
			{ name: "Sausages Chilly (Non-Veg)", sku: "NV-SAUSAGE-CHILLY", price: 190, isVeg: false },
			{ name: "Sausages Boil", sku: "NV-SAUSAGE-BOIL", price: 275, isVeg: false },
		],
	},
	{
		name: "SOFT DRINKS",
		displayOrder: 27,
		fallbackRange: [220, 550],
		items: [
			{ name: "Tuborg (Big)", sku: "SD-TUBORG-BIG", price: 550, isVeg: true },
			{ name: "Gorkha (Big)", sku: "SD-GORKHA-BIG", price: 450, isVeg: true },
			{ name: "Apple Cider (Small)", sku: "SD-CIDER-SMALL", price: 220, isVeg: true },
			{ name: "Carlsberg", sku: "SD-CARLSBERG", price: 250, isVeg: true },
		],
	},
	{
		name: "HARD DRINKS",
		displayOrder: 28,
		fallbackRange: [300, 1200],
		items: [
			{ name: "Black OD", sku: "HD-BLACK-OD", price: null, isVeg: true },
			{ name: "OD Red", sku: "HD-OD-RED", price: null, isVeg: true },
			{ name: "Red Signature", sku: "HD-RED-SIGNATURE", price: null, isVeg: true },
			{ name: "Khukuri Rum", sku: "HD-KHUKURI-RUM", price: null, isVeg: true },
			{ name: "8848 Vodka", sku: "HD-8848-VODKA", price: null, isVeg: true },
			{ name: "Governer", sku: "HD-GOVERNER", price: null, isVeg: true },
			{ name: "Gurkha Guns", sku: "HD-GURKHA-GUNS", price: null, isVeg: true },
			{ name: "Highlender", sku: "HD-HIGHLENDER", price: null, isVeg: true },
		],
	},
	{
		name: "WINE",
		displayOrder: 29,
		fallbackRange: [900, 1600],
		items: [
			{ name: "Devine", sku: "WNE-DEVINE", price: 1200, isVeg: true },
			{ name: "Big Master", sku: "WNE-BIG-MASTER", price: 1200, isVeg: true },
		],
	},
	{
		name: "COFFEE ITEMS",
		displayOrder: 30,
		fallbackRange: [100, 240],
		items: [
			{ name: "Espresso", sku: "COF-ESPRESSO", price: 100, isVeg: true },
			{ name: "Doppio", sku: "COF-DOPPIO", price: 130, isVeg: true },
			{ name: "Single Shot Lungo", sku: "COF-LUNGO-1", price: 110, isVeg: true },
			{ name: "Double Shot Lungo", sku: "COF-LUNGO-2", price: 140, isVeg: true },
			{ name: "Americano", sku: "COF-AMERICANO", price: 110, isVeg: true },
			{ name: "Strong Americano", sku: "COF-AMERICANO-STRONG", price: 140, isVeg: true },
			{ name: "Flat White", sku: "COF-FLAT-WHITE", price: 10, isVeg: true, suspiciousLowBelow: 50 },
			{ name: "Cappuccino", sku: "COF-CAPPUCCINO", price: 120, isVeg: true },
			{ name: "Latte", sku: "COF-LATTE", price: 140, isVeg: true },
			{ name: "Honey Latte", sku: "COF-HONEY-LATTE", price: 170, isVeg: true },
			{ name: "Caramel Latte", sku: "COF-CARAMEL-LATTE", price: 170, isVeg: true },
			{ name: "Mocha", sku: "COF-MOCHA", price: 180, isVeg: true },
			{ name: "Mocha Madness", sku: "COF-MOCHA-MADNESS", price: 240, isVeg: true },
			{ name: "Caramel Macchiato", sku: "COF-CARAMEL-MACCHIATO", price: 190, isVeg: true },
			{ name: "Matcha Latte", sku: "COF-MATCHA-LATTE", price: 190, isVeg: true },
		],
	},
	{
		name: "COLD COFFEE",
		displayOrder: 31,
		fallbackRange: [120, 290],
		items: [
			{ name: "Ice Americano", sku: "CCF-ICE-AMERICANO", price: 120, isVeg: true },
			{ name: "Strong Ice Americano", sku: "CCF-STRONG-ICE-AMERICANO", price: 150, isVeg: true },
			{ name: "Ice Cappuccino", sku: "CCF-ICE-CAPPUCCINO", price: 140, isVeg: true },
			{ name: "Ice Latte", sku: "CCF-ICE-LATTE", price: 140, isVeg: true },
			{ name: "Ice Mocha", sku: "CCF-ICE-MOCHA", price: 190, isVeg: true },
			{ name: "Ice Mocha Madness", sku: "CCF-ICE-MOCHA-MADNESS", price: 240, isVeg: true },
			{ name: "Ice Matcha Latte", sku: "CCF-ICE-MATCHA", price: 270, isVeg: true },
			{ name: "Vanilla Frappe", sku: "CCF-VANILLA-FRAPPE", price: 270, isVeg: true },
			{ name: "Mocha Frappe", sku: "CCF-MOCHA-FRAPPE", price: 270, isVeg: true },
			{ name: "Oreo Frappe", sku: "CCF-OREO-FRAPPE", price: 270, isVeg: true, description: "Corrected from Greo Frappe" },
		],
	},
];

async function seedMenu() {
	console.log("--- Seeding Menu ---");

	let itemCount = 0;
	let fallbackCount = 0;

	for (const cat of MENU_DATA) {
		const category = await prisma.category.upsert({
			where: { name: cat.name },
			update: { displayOrder: cat.displayOrder, isActive: true },
			create: {
				name: cat.name,
				displayOrder: cat.displayOrder,
				isActive: true,
			},
		});

		for (const [idx, item] of cat.items.entries()) {
			const label = `${cat.name} / ${item.name}`;
			const { price, isEstimated } = resolvePrice(
				item.price,
				cat.fallbackRange,
				label,
				item.suspiciousLowBelow,
			);
			if (isEstimated) fallbackCount++;

			const menuItem = await prisma.menuItem.upsert({
				where: { sku: item.sku },
				update: {
					name: item.name,
					description: item.description,
					price,
					isVeg: item.isVeg,
					isAvailable: !isEstimated,
					isActive: true,
					displayOrder: idx + 1,
					categoryId: category.id,
				},
				create: {
					name: item.name,
					sku: item.sku,
					description: item.description,
					price,
					isVeg: item.isVeg,
					isAvailable: !isEstimated,
					isActive: true,
					displayOrder: idx + 1,
					categoryId: category.id,
				},
			});

			if (item.variants?.length) {
				for (const variant of item.variants) {
					await prisma.menuItemVariant.upsert({
						where: {
							menuItemId_name: {
								menuItemId: menuItem.id,
								name: variant.name,
							},
						},
						update: {
							price: new Prisma.Decimal(variant.price.toFixed(2)),
							displayOrder: variant.displayOrder,
							isAvailable: !isEstimated,
						},
						create: {
							menuItemId: menuItem.id,
							name: variant.name,
							price: new Prisma.Decimal(variant.price.toFixed(2)),
							displayOrder: variant.displayOrder,
							isAvailable: !isEstimated,
						},
					});
				}
			}

			itemCount++;
		}
	}

	console.log("✅ Menu Seeded:");
	console.log(`- Categories: ${MENU_DATA.length}`);
	console.log(`- Items: ${itemCount}`);
	console.log(`- Fallback/Unavailable items: ${fallbackCount}`);
}

// Call this inside your main seed function
seedMenu();
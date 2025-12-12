package com.simran.fitlife.data

// Pre-built meal library
data class MealTemplate(
    val id: String,
    val name: String,
    val category: String,  // breakfast, lunch, dinner, snack
    val calories: Int,
    val protein: Int,
    val carbs: Int,
    val fat: Int,
    val imageUrl: String
)

val mealLibrary = listOf(
    // Breakfast
    MealTemplate("ml_1", "Oatmeal with Berries", "breakfast", 310, 12, 48, 8, "https://images.unsplash.com/photo-1517673400267-0251440c45dc?w=400"),
    MealTemplate("ml_2", "Scrambled Eggs with Toast", "breakfast", 380, 22, 28, 18, "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400"),
    MealTemplate("ml_3", "Greek Yogurt Parfait", "breakfast", 280, 18, 32, 10, "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400"),
    MealTemplate("ml_4", "Avocado Toast", "breakfast", 320, 10, 30, 18, "https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=400"),
    MealTemplate("ml_5", "Protein Pancakes", "breakfast", 420, 28, 42, 14, "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400"),
    MealTemplate("ml_6", "Smoothie Bowl", "breakfast", 340, 15, 52, 8, "https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?w=400"),
    MealTemplate("ml_7", "Egg White Omelette", "breakfast", 220, 26, 8, 10, "https://images.unsplash.com/photo-1510693206972-df098062cb71?w=400"),
    MealTemplate("ml_8", "Banana Protein Shake", "breakfast", 280, 25, 30, 8, "https://images.unsplash.com/photo-1638176066666-ffb2f013c7dd?w=400"),
    
    // Lunch
    MealTemplate("ml_9", "Grilled Chicken Salad", "lunch", 350, 35, 15, 18, "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400"),
    MealTemplate("ml_10", "Turkey Wrap", "lunch", 420, 28, 38, 16, "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400"),
    MealTemplate("ml_11", "Quinoa Buddha Bowl", "lunch", 480, 18, 58, 18, "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400"),
    MealTemplate("ml_12", "Tuna Sandwich", "lunch", 380, 32, 32, 14, "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400"),
    MealTemplate("ml_13", "Chicken Caesar Salad", "lunch", 420, 38, 18, 22, "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400"),
    MealTemplate("ml_14", "Vegetable Soup", "lunch", 180, 8, 28, 4, "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400"),
    MealTemplate("ml_15", "Grilled Fish Tacos", "lunch", 380, 28, 32, 16, "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400"),
    MealTemplate("ml_16", "Mediterranean Bowl", "lunch", 450, 22, 48, 20, "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400"),
    
    // Dinner
    MealTemplate("ml_17", "Salmon with Vegetables", "dinner", 420, 38, 12, 24, "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400"),
    MealTemplate("ml_18", "Grilled Steak", "dinner", 480, 45, 8, 28, "https://images.unsplash.com/photo-1558030006-450675393462?w=400"),
    MealTemplate("ml_19", "Chicken Stir Fry", "dinner", 380, 32, 28, 16, "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400"),
    MealTemplate("ml_20", "Pasta Primavera", "dinner", 520, 18, 72, 16, "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=400"),
    MealTemplate("ml_21", "Baked Salmon", "dinner", 380, 40, 6, 22, "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400"),
    MealTemplate("ml_22", "Turkey Meatballs", "dinner", 340, 32, 18, 16, "https://images.unsplash.com/photo-1529042410759-befb1204b468?w=400"),
    MealTemplate("ml_23", "Shrimp and Rice", "dinner", 420, 28, 48, 12, "https://images.unsplash.com/photo-1559847844-5315695dadae?w=400"),
    MealTemplate("ml_24", "Vegetable Curry", "dinner", 380, 12, 52, 14, "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=400"),
    
    // Snacks
    MealTemplate("ml_25", "Protein Bar", "snack", 220, 20, 24, 8, "https://images.unsplash.com/photo-1622484212850-eb596d769edc?w=400"),
    MealTemplate("ml_26", "Mixed Nuts", "snack", 180, 6, 8, 16, "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=400"),
    MealTemplate("ml_27", "Apple with Peanut Butter", "snack", 240, 8, 28, 14, "https://images.unsplash.com/photo-1568702846914-96b305d2uj38?w=400"),
    MealTemplate("ml_28", "Cottage Cheese", "snack", 160, 18, 6, 6, "https://images.unsplash.com/photo-1578469550956-0e16b69c6a3d?w=400"),
    MealTemplate("ml_29", "Hummus with Veggies", "snack", 150, 6, 18, 8, "https://images.unsplash.com/photo-1577805947697-89e18249d767?w=400"),
    MealTemplate("ml_30", "Trail Mix", "snack", 280, 8, 28, 18, "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=400"),
    MealTemplate("ml_31", "Rice Cakes with Avocado", "snack", 180, 4, 22, 10, "https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=400"),
    MealTemplate("ml_32", "Protein Shake", "snack", 200, 30, 8, 4, "https://images.unsplash.com/photo-1638176066666-ffb2f013c7dd?w=400")
)

package com.simran.fitlife.model

data class MealLog(
    val id: String = "",
    val userId: String = "",
    val name: String = "",
    val calories: Int = 0,
    val protein: Int = 0,
    val carbs: Int = 0,
    val fat: Int = 0,
    val mealType: String = "",  // breakfast, lunch, dinner, snack
    val imageUrl: String = "",
    val timestamp: Long = System.currentTimeMillis()
)

data class WorkoutLog(
    val id: String = "",
    val userId: String = "",
    val workoutId: String = "",
    val workoutTitle: String = "",
    val durationMinutes: Int = 0,
    val caloriesBurned: Int = 0,
    val completedAt: Long = System.currentTimeMillis()
)

data class DailyProgress(
    val id: String = "",
    val userId: String = "",
    val date: String = "",  // YYYY-MM-DD format
    val totalCaloriesBurned: Int = 0,
    val totalCaloriesConsumed: Int = 0,
    val workoutsCompleted: Int = 0,
    val minutesExercised: Int = 0,
    val proteinConsumed: Int = 0,
    val carbsConsumed: Int = 0,
    val fatConsumed: Int = 0
)

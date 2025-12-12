package com.simran.fitlife.model

data class UserProfile(
    val id: String = "",
    val email: String = "",
    val name: String = "",
    val gender: String = "",           // male, female, other
    val age: Int = 0,
    val weightKg: Double = 0.0,
    val heightCm: Int = 0,
    val goal: String = "",             // lose_weight, build_muscle, stay_fit, gain_weight
    val activityLevel: String = "",    // sedentary, light, moderate, active, very_active
    val dailyCalorieGoal: Int = 2000,
    val createdAt: Long = System.currentTimeMillis(),
    val isProfileComplete: Boolean = false
)

package com.simran.fitlife.model

data class Workout(
    val id: String = "",
    val title: String = "",
    val description: String = "",
    val durationMinutes: Int = 0,
    val caloriesBurned: Int = 0,
    val exercises: List<Exercise> = emptyList(),
    val imageUrl: String = ""
)

data class Exercise(
    val name: String = "",
    val sets: Int = 0,
    val reps: Int = 0,
    val weight: Double = 0.0
)

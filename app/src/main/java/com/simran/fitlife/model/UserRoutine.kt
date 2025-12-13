package com.simran.fitlife.model

data class UserRoutine(
    val id: String = "",
    val userId: String = "",
    val name: String = "",
    val description: String = "",
    val exercises: List<RoutineExercise> = emptyList(),
    val equipment: List<String> = emptyList(),
    val imageUrl: String = "",
    val isCompleted: Boolean = false,
    val completedAt: Long = 0,
    val createdAt: Long = System.currentTimeMillis()
)

data class RoutineExercise(
    val id: String = "",
    val name: String = "",
    val sets: Int = 3,
    val reps: Int = 10,
    val duration: Int = 0, // in seconds, 0 if using sets/reps
    val restSeconds: Int = 60,
    val notes: String = "",
    val imageUrl: String = "",
    val isCompleted: Boolean = false
)

data class EquipmentItem(
    val name: String = "",
    val isChecked: Boolean = false
)

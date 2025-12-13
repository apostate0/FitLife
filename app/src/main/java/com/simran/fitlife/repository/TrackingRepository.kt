package com.simran.fitlife.repository

import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query
import com.simran.fitlife.model.MealLog
import com.simran.fitlife.model.WorkoutLog
import com.simran.fitlife.model.DailyProgress
import kotlinx.coroutines.tasks.await
import java.text.SimpleDateFormat
import java.util.*

class TrackingRepository {
    private val firestore = FirebaseFirestore.getInstance()
    private val auth = FirebaseAuth.getInstance()

    private fun getCurrentUserId() = auth.currentUser?.uid

    // Meal Logs
    suspend fun getMealsForToday(): List<MealLog> {
        val userId = getCurrentUserId() ?: return emptyList()
        val today = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())
        val startOfDay = SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.getDefault()).parse("$today 00:00:00")?.time ?: 0
        val endOfDay = SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.getDefault()).parse("$today 23:59:59")?.time ?: 0

        return try {
            // Simple query by userId, then filter locally to avoid compound index
            val allMeals = firestore.collection("meal_logs")
                .whereEqualTo("userId", userId)
                .get().await()
                .toObjects(MealLog::class.java)
            
            // Filter to today's meals locally
            allMeals.filter { it.timestamp in startOfDay..endOfDay }
                .sortedByDescending { it.timestamp }
        } catch (e: Exception) {
            android.util.Log.e("TrackingRepo", "getMealsForToday error: ${e.message}")
            emptyList()
        }
    }

    suspend fun addMealLog(meal: MealLog): Result<Unit> {
        val userId = getCurrentUserId() ?: return Result.failure(Exception("Not logged in"))
        return try {
            val mealWithUser = meal.copy(
                id = firestore.collection("meal_logs").document().id,
                userId = userId
            )
            firestore.collection("meal_logs").document(mealWithUser.id).set(mealWithUser).await()
            updateDailyProgress(meal.calories, meal.protein, meal.carbs, meal.fat, 0, 0, 0)
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Workout Logs
    suspend fun getWorkoutLogsForWeek(): List<WorkoutLog> {
        val userId = getCurrentUserId() ?: return emptyList()
        val weekAgo = System.currentTimeMillis() - (7 * 24 * 60 * 60 * 1000L)

        return try {
            firestore.collection("workout_logs")
                .whereEqualTo("userId", userId)
                .whereGreaterThanOrEqualTo("completedAt", weekAgo)
                .orderBy("completedAt", Query.Direction.DESCENDING)
                .get().await()
                .toObjects(WorkoutLog::class.java)
        } catch (e: Exception) {
            emptyList()
        }
    }

    suspend fun logWorkout(log: WorkoutLog): Result<Unit> {
        val userId = getCurrentUserId() ?: return Result.failure(Exception("Not logged in"))
        return try {
            val logWithUser = log.copy(
                id = firestore.collection("workout_logs").document().id,
                userId = userId
            )
            firestore.collection("workout_logs").document(logWithUser.id).set(logWithUser).await()
            updateDailyProgress(0, 0, 0, 0, log.caloriesBurned, 1, log.durationMinutes)
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun deleteWorkoutLog(workoutLogId: String): Result<Unit> {
        return try {
            firestore.collection("workout_logs").document(workoutLogId).delete().await()
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun deleteMealLog(mealLogId: String): Result<Unit> {
        return try {
            firestore.collection("meal_logs").document(mealLogId).delete().await()
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Daily Progress
    suspend fun getTodayProgress(): DailyProgress? {
        val userId = getCurrentUserId() ?: return null
        val today = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())

        return try {
            val docs = firestore.collection("daily_progress")
                .whereEqualTo("userId", userId)
                .whereEqualTo("date", today)
                .get().await()
            docs.documents.firstOrNull()?.toObject(DailyProgress::class.java)
        } catch (e: Exception) {
            null
        }
    }

    suspend fun getWeekProgress(): List<DailyProgress> {
        val userId = getCurrentUserId() ?: return emptyList()
        val dateFormat = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
        val calendar = Calendar.getInstance()
        val dates = (0..6).map {
            calendar.add(Calendar.DAY_OF_YEAR, if (it == 0) 0 else -1)
            dateFormat.format(calendar.time)
        }

        return try {
            firestore.collection("daily_progress")
                .whereEqualTo("userId", userId)
                .whereIn("date", dates)
                .get().await()
                .toObjects(DailyProgress::class.java)
        } catch (e: Exception) {
            emptyList()
        }
    }

    private suspend fun updateDailyProgress(
        caloriesConsumed: Int,
        protein: Int,
        carbs: Int,
        fat: Int,
        caloriesBurned: Int,
        workouts: Int,
        minutes: Int
    ) {
        val userId = getCurrentUserId() ?: return
        val today = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())

        try {
            val existing = getTodayProgress()
            if (existing != null) {
                val updated = existing.copy(
                    totalCaloriesConsumed = existing.totalCaloriesConsumed + caloriesConsumed,
                    totalCaloriesBurned = existing.totalCaloriesBurned + caloriesBurned,
                    proteinConsumed = existing.proteinConsumed + protein,
                    carbsConsumed = existing.carbsConsumed + carbs,
                    fatConsumed = existing.fatConsumed + fat,
                    workoutsCompleted = existing.workoutsCompleted + workouts,
                    minutesExercised = existing.minutesExercised + minutes
                )
                firestore.collection("daily_progress").document(existing.id).set(updated).await()
            } else {
                val newProgress = DailyProgress(
                    id = firestore.collection("daily_progress").document().id,
                    userId = userId,
                    date = today,
                    totalCaloriesConsumed = caloriesConsumed,
                    totalCaloriesBurned = caloriesBurned,
                    proteinConsumed = protein,
                    carbsConsumed = carbs,
                    fatConsumed = fat,
                    workoutsCompleted = workouts,
                    minutesExercised = minutes
                )
                firestore.collection("daily_progress").document(newProgress.id).set(newProgress).await()
            }
        } catch (e: Exception) {
            // Ignore errors for now
        }
    }
}

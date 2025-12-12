package com.simran.fitlife.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.simran.fitlife.model.UserProfile
import com.simran.fitlife.model.MealLog
import com.simran.fitlife.model.WorkoutLog
import com.simran.fitlife.model.DailyProgress
import com.simran.fitlife.repository.UserRepository
import com.simran.fitlife.repository.TrackingRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*

class UserViewModel : ViewModel() {
    private val userRepository = UserRepository()
    private val trackingRepository = TrackingRepository()

    private val _userProfile = MutableStateFlow<UserProfile?>(null)
    val userProfile: StateFlow<UserProfile?> = _userProfile.asStateFlow()

    private val _todayMeals = MutableStateFlow<List<MealLog>>(emptyList())
    val todayMeals: StateFlow<List<MealLog>> = _todayMeals.asStateFlow()

    private val _weekWorkouts = MutableStateFlow<List<WorkoutLog>>(emptyList())
    val weekWorkouts: StateFlow<List<WorkoutLog>> = _weekWorkouts.asStateFlow()

    private val _todayProgress = MutableStateFlow<DailyProgress?>(null)
    val todayProgress: StateFlow<DailyProgress?> = _todayProgress.asStateFlow()

    private val _weekProgress = MutableStateFlow<List<DailyProgress>>(emptyList())
    val weekProgress: StateFlow<List<DailyProgress>> = _weekProgress.asStateFlow()

    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading.asStateFlow()

    init {
        loadUserData()
    }

    fun loadUserData() {
        viewModelScope.launch {
            _isLoading.value = true
            _userProfile.value = userRepository.getUserProfile()
            _todayMeals.value = trackingRepository.getMealsForToday()
            _weekWorkouts.value = trackingRepository.getWorkoutLogsForWeek()
            _todayProgress.value = trackingRepository.getTodayProgress()
            _weekProgress.value = trackingRepository.getWeekProgress()
            _isLoading.value = false
        }
    }

    fun saveProfile(profile: UserProfile, onComplete: (Boolean) -> Unit) {
        viewModelScope.launch {
            _isLoading.value = true
            val result = userRepository.saveUserProfile(profile.copy(isProfileComplete = true))
            _isLoading.value = false
            result.fold(
                onSuccess = {
                    _userProfile.value = profile.copy(isProfileComplete = true)
                    onComplete(true)
                },
                onFailure = { onComplete(false) }
            )
        }
    }

    fun updateProfileName(name: String, onComplete: (Boolean) -> Unit) {
        viewModelScope.launch {
            val result = userRepository.updateProfileField("name", name)
            result.fold(
                onSuccess = {
                    _userProfile.value = _userProfile.value?.copy(name = name)
                    onComplete(true)
                },
                onFailure = { onComplete(false) }
            )
        }
    }

    fun updateGoal(goal: String, dailyCalories: Int, onComplete: (Boolean) -> Unit) {
        viewModelScope.launch {
            val updates = mapOf(
                "goal" to goal,
                "dailyCalorieGoal" to dailyCalories
            )
            val result = userRepository.updateProfileFields(updates)
            result.fold(
                onSuccess = {
                    _userProfile.value = _userProfile.value?.copy(goal = goal, dailyCalorieGoal = dailyCalories)
                    onComplete(true)
                },
                onFailure = { onComplete(false) }
            )
        }
    }

    fun addMeal(meal: MealLog, onComplete: (Boolean) -> Unit) {
        viewModelScope.launch {
            val result = trackingRepository.addMealLog(meal)
            result.fold(
                onSuccess = {
                    _todayMeals.value = trackingRepository.getMealsForToday()
                    _todayProgress.value = trackingRepository.getTodayProgress()
                    onComplete(true)
                },
                onFailure = { onComplete(false) }
            )
        }
    }

    fun deleteMeal(mealId: String, onComplete: (Boolean) -> Unit) {
        viewModelScope.launch {
            val result = trackingRepository.deleteMealLog(mealId)
            result.fold(
                onSuccess = {
                    _todayMeals.value = trackingRepository.getMealsForToday()
                    _todayProgress.value = trackingRepository.getTodayProgress()
                    onComplete(true)
                },
                onFailure = { onComplete(false) }
            )
        }
    }

    fun logWorkout(log: WorkoutLog, onComplete: (Boolean) -> Unit) {
        viewModelScope.launch {
            val result = trackingRepository.logWorkout(log)
            result.fold(
                onSuccess = {
                    _weekWorkouts.value = trackingRepository.getWorkoutLogsForWeek()
                    _todayProgress.value = trackingRepository.getTodayProgress()
                    onComplete(true)
                },
                onFailure = { onComplete(false) }
            )
        }
    }

    fun deleteWorkout(workoutLogId: String, onComplete: (Boolean) -> Unit) {
        viewModelScope.launch {
            val result = trackingRepository.deleteWorkoutLog(workoutLogId)
            result.fold(
                onSuccess = {
                    _weekWorkouts.value = trackingRepository.getWorkoutLogsForWeek()
                    _todayProgress.value = trackingRepository.getTodayProgress()
                    onComplete(true)
                },
                onFailure = { onComplete(false) }
            )
        }
    }

    // Calculate streak from week progress
    fun calculateStreak(): Int {
        val progressDates = _weekProgress.value.map { it.date }
        if (progressDates.isEmpty()) return 0

        val dateFormat = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
        val sortedDates = progressDates.mapNotNull { 
            runCatching { dateFormat.parse(it) }.getOrNull() 
        }.sortedDescending()

        if (sortedDates.isEmpty()) return 0

        var streak = 1
        val calendar = Calendar.getInstance()

        for (i in 0 until sortedDates.size - 1) {
            calendar.time = sortedDates[i]
            calendar.add(Calendar.DAY_OF_YEAR, -1)
            val expectedPrev = dateFormat.format(calendar.time)
            val actualPrev = dateFormat.format(sortedDates[i + 1])

            if (expectedPrev == actualPrev) {
                streak++
            } else {
                break
            }
        }

        return streak
    }

    suspend fun isProfileComplete(): Boolean {
        return userRepository.isProfileComplete()
    }
}

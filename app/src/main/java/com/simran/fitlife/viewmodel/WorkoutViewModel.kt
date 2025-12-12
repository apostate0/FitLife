package com.simran.fitlife.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.google.firebase.firestore.FirebaseFirestore
import com.simran.fitlife.model.Workout
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await

class WorkoutViewModel : ViewModel() {
    private val firestore = FirebaseFirestore.getInstance()
    
    private val _workouts = MutableStateFlow<List<Workout>>(emptyList())
    val workouts: StateFlow<List<Workout>> = _workouts.asStateFlow()
    
    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading.asStateFlow()
    
    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error.asStateFlow()

    init {
        fetchWorkouts()
    }

    fun fetchWorkouts() {
        viewModelScope.launch {
            _isLoading.value = true
            _error.value = null
            try {
                val result = firestore.collection("workouts").get().await()
                _workouts.value = result.toObjects(Workout::class.java)
            } catch (e: Exception) {
                _error.value = e.message ?: "Failed to fetch workouts"
            } finally {
                _isLoading.value = false
            }
        }
    }
    
    fun addDummyWorkout() {
         viewModelScope.launch {
            val dummy = Workout(
                id = firestore.collection("workouts").document().id,
                title = "Full Body Blast",
                description = "A high intensity full body workout",
                durationMinutes = 45,
                caloriesBurned = 350
            )
            try {
                firestore.collection("workouts").document(dummy.id).set(dummy).await()
                fetchWorkouts()
            } catch (e: Exception) {
                _error.value = e.message
            }
         }
    }
}

package com.simran.fitlife.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.simran.fitlife.model.UserRoutine
import com.simran.fitlife.model.RoutineExercise
import com.simran.fitlife.repository.RoutineRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class RoutineViewModel : ViewModel() {
    private val repository = RoutineRepository()

    private val _routines = MutableStateFlow<List<UserRoutine>>(emptyList())
    val routines: StateFlow<List<UserRoutine>> = _routines.asStateFlow()

    private val _selectedRoutine = MutableStateFlow<UserRoutine?>(null)
    val selectedRoutine: StateFlow<UserRoutine?> = _selectedRoutine.asStateFlow()

    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading.asStateFlow()

    init {
        loadRoutines()
    }

    fun loadRoutines() {
        viewModelScope.launch {
            _isLoading.value = true
            _routines.value = repository.getUserRoutines()
            _isLoading.value = false
        }
    }

    fun selectRoutine(routine: UserRoutine?) {
        _selectedRoutine.value = routine
    }

    fun createRoutine(routine: UserRoutine, onComplete: (Boolean, String?) -> Unit) {
        viewModelScope.launch {
            _isLoading.value = true
            val result = repository.createRoutine(routine)
            _isLoading.value = false
            result.fold(
                onSuccess = { routineId ->
                    loadRoutines()
                    onComplete(true, routineId)
                },
                onFailure = { onComplete(false, null) }
            )
        }
    }

    fun updateRoutine(routine: UserRoutine, onComplete: (Boolean) -> Unit) {
        viewModelScope.launch {
            _isLoading.value = true
            val result = repository.updateRoutine(routine)
            _isLoading.value = false
            result.fold(
                onSuccess = {
                    loadRoutines()
                    onComplete(true)
                },
                onFailure = { onComplete(false) }
            )
        }
    }

    fun deleteRoutine(routineId: String, onComplete: (Boolean) -> Unit) {
        viewModelScope.launch {
            val result = repository.deleteRoutine(routineId)
            result.fold(
                onSuccess = {
                    loadRoutines()
                    onComplete(true)
                },
                onFailure = { onComplete(false) }
            )
        }
    }

    fun markRoutineCompleted(routineId: String, completed: Boolean, onComplete: (Boolean) -> Unit) {
        viewModelScope.launch {
            val result = repository.markRoutineCompleted(routineId, completed)
            result.fold(
                onSuccess = {
                    loadRoutines()
                    onComplete(true)
                },
                onFailure = { onComplete(false) }
            )
        }
    }

    fun toggleExerciseCompleted(routine: UserRoutine, exerciseId: String, onComplete: (Boolean) -> Unit) {
        val updatedExercises = routine.exercises.map { exercise ->
            if (exercise.id == exerciseId) {
                exercise.copy(isCompleted = !exercise.isCompleted)
            } else exercise
        }
        val allCompleted = updatedExercises.all { it.isCompleted }
        val updatedRoutine = routine.copy(
            exercises = updatedExercises,
            isCompleted = allCompleted,
            completedAt = if (allCompleted) System.currentTimeMillis() else 0
        )
        updateRoutine(updatedRoutine, onComplete)
    }
}

package com.simran.fitlife.repository

import android.util.Log
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.simran.fitlife.model.UserRoutine
import kotlinx.coroutines.tasks.await

class RoutineRepository {
    private val firestore = FirebaseFirestore.getInstance()
    private val auth = FirebaseAuth.getInstance()

    private fun getCurrentUserId() = auth.currentUser?.uid

    suspend fun getUserRoutines(): List<UserRoutine> {
        val userId = getCurrentUserId()
        if (userId == null) {
            Log.e("RoutineRepo", "getUserRoutines: No user ID")
            return emptyList()
        }
        return try {
            // Simple query without orderBy to avoid index requirement
            val result = firestore.collection("user_routines")
                .whereEqualTo("userId", userId)
                .get().await()
            
            val routines = result.toObjects(UserRoutine::class.java)
            Log.d("RoutineRepo", "getUserRoutines: Found ${routines.size} routines for user $userId")
            
            // Sort locally instead
            routines.sortedByDescending { it.createdAt }
        } catch (e: Exception) {
            Log.e("RoutineRepo", "getUserRoutines error: ${e.message}")
            emptyList()
        }
    }

    suspend fun getRoutineById(routineId: String): UserRoutine? {
        return try {
            firestore.collection("user_routines")
                .document(routineId)
                .get().await()
                .toObject(UserRoutine::class.java)
        } catch (e: Exception) {
            Log.e("RoutineRepo", "getRoutineById error: ${e.message}")
            null
        }
    }

    suspend fun createRoutine(routine: UserRoutine): Result<String> {
        val userId = getCurrentUserId() ?: return Result.failure(Exception("Not logged in"))
        return try {
            val docRef = firestore.collection("user_routines").document()
            val routineWithId = routine.copy(
                id = docRef.id,
                userId = userId,
                createdAt = System.currentTimeMillis()
            )
            docRef.set(routineWithId).await()
            Log.d("RoutineRepo", "createRoutine: Created routine ${docRef.id} for user $userId")
            Result.success(docRef.id)
        } catch (e: Exception) {
            Log.e("RoutineRepo", "createRoutine error: ${e.message}")
            Result.failure(e)
        }
    }

    suspend fun updateRoutine(routine: UserRoutine): Result<Unit> {
        return try {
            firestore.collection("user_routines")
                .document(routine.id)
                .set(routine)
                .await()
            Result.success(Unit)
        } catch (e: Exception) {
            Log.e("RoutineRepo", "updateRoutine error: ${e.message}")
            Result.failure(e)
        }
    }

    suspend fun deleteRoutine(routineId: String): Result<Unit> {
        return try {
            firestore.collection("user_routines")
                .document(routineId)
                .delete()
                .await()
            Log.d("RoutineRepo", "deleteRoutine: Deleted routine $routineId")
            Result.success(Unit)
        } catch (e: Exception) {
            Log.e("RoutineRepo", "deleteRoutine error: ${e.message}")
            Result.failure(e)
        }
    }

    suspend fun markRoutineCompleted(routineId: String, completed: Boolean): Result<Unit> {
        return try {
            val updates = mapOf(
                "isCompleted" to completed,
                "completedAt" to if (completed) System.currentTimeMillis() else 0
            )
            firestore.collection("user_routines")
                .document(routineId)
                .update(updates)
                .await()
            Result.success(Unit)
        } catch (e: Exception) {
            Log.e("RoutineRepo", "markRoutineCompleted error: ${e.message}")
            Result.failure(e)
        }
    }
}

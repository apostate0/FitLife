package com.simran.fitlife.repository

import android.util.Log
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.simran.fitlife.model.UserProfile
import kotlinx.coroutines.tasks.await

class UserRepository {
    private val firestore = FirebaseFirestore.getInstance()
    private val auth = FirebaseAuth.getInstance()

    suspend fun getUserProfile(): UserProfile? {
        val userId = auth.currentUser?.uid ?: return null
        return try {
            val doc = firestore.collection("users").document(userId).get().await()
            if (doc.exists()) {
                doc.toObject(UserProfile::class.java)
            } else {
                null
            }
        } catch (e: Exception) {
            Log.e("UserRepository", "getUserProfile error: ${e.message}")
            null
        }
    }

    suspend fun saveUserProfile(profile: UserProfile): Result<Unit> {
        val userId = auth.currentUser?.uid ?: return Result.failure(Exception("Not logged in"))
        return try {
            val profileWithId = profile.copy(
                id = userId,
                email = auth.currentUser?.email ?: "",
                isProfileComplete = true  // Mark as complete when saving
            )
            firestore.collection("users").document(userId).set(profileWithId).await()
            Result.success(Unit)
        } catch (e: Exception) {
            Log.e("UserRepository", "saveUserProfile error: ${e.message}")
            Result.failure(e)
        }
    }

    suspend fun updateProfileField(field: String, value: Any): Result<Unit> {
        val userId = auth.currentUser?.uid ?: return Result.failure(Exception("Not logged in"))
        return try {
            firestore.collection("users").document(userId).update(field, value).await()
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun updateProfileFields(updates: Map<String, Any>): Result<Unit> {
        val userId = auth.currentUser?.uid ?: return Result.failure(Exception("Not logged in"))
        return try {
            firestore.collection("users").document(userId).update(updates).await()
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun isProfileComplete(): Boolean {
        val userId = auth.currentUser?.uid ?: return false
        return try {
            val doc = firestore.collection("users").document(userId).get().await()
            if (doc.exists()) {
                // Check if isProfileComplete field is true
                val isComplete = doc.getBoolean("isProfileComplete") ?: false
                Log.d("UserRepository", "isProfileComplete check: $isComplete for user $userId")
                isComplete
            } else {
                Log.d("UserRepository", "No profile document found for user $userId")
                false
            }
        } catch (e: Exception) {
            Log.e("UserRepository", "isProfileComplete error: ${e.message}")
            // On error, assume profile is complete to avoid blocking user
            // This prevents the loop if there's a permissions issue
            true
        }
    }
}

package com.simran.fitlife.repository

import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.userProfileChangeRequest
import com.google.firebase.firestore.FirebaseFirestore
import com.simran.fitlife.model.User
import com.simran.fitlife.model.UserProfile
import kotlinx.coroutines.tasks.await

class AuthRepository {
    private val firebaseAuth = FirebaseAuth.getInstance()
    private val firestore = FirebaseFirestore.getInstance()

    val currentUser: FirebaseUser?
        get() = firebaseAuth.currentUser

    suspend fun login(email: String, pass: String): Result<User> {
        return try {
            val result = firebaseAuth.signInWithEmailAndPassword(email, pass).await()
            val user = result.user
            if (user != null) {
                Result.success(User(user.uid, user.email ?: "", user.displayName ?: "", ""))
            } else {
                Result.failure(Exception("User not found"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun signup(email: String, pass: String, name: String): Result<User> {
        return try {
            val result = firebaseAuth.createUserWithEmailAndPassword(email, pass).await()
            val user = result.user
            
            if (user != null) {
                // Update Firebase Auth profile with display name
                val profileUpdates = userProfileChangeRequest {
                    displayName = name
                }
                user.updateProfile(profileUpdates).await()
                
                // Create initial user profile in Firestore with name
                // Profile is NOT complete yet - they still need to fill out age/weight/etc
                val initialProfile = UserProfile(
                    id = user.uid,
                    email = email,
                    name = name,
                    isProfileComplete = false  // Will be set to true after profile setup
                )
                firestore.collection("users").document(user.uid).set(initialProfile).await()
                
                Result.success(User(user.uid, email, name, ""))
            } else {
                Result.failure(Exception("User creation failed"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    fun logout() {
        firebaseAuth.signOut()
    }
}

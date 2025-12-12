package com.simran.fitlife

import android.content.Context
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.simran.fitlife.ui.auth.LoginScreen
import com.simran.fitlife.ui.auth.SignupScreen
import com.simran.fitlife.ui.onboarding.OnboardingScreen
import com.simran.fitlife.ui.setup.ProfileSetupScreen
import com.simran.fitlife.ui.theme.FitLifeTheme
import com.simran.fitlife.ui.theme.Background
import com.simran.fitlife.ui.theme.Primary
import com.simran.fitlife.viewmodel.AuthViewModel
import com.simran.fitlife.viewmodel.UserViewModel
import com.google.firebase.auth.FirebaseAuth
import com.simran.fitlife.ui.MainScreen
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            FitLifeTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    AppNavigation()
                }
            }
        }
    }
}

@Composable
fun AppNavigation() {
    val navController = rememberNavController()
    val authViewModel: AuthViewModel = viewModel()
    val userViewModel: UserViewModel = viewModel()
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    // Check SharedPreferences for onboarding status
    val prefs = context.getSharedPreferences("fitlife_prefs", Context.MODE_PRIVATE)
    val isOnboarded = prefs.getBoolean("is_onboarded", false)
    val isLoggedIn = FirebaseAuth.getInstance().currentUser != null

    // Loading state to check profile completion
    var isCheckingProfile by remember { mutableStateOf(isLoggedIn) }
    var isProfileComplete by remember { mutableStateOf(false) }

    // Check if profile is complete for logged in users
    LaunchedEffect(isLoggedIn) {
        if (isLoggedIn) {
            isProfileComplete = userViewModel.isProfileComplete()
            isCheckingProfile = false
        }
    }

    // Determine start destination
    val startDestination = when {
        !isOnboarded -> "onboarding"
        !isLoggedIn -> "login"
        isCheckingProfile -> "loading"
        !isProfileComplete -> "profile_setup"
        else -> "main"
    }

    if (isCheckingProfile && isLoggedIn) {
        // Show loading while checking profile
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            CircularProgressIndicator(color = Primary)
        }
        return
    }

    NavHost(navController = navController, startDestination = startDestination) {
        composable("loading") {
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = Primary)
            }
        }
        composable("onboarding") {
            OnboardingScreen(
                onComplete = {
                    prefs.edit().putBoolean("is_onboarded", true).apply()
                    navController.navigate("login") {
                        popUpTo("onboarding") { inclusive = true }
                    }
                }
            )
        }
        composable("login") {
            LoginScreen(
                onLoginSuccess = {
                    scope.launch {
                        val profileComplete = userViewModel.isProfileComplete()
                        if (profileComplete) {
                            navController.navigate("main") {
                                popUpTo("login") { inclusive = true }
                            }
                        } else {
                            navController.navigate("profile_setup") {
                                popUpTo("login") { inclusive = true }
                            }
                        }
                    }
                },
                onNavigateToSignup = {
                    navController.navigate("signup")
                },
                viewModel = authViewModel
            )
        }
        composable("signup") {
            SignupScreen(
                onSignupSuccess = {
                    navController.navigate("profile_setup") {
                        popUpTo("signup") { inclusive = true }
                    }
                },
                onNavigateToLogin = {
                    navController.popBackStack()
                },
                viewModel = authViewModel
            )
        }
        composable("profile_setup") {
            ProfileSetupScreen(
                onComplete = {
                    userViewModel.loadUserData()
                    navController.navigate("main") {
                        popUpTo("profile_setup") { inclusive = true }
                    }
                },
                onSkip = {
                    navController.navigate("main") {
                        popUpTo("profile_setup") { inclusive = true }
                    }
                },
                userViewModel = userViewModel
            )
        }
        composable("main") {
            MainScreen(
                onLogout = {
                    FirebaseAuth.getInstance().signOut()
                    navController.navigate("login") {
                        popUpTo("main") { inclusive = true }
                    }
                },
                authViewModel = authViewModel,
                userViewModel = userViewModel
            )
        }
    }
}
package com.simran.fitlife.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.simran.fitlife.ui.home.HomeScreen
import com.simran.fitlife.ui.workout.WorkoutScreen
import com.simran.fitlife.ui.nutrition.NutritionScreen
import com.simran.fitlife.ui.progress.ProgressScreen
import com.simran.fitlife.ui.profile.ProfileScreen
import com.simran.fitlife.ui.theme.*
import com.simran.fitlife.viewmodel.AuthViewModel
import com.simran.fitlife.viewmodel.UserViewModel
import com.simran.fitlife.viewmodel.WorkoutViewModel

sealed class BottomNavItem(val route: String, val icon: ImageVector, val label: String) {
    object Home : BottomNavItem("home_tab", Icons.Default.Home, "Home")
    object Workouts : BottomNavItem("workouts_tab", Icons.Default.Star, "Workouts")
    object Nutrition : BottomNavItem("nutrition_tab", Icons.Default.Favorite, "Nutrition")
    object Progress : BottomNavItem("progress_tab", Icons.Default.DateRange, "Progress")
    object Profile : BottomNavItem("profile_tab", Icons.Default.Person, "Profile")
}

@Composable
fun MainScreen(
    onLogout: () -> Unit,
    authViewModel: AuthViewModel,
    userViewModel: UserViewModel
) {
    val navController = rememberNavController()
    val workoutViewModel: WorkoutViewModel = viewModel()
    
    val items = listOf(
        BottomNavItem.Home,
        BottomNavItem.Workouts,
        BottomNavItem.Nutrition,
        BottomNavItem.Progress,
        BottomNavItem.Profile
    )

    // Load user data when MainScreen is shown
    LaunchedEffect(Unit) {
        userViewModel.loadUserData()
    }

    Scaffold(
        containerColor = Background,
        bottomBar = {
            NavigationBar(
                containerColor = CardDark,
                tonalElevation = 0.dp
            ) {
                val navBackStackEntry by navController.currentBackStackEntryAsState()
                val currentRoute = navBackStackEntry?.destination?.route

                items.forEach { item ->
                    val selected = currentRoute == item.route
                    NavigationBarItem(
                        icon = {
                            Box(
                                modifier = if (selected) {
                                    Modifier
                                        .clip(CircleShape)
                                        .background(Primary.copy(alpha = 0.2f))
                                        .padding(8.dp)
                                } else {
                                    Modifier.padding(8.dp)
                                }
                            ) {
                                Icon(
                                    item.icon,
                                    contentDescription = item.label,
                                    tint = if (selected) Primary else TextSecondary
                                )
                            }
                        },
                        label = {
                            Text(
                                item.label,
                                color = if (selected) TextPrimary else TextSecondary
                            )
                        },
                        selected = selected,
                        onClick = {
                            navController.navigate(item.route) {
                                popUpTo(navController.graph.findStartDestination().id) {
                                    saveState = true
                                }
                                launchSingleTop = true
                                restoreState = true
                            }
                        },
                        colors = NavigationBarItemDefaults.colors(
                            indicatorColor = Color.Transparent
                        )
                    )
                }
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = BottomNavItem.Home.route,
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            composable(BottomNavItem.Home.route) {
                HomeScreen(onLogout = onLogout, userViewModel = userViewModel)
            }
            composable(BottomNavItem.Workouts.route) {
                WorkoutScreen(workoutViewModel = workoutViewModel, userViewModel = userViewModel)
            }
            composable(BottomNavItem.Nutrition.route) {
                NutritionScreen(userViewModel = userViewModel)
            }
            composable(BottomNavItem.Progress.route) {
                ProgressScreen(userViewModel = userViewModel)
            }
            composable(BottomNavItem.Profile.route) {
                ProfileScreen(onLogout = onLogout, userViewModel = userViewModel)
            }
        }
    }
}

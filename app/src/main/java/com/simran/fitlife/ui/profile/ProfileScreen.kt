package com.simran.fitlife.ui.profile

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.simran.fitlife.ui.theme.*
import com.simran.fitlife.viewmodel.UserViewModel
import com.google.firebase.auth.FirebaseAuth

@Composable
fun ProfileScreen(onLogout: () -> Unit, userViewModel: UserViewModel) {
    val currentUser = FirebaseAuth.getInstance().currentUser
    val userProfile by userViewModel.userProfile.collectAsState()
    val weekWorkouts by userViewModel.weekWorkouts.collectAsState()
    val weekProgress by userViewModel.weekProgress.collectAsState()

    val userName = userProfile?.name?.ifEmpty { currentUser?.displayName ?: "Fitness Enthusiast" } ?: currentUser?.displayName ?: "Fitness Enthusiast"
    val userEmail = currentUser?.email ?: "user@example.com"

    // Real stats from Firestore
    val streak = userViewModel.calculateStreak()
    val totalWorkouts = weekWorkouts.size
    val totalMinutes = weekWorkouts.sumOf { it.durationMinutes }

    // Dialog states
    var showEditProfileDialog by remember { mutableStateOf(false) }
    var showGoalsDialog by remember { mutableStateOf(false) }
    var showNotificationsInfo by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(Background),
        contentPadding = PaddingValues(bottom = 100.dp)
    ) {
        item {
            Text(
                "Profile",
                fontSize = 28.sp,
                fontWeight = FontWeight.ExtraBold,
                color = TextPrimary,
                modifier = Modifier.padding(horizontal = 16.dp).padding(top = 50.dp, bottom = 24.dp)
            )
        }

        item {
            // Profile Card
            Card(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
                colors = CardDefaults.cardColors(containerColor = CardDark),
                shape = RoundedCornerShape(16.dp)
            ) {
                Row(
                    modifier = Modifier.padding(20.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier.size(70.dp).clip(CircleShape).background(Primary),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = userName.firstOrNull()?.uppercase() ?: "U",
                            fontSize = 28.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                    }
                    Spacer(modifier = Modifier.width(16.dp))
                    Column {
                        Text(userName, fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                        Text(userEmail, fontSize = 14.sp, color = TextSecondary)
                        if (userProfile != null && userProfile!!.goal.isNotEmpty()) {
                            Spacer(modifier = Modifier.height(8.dp))
                            Row(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(Primary.copy(alpha = 0.2f))
                                    .padding(horizontal = 8.dp, vertical = 4.dp)
                            ) {
                                Text(
                                    userProfile!!.goal.replace("_", " ").replaceFirstChar { it.uppercase() },
                                    color = Primary,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Medium
                                )
                            }
                        }
                    }
                }
            }
        }

        // User Metrics
        if (userProfile != null) {
            item { Spacer(modifier = Modifier.height(16.dp)) }
            item {
                Card(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
                    colors = CardDefaults.cardColors(containerColor = CardDark),
                    shape = RoundedCornerShape(16.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(16.dp),
                        horizontalArrangement = Arrangement.SpaceEvenly
                    ) {
                        MetricItem("Age", "${userProfile!!.age} yrs")
                        MetricItem("Weight", "${userProfile!!.weightKg} kg")
                        MetricItem("Height", "${userProfile!!.heightCm} cm")
                        MetricItem("Goal", "${userProfile!!.dailyCalorieGoal} kcal")
                    }
                }
            }
        }

        item { Spacer(modifier = Modifier.height(24.dp)) }

        item {
            // Stats Row - Real data
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                ProfileStatCard("🔥", "$streak", "Day Streak", Modifier.weight(1f))
                ProfileStatCard("💪", "$totalWorkouts", "Workouts", Modifier.weight(1f))
                ProfileStatCard("⏱️", "${totalMinutes}m", "This Week", Modifier.weight(1f))
            }
        }

        item { Spacer(modifier = Modifier.height(24.dp)) }

        item {
            Text("Settings", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary, modifier = Modifier.padding(horizontal = 16.dp))
            Spacer(modifier = Modifier.height(12.dp))
        }

        item { SettingsItem(Icons.Default.Person, "Edit Profile", "Update your information") { showEditProfileDialog = true } }
        item { SettingsItem(Icons.Default.Notifications, "Notifications", "Manage alerts and reminders") { showNotificationsInfo = true } }
        item { SettingsItem(Icons.Default.Star, "Goals", "Update your fitness goals") { showGoalsDialog = true } }

        item { Spacer(modifier = Modifier.height(24.dp)) }

        item {
            // Logout Button
            Button(
                onClick = {
                    FirebaseAuth.getInstance().signOut()
                    onLogout()
                },
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp).height(56.dp),
                colors = ButtonDefaults.buttonColors(containerColor = Accent.copy(alpha = 0.2f)),
                shape = RoundedCornerShape(16.dp)
            ) {
                Icon(Icons.Default.ExitToApp, null, tint = Accent)
                Spacer(modifier = Modifier.width(8.dp))
                Text("Logout", color = Accent, fontWeight = FontWeight.Bold)
            }
        }
    }

    // Edit Profile Dialog
    if (showEditProfileDialog) {
        EditProfileDialog(
            currentName = userName,
            onDismiss = { showEditProfileDialog = false },
            onSave = { newName ->
                userViewModel.updateProfileName(newName) { success ->
                    if (success) showEditProfileDialog = false
                }
            }
        )
    }

    // Goals Dialog
    if (showGoalsDialog) {
        GoalsDialog(
            currentGoal = userProfile?.goal ?: "",
            currentCalories = userProfile?.dailyCalorieGoal ?: 2000,
            onDismiss = { showGoalsDialog = false },
            onSave = { goal, calories ->
                userViewModel.updateGoal(goal, calories) { success ->
                    if (success) showGoalsDialog = false
                }
            }
        )
    }

    // Notifications Info Dialog
    if (showNotificationsInfo) {
        AlertDialog(
            onDismissRequest = { showNotificationsInfo = false },
            title = { Text("Notifications", color = TextPrimary) },
            text = { Text("Notification settings will be available in a future update. Stay tuned!", color = TextSecondary) },
            confirmButton = {
                TextButton(onClick = { showNotificationsInfo = false }) {
                    Text("OK", color = Primary)
                }
            },
            containerColor = CardDark
        )
    }
}

@Composable
fun MetricItem(label: String, value: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(value, fontSize = 16.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
        Text(label, fontSize = 10.sp, color = TextSecondary)
    }
}

@Composable
fun ProfileStatCard(emoji: String, value: String, label: String, modifier: Modifier = Modifier) {
    Card(
        modifier = modifier,
        colors = CardDefaults.cardColors(containerColor = CardDark),
        shape = RoundedCornerShape(12.dp)
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(emoji, fontSize = 24.sp)
            Spacer(modifier = Modifier.height(8.dp))
            Text(value, fontSize = 20.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
            Text(label, fontSize = 12.sp, color = TextSecondary)
        }
    }
}

@Composable
fun SettingsItem(icon: ImageVector, title: String, subtitle: String, onClick: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() }
            .padding(horizontal = 16.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier.size(44.dp).clip(CircleShape).background(CardDark),
            contentAlignment = Alignment.Center
        ) { Icon(icon, null, tint = Primary) }
        Spacer(modifier = Modifier.width(16.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(title, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = TextPrimary)
            Text(subtitle, fontSize = 12.sp, color = TextSecondary)
        }
        Icon(Icons.Default.KeyboardArrowRight, null, tint = TextMuted)
    }
}

@Composable
fun EditProfileDialog(currentName: String, onDismiss: () -> Unit, onSave: (String) -> Unit) {
    var name by remember { mutableStateOf(currentName) }

    Dialog(onDismissRequest = onDismiss) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = CardDark),
            shape = RoundedCornerShape(16.dp)
        ) {
            Column(modifier = Modifier.padding(24.dp)) {
                Text("Edit Profile", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                Spacer(Modifier.height(20.dp))
                
                Text("Display Name", color = TextSecondary, fontSize = 12.sp)
                Spacer(Modifier.height(8.dp))
                BasicTextField(
                    value = name,
                    onValueChange = { name = it },
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(Background)
                        .border(1.dp, Border, RoundedCornerShape(12.dp))
                        .padding(16.dp),
                    textStyle = LocalTextStyle.current.copy(color = TextPrimary, fontSize = 16.sp),
                    cursorBrush = SolidColor(Primary)
                )

                Spacer(Modifier.height(24.dp))

                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    OutlinedButton(
                        onClick = onDismiss,
                        modifier = Modifier.weight(1f).height(48.dp),
                        shape = RoundedCornerShape(12.dp)
                    ) { Text("Cancel", color = TextSecondary) }
                    Button(
                        onClick = { if (name.isNotEmpty()) onSave(name) },
                        modifier = Modifier.weight(1f).height(48.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Primary),
                        shape = RoundedCornerShape(12.dp)
                    ) { Text("Save", fontWeight = FontWeight.Bold) }
                }
            }
        }
    }
}

@Composable
fun GoalsDialog(currentGoal: String, currentCalories: Int, onDismiss: () -> Unit, onSave: (String, Int) -> Unit) {
    var selectedGoal by remember { mutableStateOf(currentGoal) }
    val goals = listOf(
        "lose_weight" to "Lose Weight",
        "build_muscle" to "Build Muscle",
        "stay_fit" to "Stay Fit",
        "gain_weight" to "Gain Weight"
    )

    // Calculate calories based on goal
    val calorieAdjustment = when (selectedGoal) {
        "lose_weight" -> -300
        "gain_weight" -> 300
        "build_muscle" -> 200
        else -> 0
    }
    val adjustedCalories = (currentCalories + calorieAdjustment).coerceIn(1200, 4000)

    Dialog(onDismissRequest = onDismiss) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = CardDark),
            shape = RoundedCornerShape(16.dp)
        ) {
            Column(modifier = Modifier.padding(24.dp)) {
                Text("Update Goal", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                Spacer(Modifier.height(20.dp))

                goals.forEach { (value, label) ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 6.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(if (selectedGoal == value) Primary.copy(alpha = 0.2f) else Background)
                            .border(2.dp, if (selectedGoal == value) Primary else Color.Transparent, RoundedCornerShape(12.dp))
                            .clickable { selectedGoal = value }
                            .padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(label, color = if (selectedGoal == value) TextPrimary else TextSecondary, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                        if (selectedGoal == value) Icon(Icons.Default.Check, null, tint = Primary)
                    }
                }

                Spacer(Modifier.height(16.dp))
                
                Text("Daily Calorie Goal: $adjustedCalories kcal", color = TextSecondary, fontSize = 12.sp)

                Spacer(Modifier.height(24.dp))

                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    OutlinedButton(
                        onClick = onDismiss,
                        modifier = Modifier.weight(1f).height(48.dp),
                        shape = RoundedCornerShape(12.dp)
                    ) { Text("Cancel", color = TextSecondary) }
                    Button(
                        onClick = { onSave(selectedGoal, adjustedCalories) },
                        modifier = Modifier.weight(1f).height(48.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Primary),
                        shape = RoundedCornerShape(12.dp)
                    ) { Text("Save", fontWeight = FontWeight.Bold) }
                }
            }
        }
    }
}

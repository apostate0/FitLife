package com.simran.fitlife.ui.setup

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.ArrowForward
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.simran.fitlife.model.UserProfile
import com.simran.fitlife.ui.theme.*
import com.simran.fitlife.viewmodel.UserViewModel

enum class SetupStep { MEASUREMENTS, GOAL, ACTIVITY }

val goalOptions = listOf(
    "lose_weight" to "Lose Weight",
    "build_muscle" to "Build Muscle",
    "stay_fit" to "Stay Fit",
    "gain_weight" to "Gain Weight"
)

val activityOptions = listOf(
    "sedentary" to "Sedentary" to "Little to no exercise",
    "light" to "Light" to "Light exercise 1-3 days/week",
    "moderate" to "Moderate" to "Moderate exercise 3-5 days/week",
    "active" to "Active" to "Hard exercise 6-7 days/week",
    "very_active" to "Very Active" to "Very hard exercise, physical job"
)

@Composable
fun ProfileSetupScreen(
    onComplete: () -> Unit,
    onSkip: () -> Unit,
    userViewModel: UserViewModel
) {
    // Load existing profile to get name
    val existingProfile by userViewModel.userProfile.collectAsState()
    
    var currentStep by remember { mutableStateOf(SetupStep.MEASUREMENTS) }
    var age by remember { mutableStateOf("") }
    var weight by remember { mutableStateOf("") }
    var height by remember { mutableStateOf("") }
    var goal by remember { mutableStateOf("") }
    var activityLevel by remember { mutableStateOf("") }
    var isLoading by remember { mutableStateOf(false) }

    val steps = SetupStep.values()
    val currentIndex = steps.indexOf(currentStep)
    val progress = (currentIndex + 1).toFloat() / steps.size

    fun handleNext() {
        when (currentStep) {
            SetupStep.MEASUREMENTS -> if (age.isNotEmpty() && weight.isNotEmpty() && height.isNotEmpty()) currentStep = SetupStep.GOAL
            SetupStep.GOAL -> if (goal.isNotEmpty()) currentStep = SetupStep.ACTIVITY
            SetupStep.ACTIVITY -> {
                if (activityLevel.isNotEmpty()) {
                    isLoading = true
                    // Keep the name from signup, just add the new fields
                    val profile = UserProfile(
                        name = existingProfile?.name ?: "",  // Preserve name from signup
                        gender = "",  // We removed gender step, can be added later in profile edit
                        age = age.toIntOrNull() ?: 0,
                        weightKg = weight.toDoubleOrNull() ?: 0.0,
                        heightCm = height.toIntOrNull() ?: 0,
                        goal = goal,
                        activityLevel = activityLevel,
                        dailyCalorieGoal = calculateCalories(
                            "other", age.toIntOrNull() ?: 25,
                            weight.toDoubleOrNull() ?: 70.0,
                            height.toIntOrNull() ?: 170,
                            activityLevel
                        )
                    )
                    userViewModel.saveProfile(profile) { success ->
                        isLoading = false
                        if (success) onComplete()
                    }
                }
            }
        }
    }

    fun handleBack() {
        val prevIndex = currentIndex - 1
        if (prevIndex >= 0) currentStep = steps[prevIndex]
    }

    // Load user data to get name
    LaunchedEffect(Unit) {
        userViewModel.loadUserData()
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Background)
    ) {
        // Header
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp)
                .padding(top = 50.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (currentIndex > 0) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(CardDark)
                        .clickable { handleBack() },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.ArrowBack, null, tint = Color.White)
                }
            } else {
                Spacer(Modifier.size(40.dp))
            }

            Column(
                modifier = Modifier.weight(1f).padding(horizontal = 16.dp)
            ) {
                LinearProgressIndicator(
                    progress = { progress },
                    modifier = Modifier.fillMaxWidth().height(4.dp).clip(RoundedCornerShape(2.dp)),
                    color = Primary,
                    trackColor = Border
                )
                Spacer(Modifier.height(4.dp))
                Text("Step ${currentIndex + 1} of ${steps.size}", color = TextSecondary, fontSize = 12.sp)
            }

            Text(
                "Skip",
                color = TextSecondary,
                fontSize = 14.sp,
                modifier = Modifier.clickable { onSkip() }
            )
        }

        // Content
        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(24.dp)
        ) {
            when (currentStep) {
                SetupStep.MEASUREMENTS -> MeasurementsStep(age, weight, height, { age = it }, { weight = it }, { height = it })
                SetupStep.GOAL -> GoalStep(goal) { goal = it }
                SetupStep.ACTIVITY -> ActivityStep(activityLevel) { activityLevel = it }
            }
        }

        // Footer Button
        Button(
            onClick = { handleNext() },
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 24.dp)
                .padding(bottom = 40.dp)
                .height(56.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Primary),
            shape = RoundedCornerShape(16.dp),
            enabled = !isLoading
        ) {
            if (isLoading) {
                CircularProgressIndicator(color = Color.White, modifier = Modifier.size(24.dp))
            } else {
                Text(
                    if (currentStep == SetupStep.ACTIVITY) "Complete Setup" else "Continue",
                    fontWeight = FontWeight.Bold
                )
                Spacer(Modifier.width(8.dp))
                Icon(
                    if (currentStep == SetupStep.ACTIVITY) Icons.Default.Check else Icons.Default.ArrowForward,
                    null
                )
            }
        }
    }
}

@Composable
fun MeasurementsStep(age: String, weight: String, height: String, onAgeChange: (String) -> Unit, onWeightChange: (String) -> Unit, onHeightChange: (String) -> Unit) {
    Column {
        Text("Your measurements", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
        Spacer(Modifier.height(8.dp))
        Text("Help us calculate your fitness metrics", color = TextSecondary)
        Spacer(Modifier.height(32.dp))

        MeasurementField("Age", age, "years", onAgeChange)
        Spacer(Modifier.height(16.dp))
        MeasurementField("Weight", weight, "kg", onWeightChange)
        Spacer(Modifier.height(16.dp))
        MeasurementField("Height", height, "cm", onHeightChange)
    }
}

@Composable
fun MeasurementField(label: String, value: String, unit: String, onChange: (String) -> Unit) {
    Column {
        Text(label, color = TextPrimary, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
        Spacer(Modifier.height(8.dp))
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .background(CardDark)
                .border(1.dp, Border, RoundedCornerShape(12.dp))
                .padding(horizontal = 16.dp, vertical = 16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            BasicTextField(
                value = value,
                onValueChange = onChange,
                modifier = Modifier.weight(1f),
                textStyle = LocalTextStyle.current.copy(color = TextPrimary, fontSize = 18.sp, fontWeight = FontWeight.Bold),
                cursorBrush = SolidColor(Primary),
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                decorationBox = { innerTextField ->
                    Box { if (value.isEmpty()) Text("0", color = TextMuted, fontSize = 18.sp); innerTextField() }
                }
            )
            Text(unit, color = TextSecondary)
        }
    }
}

@Composable
fun GoalStep(selected: String, onSelect: (String) -> Unit) {
    Column {
        Text("What's your goal?", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
        Spacer(Modifier.height(8.dp))
        Text("We'll customize your workout plan", color = TextSecondary)
        Spacer(Modifier.height(32.dp))

        goalOptions.forEach { (value, label) ->
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 6.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(if (selected == value) Primary.copy(alpha = 0.2f) else CardDark)
                    .border(2.dp, if (selected == value) Primary else Color.Transparent, RoundedCornerShape(12.dp))
                    .clickable { onSelect(value) }
                    .padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(label, color = if (selected == value) TextPrimary else TextSecondary, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                if (selected == value) Icon(Icons.Default.Check, null, tint = Primary)
            }
        }
    }
}

@Composable
fun ActivityStep(selected: String, onSelect: (String) -> Unit) {
    Column {
        Text("Activity level?", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
        Spacer(Modifier.height(8.dp))
        Text("How active are you currently?", color = TextSecondary)
        Spacer(Modifier.height(32.dp))

        activityOptions.forEach { (pair, desc) ->
            val (value, label) = pair
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 6.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(if (selected == value) Primary.copy(alpha = 0.2f) else CardDark)
                    .border(2.dp, if (selected == value) Primary else Color.Transparent, RoundedCornerShape(12.dp))
                    .clickable { onSelect(value) }
                    .padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(Modifier.weight(1f)) {
                    Text(label, color = if (selected == value) TextPrimary else TextSecondary, fontWeight = FontWeight.SemiBold)
                    Text(desc, color = TextMuted, fontSize = 12.sp)
                }
                if (selected == value) Icon(Icons.Default.Check, null, tint = Primary)
            }
        }
    }
}

fun calculateCalories(gender: String, age: Int, weight: Double, height: Int, activity: String): Int {
    // Mifflin-St Jeor Equation (using neutral calculation since we removed gender step)
    val bmr = 10 * weight + 6.25 * height - 5 * age + 5

    val multiplier = when (activity) {
        "sedentary" -> 1.2
        "light" -> 1.375
        "moderate" -> 1.55
        "active" -> 1.725
        "very_active" -> 1.9
        else -> 1.55
    }

    return (bmr * multiplier).toInt()
}

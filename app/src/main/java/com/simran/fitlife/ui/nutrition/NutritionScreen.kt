package com.simran.fitlife.ui.nutrition

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.simran.fitlife.data.MealTemplate
import com.simran.fitlife.data.mealLibrary
import com.simran.fitlife.model.MealLog
import com.simran.fitlife.ui.theme.*
import com.simran.fitlife.viewmodel.UserViewModel
import kotlin.math.roundToInt

@Composable
fun NutritionScreen(userViewModel: UserViewModel) {
    val todayMeals by userViewModel.todayMeals.collectAsState()
    val todayProgress by userViewModel.todayProgress.collectAsState()
    val userProfile by userViewModel.userProfile.collectAsState()

    val totalCalories = todayProgress?.totalCaloriesConsumed ?: 0
    val totalProtein = todayProgress?.proteinConsumed ?: 0
    val totalCarbs = todayProgress?.carbsConsumed ?: 0
    val totalFat = todayProgress?.fatConsumed ?: 0
    val goalCalories = userProfile?.dailyCalorieGoal ?: 2000

    var showMealLibrary by remember { mutableStateOf(false) }
    var showCustomMealDialog by remember { mutableStateOf(false) }
    var defaultCategory by remember { mutableStateOf("") }
    var mealToDelete by remember { mutableStateOf<MealLog?>(null) }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(Background),
        contentPadding = PaddingValues(bottom = 100.dp)
    ) {
        item {
            Text(
                "Nutrition",
                fontSize = 28.sp,
                fontWeight = FontWeight.ExtraBold,
                color = TextPrimary,
                modifier = Modifier.padding(horizontal = 16.dp).padding(top = 50.dp, bottom = 8.dp)
            )
        }

        // Today's Summary
        item {
            Card(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
                colors = CardDefaults.cardColors(containerColor = CardDark),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("Today's Calories", fontSize = 12.sp, color = TextSecondary)
                        Text("${((totalCalories.toFloat() / goalCalories) * 100).toInt()}%", fontSize = 12.sp, color = Primary, fontWeight = FontWeight.Bold)
                    }
                    Spacer(Modifier.height(8.dp))
                    Row(verticalAlignment = Alignment.Bottom) {
                        Text("$totalCalories", fontSize = 36.sp, fontWeight = FontWeight.Bold, color = Primary)
                        Spacer(Modifier.width(4.dp))
                        Text("/ $goalCalories kcal", color = TextSecondary, fontSize = 14.sp, modifier = Modifier.padding(bottom = 6.dp))
                    }
                    Spacer(Modifier.height(12.dp))
                    LinearProgressIndicator(
                        progress = { (totalCalories.toFloat() / goalCalories).coerceIn(0f, 1f) },
                        modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(4.dp)),
                        color = Primary,
                        trackColor = Border
                    )
                }
            }
        }

        item { Spacer(Modifier.height(16.dp)) }

        // Macros
        item {
            Row(modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                MacroCard("Protein", "${totalProtein}g", Primary, Modifier.weight(1f))
                MacroCard("Carbs", "${totalCarbs}g", Color(0xFFFFA726), Modifier.weight(1f))
                MacroCard("Fat", "${totalFat}g", Accent, Modifier.weight(1f))
            }
        }

        item { Spacer(Modifier.height(24.dp)) }

        // Quick Add
        item {
            Text("Quick Add", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary, modifier = Modifier.padding(horizontal = 16.dp))
            Spacer(Modifier.height(12.dp))
        }

        item {
            Row(modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp).horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                QuickAddButton("🍳", "Breakfast") { defaultCategory = "breakfast"; showMealLibrary = true }
                QuickAddButton("🥗", "Lunch") { defaultCategory = "lunch"; showMealLibrary = true }
                QuickAddButton("🍽️", "Dinner") { defaultCategory = "dinner"; showMealLibrary = true }
                QuickAddButton("🍎", "Snack") { defaultCategory = "snack"; showMealLibrary = true }
                QuickAddButton("✏️", "Custom") { showCustomMealDialog = true }
            }
        }

        item { Spacer(Modifier.height(24.dp)) }

        // Today's Meals
        item {
            Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Today's Meals", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                Text("Swipe left to delete", fontSize = 10.sp, color = TextMuted)
            }
            Spacer(Modifier.height(12.dp))
        }

        if (todayMeals.isEmpty()) {
            item {
                Box(modifier = Modifier.fillMaxWidth().padding(32.dp), contentAlignment = Alignment.Center) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("🍽️", fontSize = 48.sp)
                        Spacer(Modifier.height(16.dp))
                        Text("No meals logged today", color = TextSecondary)
                        Spacer(Modifier.height(8.dp))
                        Button(onClick = { showMealLibrary = true }, colors = ButtonDefaults.buttonColors(containerColor = Primary), shape = RoundedCornerShape(12.dp)) {
                            Icon(Icons.Default.Add, null); Spacer(Modifier.width(8.dp)); Text("Add Meal")
                        }
                    }
                }
            }
        } else {
            items(todayMeals) { meal ->
                // GESTURE 3: Swipe to delete meal
                SwipeToDeleteMealCard(
                    meal = meal,
                    onDelete = { mealToDelete = meal }
                )
            }
        }

        item {
            Spacer(Modifier.height(16.dp))
            Button(
                onClick = { defaultCategory = ""; showMealLibrary = true },
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp).height(56.dp),
                colors = ButtonDefaults.buttonColors(containerColor = CardDark),
                shape = RoundedCornerShape(16.dp)
            ) {
                Icon(Icons.Default.Add, null, tint = Primary)
                Spacer(Modifier.width(8.dp))
                Text("Add Meal from Library", color = TextPrimary)
            }
        }
    }

    // Meal Library Dialog
    if (showMealLibrary) {
        MealLibraryDialog(
            defaultCategory = defaultCategory,
            onDismiss = { showMealLibrary = false },
            onSelect = { meal ->
                userViewModel.addMeal(
                    MealLog(
                        name = meal.name,
                        calories = meal.calories,
                        protein = meal.protein,
                        carbs = meal.carbs,
                        fat = meal.fat,
                        mealType = meal.category,
                        imageUrl = meal.imageUrl
                    )
                ) {}
                showMealLibrary = false
            }
        )
    }

    // Custom Meal Dialog
    if (showCustomMealDialog) {
        AddCustomMealDialog(
            onDismiss = { showCustomMealDialog = false },
            onAdd = { name, calories, protein, carbs, fat, type ->
                userViewModel.addMeal(MealLog(name = name, calories = calories, protein = protein, carbs = carbs, fat = fat, mealType = type)) {}
                showCustomMealDialog = false
            }
        )
    }

    // Delete Confirmation Dialog
    mealToDelete?.let { meal ->
        AlertDialog(
            onDismissRequest = { mealToDelete = null },
            title = { Text("Delete Meal?", color = TextPrimary) },
            text = { Text("Remove \"${meal.name}\" from today's log?", color = TextSecondary) },
            confirmButton = {
                TextButton(onClick = {
                    userViewModel.deleteMeal(meal.id) {}
                    mealToDelete = null
                }) { Text("Delete", color = Accent) }
            },
            dismissButton = { TextButton(onClick = { mealToDelete = null }) { Text("Cancel", color = TextSecondary) } },
            containerColor = CardDark
        )
    }
}

@Composable
fun SwipeToDeleteMealCard(meal: MealLog, onDelete: () -> Unit) {
    var offsetX by remember { mutableStateOf(0f) }
    val swipeThreshold = -100f

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 4.dp)
    ) {
        // Delete background
        Box(
            modifier = Modifier
                .matchParentSize()
                .clip(RoundedCornerShape(12.dp))
                .background(Accent),
            contentAlignment = Alignment.CenterEnd
        ) {
            Row(
                modifier = Modifier.padding(end = 20.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(Icons.Default.Delete, null, tint = Color.White)
                Spacer(Modifier.width(4.dp))
                Text("Delete", color = Color.White, fontWeight = FontWeight.Bold)
            }
        }

        // Foreground card
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .offset { IntOffset(offsetX.roundToInt(), 0) }
                .clip(RoundedCornerShape(12.dp))
                .background(CardDark)
                .pointerInput(Unit) {
                    detectHorizontalDragGestures(
                        onDragEnd = {
                            if (offsetX < swipeThreshold) {
                                onDelete()
                            }
                            offsetX = 0f
                        },
                        onDragCancel = { offsetX = 0f },
                        onHorizontalDrag = { _, dragAmount ->
                            offsetX = (offsetX + dragAmount).coerceIn(-150f, 0f)
                        }
                    )
                }
                .padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (meal.imageUrl.isNotEmpty()) {
                AsyncImage(model = meal.imageUrl, contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.size(50.dp).clip(RoundedCornerShape(8.dp)))
            } else {
                Box(modifier = Modifier.size(50.dp).clip(RoundedCornerShape(8.dp)).background(BackgroundTertiary), contentAlignment = Alignment.Center) {
                    Text(when (meal.mealType) { "breakfast" -> "🍳"; "lunch" -> "🥗"; "dinner" -> "🍽️"; else -> "🍎" }, fontSize = 20.sp)
                }
            }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Text(meal.name, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = TextPrimary)
                Text("${meal.calories} kcal • P:${meal.protein}g C:${meal.carbs}g F:${meal.fat}g", fontSize = 10.sp, color = TextMuted)
            }
            Text(meal.mealType.replaceFirstChar { it.uppercase() }, fontSize = 10.sp, color = Primary, modifier = Modifier.clip(RoundedCornerShape(8.dp)).background(Primary.copy(alpha = 0.15f)).padding(horizontal = 8.dp, vertical = 4.dp))
        }
    }
}

@Composable
fun MacroCard(label: String, value: String, color: Color, modifier: Modifier = Modifier) {
    Column(modifier = modifier.clip(RoundedCornerShape(12.dp)).background(CardDark).padding(12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Text(value, fontSize = 18.sp, fontWeight = FontWeight.Bold, color = color)
        Text(label, fontSize = 10.sp, color = TextSecondary)
    }
}

@Composable
fun QuickAddButton(emoji: String, label: String, onClick: () -> Unit) {
    Column(modifier = Modifier.clip(RoundedCornerShape(12.dp)).background(CardDark).clickable { onClick() }.padding(horizontal = 16.dp, vertical = 12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Text(emoji, fontSize = 24.sp)
        Spacer(Modifier.height(4.dp))
        Text(label, fontSize = 10.sp, color = TextSecondary)
    }
}

@Composable
fun MealLibraryDialog(defaultCategory: String, onDismiss: () -> Unit, onSelect: (MealTemplate) -> Unit) {
    var selectedCategory by remember { mutableStateOf(if (defaultCategory.isEmpty()) "All" else defaultCategory) }
    var searchQuery by remember { mutableStateOf("") }
    val categories = listOf("All", "breakfast", "lunch", "dinner", "snack")
    val filtered = mealLibrary.filter {
        (selectedCategory == "All" || it.category == selectedCategory) && (searchQuery.isEmpty() || it.name.contains(searchQuery, ignoreCase = true))
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        modifier = Modifier.fillMaxHeight(0.85f),
        containerColor = Background,
        title = { Text("Meal Library", color = TextPrimary, fontWeight = FontWeight.Bold) },
        text = {
            Column {
                BasicTextField(
                    value = searchQuery, onValueChange = { searchQuery = it },
                    modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(CardDark).padding(12.dp),
                    textStyle = LocalTextStyle.current.copy(color = TextPrimary),
                    cursorBrush = SolidColor(Primary),
                    decorationBox = { inner -> Row(verticalAlignment = Alignment.CenterVertically) { Icon(Icons.Default.Search, null, tint = TextMuted); Spacer(Modifier.width(8.dp)); Box { if (searchQuery.isEmpty()) Text("Search...", color = TextMuted); inner() } } }
                )
                Spacer(Modifier.height(12.dp))
                Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    categories.forEach { cat ->
                        Text(
                            cat.replaceFirstChar { it.uppercase() },
                            color = if (selectedCategory == cat) Color.White else TextSecondary,
                            fontSize = 11.sp,
                            modifier = Modifier.clip(RoundedCornerShape(16.dp)).background(if (selectedCategory == cat) Primary else CardDark).clickable { selectedCategory = cat }.padding(horizontal = 10.dp, vertical = 6.dp)
                        )
                    }
                }
                Spacer(Modifier.height(12.dp))
                LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(filtered.take(20)) { meal ->
                        Row(
                            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(10.dp)).background(CardDark).clickable { onSelect(meal) }.padding(10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            AsyncImage(model = meal.imageUrl, contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.size(45.dp).clip(RoundedCornerShape(8.dp)))
                            Spacer(Modifier.width(10.dp))
                            Column(Modifier.weight(1f)) {
                                Text(meal.name, fontSize = 13.sp, fontWeight = FontWeight.Medium, color = TextPrimary)
                                Text("${meal.calories}kcal • P:${meal.protein}g C:${meal.carbs}g F:${meal.fat}g", fontSize = 10.sp, color = TextMuted)
                            }
                            Icon(Icons.Default.Add, null, tint = Primary)
                        }
                    }
                }
            }
        },
        confirmButton = { TextButton(onClick = onDismiss) { Text("Close", color = TextSecondary) } }
    )
}

@Composable
fun AddCustomMealDialog(onDismiss: () -> Unit, onAdd: (String, Int, Int, Int, Int, String) -> Unit) {
    var name by remember { mutableStateOf("") }
    var calories by remember { mutableStateOf("") }
    var protein by remember { mutableStateOf("") }
    var carbs by remember { mutableStateOf("") }
    var fat by remember { mutableStateOf("") }
    var type by remember { mutableStateOf("snack") }

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = CardDark,
        title = { Text("Add Custom Meal", color = TextPrimary, fontWeight = FontWeight.Bold) },
        text = {
            Column {
                CustomInput("Meal Name", name) { name = it }
                Spacer(Modifier.height(12.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    CustomInput("Calories", calories, true, Modifier.weight(1f)) { calories = it }
                    CustomInput("Protein (g)", protein, true, Modifier.weight(1f)) { protein = it }
                }
                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    CustomInput("Carbs (g)", carbs, true, Modifier.weight(1f)) { carbs = it }
                    CustomInput("Fat (g)", fat, true, Modifier.weight(1f)) { fat = it }
                }
                Spacer(Modifier.height(12.dp))
                Text("Meal Type", fontSize = 12.sp, color = TextSecondary)
                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("breakfast" to "🍳", "lunch" to "🥗", "dinner" to "🍽️", "snack" to "🍎").forEach { (t, e) ->
                        Text("$e", modifier = Modifier.clip(RoundedCornerShape(8.dp)).background(if (type == t) Primary else Background).clickable { type = t }.padding(10.dp))
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = { if (name.isNotEmpty() && calories.isNotEmpty()) onAdd(name, calories.toIntOrNull() ?: 0, protein.toIntOrNull() ?: 0, carbs.toIntOrNull() ?: 0, fat.toIntOrNull() ?: 0, type) },
                colors = ButtonDefaults.buttonColors(containerColor = Primary)
            ) { Text("Add Meal") }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Cancel", color = TextSecondary) } }
    )
}

@Composable
fun CustomInput(label: String, value: String, isNumber: Boolean = false, modifier: Modifier = Modifier, onChange: (String) -> Unit) {
    Column(modifier) {
        Text(label, fontSize = 10.sp, color = TextSecondary)
        Spacer(Modifier.height(4.dp))
        BasicTextField(
            value = value, onValueChange = onChange,
            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(8.dp)).background(Background).padding(10.dp),
            textStyle = LocalTextStyle.current.copy(color = TextPrimary, fontSize = 14.sp),
            keyboardOptions = if (isNumber) KeyboardOptions(keyboardType = KeyboardType.Number) else KeyboardOptions.Default,
            cursorBrush = SolidColor(Primary)
        )
    }
}

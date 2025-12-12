package com.simran.fitlife.ui.nutrition

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import coil.compose.AsyncImage
import com.simran.fitlife.data.MealTemplate
import com.simran.fitlife.data.mealLibrary
import com.simran.fitlife.model.MealLog
import com.simran.fitlife.ui.theme.*
import com.simran.fitlife.viewmodel.UserViewModel

@Composable
fun NutritionScreen(userViewModel: UserViewModel) {
    val userProfile by userViewModel.userProfile.collectAsState()
    val todayMeals by userViewModel.todayMeals.collectAsState()
    val todayProgress by userViewModel.todayProgress.collectAsState()

    val dailyCalorieGoal = userProfile?.dailyCalorieGoal ?: 2000
    val consumedCalories = todayProgress?.totalCaloriesConsumed ?: 0
    val protein = todayProgress?.proteinConsumed ?: 0
    val carbs = todayProgress?.carbsConsumed ?: 0
    val fat = todayProgress?.fatConsumed ?: 0

    var showMealLibrary by remember { mutableStateOf(false) }
    var showAddCustomMeal by remember { mutableStateOf(false) }
    var selectedCategory by remember { mutableStateOf("All") }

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
                .padding(top = 50.dp, bottom = 16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Nutrition", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
            Box(
                modifier = Modifier.size(44.dp).clip(CircleShape).background(Primary).clickable { showMealLibrary = true },
                contentAlignment = Alignment.Center
            ) { Icon(Icons.Default.Add, "Add Meal", tint = Color.White) }
        }

        // Calories Summary Card
        Card(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
            colors = CardDefaults.cardColors(containerColor = CardDark),
            shape = RoundedCornerShape(16.dp)
        ) {
            Column(modifier = Modifier.padding(20.dp)) {
                Text("Today's Calories", color = TextSecondary, fontSize = 14.sp)
                Spacer(modifier = Modifier.height(8.dp))
                Row(verticalAlignment = Alignment.Bottom) {
                    Text("$consumedCalories", fontSize = 36.sp, fontWeight = FontWeight.Bold, color = Primary)
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("/ $dailyCalorieGoal kcal", fontSize = 14.sp, color = TextSecondary, modifier = Modifier.padding(bottom = 6.dp))
                }
                Spacer(modifier = Modifier.height(12.dp))
                LinearProgressIndicator(
                    progress = { (consumedCalories.toFloat() / dailyCalorieGoal).coerceIn(0f, 1f) },
                    modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(4.dp)),
                    color = if (consumedCalories > dailyCalorieGoal) Accent else Primary,
                    trackColor = Border
                )
                Spacer(modifier = Modifier.height(16.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                    MacroItem("Protein", protein, (dailyCalorieGoal * 0.3 / 4).toInt(), Accent)
                    MacroItem("Carbs", carbs, (dailyCalorieGoal * 0.4 / 4).toInt(), Primary)
                    MacroItem("Fat", fat, (dailyCalorieGoal * 0.3 / 9).toInt(), Color(0xFF4CAF50))
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Quick Add Buttons
        Row(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            QuickAddButton("🍳 Breakfast", Modifier.weight(1f)) { selectedCategory = "breakfast"; showMealLibrary = true }
            QuickAddButton("🥗 Lunch", Modifier.weight(1f)) { selectedCategory = "lunch"; showMealLibrary = true }
            QuickAddButton("🍽️ Dinner", Modifier.weight(1f)) { selectedCategory = "dinner"; showMealLibrary = true }
            QuickAddButton("🍎 Snack", Modifier.weight(1f)) { selectedCategory = "snack"; showMealLibrary = true }
        }

        Spacer(modifier = Modifier.height(24.dp))

        // Meals Section Header
        Row(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Today's Meals", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
            Text(
                "Custom +",
                fontSize = 12.sp,
                color = Primary,
                fontWeight = FontWeight.SemiBold,
                modifier = Modifier.clickable { showAddCustomMeal = true }
            )
        }
        Spacer(modifier = Modifier.height(12.dp))

        if (todayMeals.isEmpty()) {
            Box(
                modifier = Modifier.fillMaxWidth().padding(32.dp),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("🍽️", fontSize = 48.sp)
                    Spacer(Modifier.height(16.dp))
                    Text("No meals logged today", color = TextSecondary)
                    Spacer(Modifier.height(8.dp))
                    TextButton(onClick = { showMealLibrary = true }) {
                        Text("Browse meal library", color = Primary)
                    }
                }
            }
        } else {
            LazyColumn(
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(todayMeals) { meal ->
                    MealCard(meal)
                }
                item { Spacer(modifier = Modifier.height(100.dp)) }
            }
        }
    }

    // Meal Library Dialog
    if (showMealLibrary) {
        MealLibraryDialog(
            selectedCategory = selectedCategory,
            onCategoryChange = { selectedCategory = it },
            onDismiss = { showMealLibrary = false; selectedCategory = "All" },
            onSelectMeal = { mealTemplate ->
                userViewModel.addMeal(
                    MealLog(
                        name = mealTemplate.name,
                        calories = mealTemplate.calories,
                        protein = mealTemplate.protein,
                        carbs = mealTemplate.carbs,
                        fat = mealTemplate.fat,
                        mealType = mealTemplate.category,
                        imageUrl = mealTemplate.imageUrl
                    )
                ) {}
                showMealLibrary = false
                selectedCategory = "All"
            }
        )
    }

    // Custom Meal Dialog
    if (showAddCustomMeal) {
        AddCustomMealDialog(
            onDismiss = { showAddCustomMeal = false },
            onAdd = { meal ->
                userViewModel.addMeal(meal) {}
                showAddCustomMeal = false
            }
        )
    }
}

@Composable
fun QuickAddButton(text: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Text(
        text,
        fontSize = 11.sp,
        color = TextPrimary,
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(CardDark)
            .clickable { onClick() }
            .padding(vertical = 12.dp),
        textAlign = androidx.compose.ui.text.style.TextAlign.Center
    )
}

@Composable
fun MacroItem(label: String, current: Int, goal: Int, color: Color) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text("${current}g", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = color)
        Text(label, fontSize = 12.sp, color = TextSecondary)
        Text("of ${goal}g", fontSize = 10.sp, color = TextMuted)
    }
}

@Composable
fun MealCard(meal: MealLog) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(CardDark)
            .padding(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        if (meal.imageUrl.isNotEmpty()) {
            AsyncImage(
                model = meal.imageUrl,
                contentDescription = null,
                contentScale = ContentScale.Crop,
                modifier = Modifier.size(60.dp).clip(RoundedCornerShape(10.dp))
            )
        } else {
            Box(
                modifier = Modifier.size(60.dp).clip(RoundedCornerShape(10.dp)).background(BackgroundTertiary),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    when (meal.mealType) {
                        "breakfast" -> "🍳"
                        "lunch" -> "🥗"
                        "dinner" -> "🍽️"
                        else -> "🍎"
                    },
                    fontSize = 24.sp
                )
            }
        }
        Spacer(modifier = Modifier.width(12.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(meal.name, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = TextPrimary)
            Text(meal.mealType.replaceFirstChar { it.uppercase() }, fontSize = 10.sp, color = TextMuted)
            Spacer(modifier = Modifier.height(4.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("${meal.calories} kcal", fontSize = 12.sp, color = Primary, fontWeight = FontWeight.Medium)
                Text("P:${meal.protein}g", fontSize = 10.sp, color = TextMuted)
                Text("C:${meal.carbs}g", fontSize = 10.sp, color = TextMuted)
                Text("F:${meal.fat}g", fontSize = 10.sp, color = TextMuted)
            }
        }
    }
}

@Composable
fun MealLibraryDialog(
    selectedCategory: String,
    onCategoryChange: (String) -> Unit,
    onDismiss: () -> Unit,
    onSelectMeal: (MealTemplate) -> Unit
) {
    val categories = listOf("All", "breakfast", "lunch", "dinner", "snack")
    val filteredMeals = if (selectedCategory == "All") mealLibrary else mealLibrary.filter { it.category == selectedCategory }
    var searchQuery by remember { mutableStateOf("") }

    val searchedMeals = filteredMeals.filter { searchQuery.isEmpty() || it.name.contains(searchQuery, ignoreCase = true) }

    Dialog(onDismissRequest = onDismiss) {
        Card(
            modifier = Modifier.fillMaxWidth().fillMaxHeight(0.9f),
            colors = CardDefaults.cardColors(containerColor = Background),
            shape = RoundedCornerShape(16.dp)
        ) {
            Column(Modifier.padding(16.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Meal Library", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                    IconButton(onClick = onDismiss) { Icon(Icons.Default.Close, null, tint = TextSecondary) }
                }

                Spacer(Modifier.height(12.dp))

                // Search
                Row(
                    modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(CardDark).padding(horizontal = 12.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(Icons.Default.Search, null, tint = TextMuted)
                    Spacer(Modifier.width(8.dp))
                    BasicTextField(
                        value = searchQuery,
                        onValueChange = { searchQuery = it },
                        modifier = Modifier.weight(1f),
                        textStyle = LocalTextStyle.current.copy(color = TextPrimary, fontSize = 14.sp),
                        cursorBrush = SolidColor(Primary),
                        decorationBox = { innerTextField -> if (searchQuery.isEmpty()) Text("Search meals...", color = TextMuted); innerTextField() }
                    )
                }

                Spacer(Modifier.height(12.dp))

                // Category Chips
                Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    categories.forEach { cat ->
                        val emoji = when (cat) {
                            "breakfast" -> "🍳"
                            "lunch" -> "🥗"
                            "dinner" -> "🍽️"
                            "snack" -> "🍎"
                            else -> "📋"
                        }
                        Text(
                            "$emoji ${cat.replaceFirstChar { it.uppercase() }}",
                            color = if (selectedCategory == cat) Color.White else TextSecondary,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium,
                            modifier = Modifier
                                .clip(RoundedCornerShape(20.dp))
                                .background(if (selectedCategory == cat) Primary else CardDark)
                                .clickable { onCategoryChange(cat) }
                                .padding(horizontal = 12.dp, vertical = 8.dp)
                        )
                    }
                }

                Spacer(Modifier.height(16.dp))

                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(searchedMeals) { meal ->
                        MealTemplateCard(meal) { onSelectMeal(meal) }
                    }
                }
            }
        }
    }
}

@Composable
fun MealTemplateCard(meal: MealTemplate, onSelect: () -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(CardDark).clickable { onSelect() }.padding(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        AsyncImage(
            model = meal.imageUrl,
            contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier.size(56.dp).clip(RoundedCornerShape(8.dp))
        )
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Text(meal.name, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = TextPrimary)
            Spacer(Modifier.height(2.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("${meal.calories} kcal", fontSize = 12.sp, color = Primary, fontWeight = FontWeight.Medium)
                Text("P:${meal.protein}g", fontSize = 10.sp, color = TextMuted)
                Text("C:${meal.carbs}g", fontSize = 10.sp, color = TextMuted)
                Text("F:${meal.fat}g", fontSize = 10.sp, color = TextMuted)
            }
        }
        Box(
            modifier = Modifier.size(32.dp).clip(CircleShape).background(Primary),
            contentAlignment = Alignment.Center
        ) { Icon(Icons.Default.Add, null, tint = Color.White, modifier = Modifier.size(18.dp)) }
    }
}

@Composable
fun AddCustomMealDialog(onDismiss: () -> Unit, onAdd: (MealLog) -> Unit) {
    var name by remember { mutableStateOf("") }
    var calories by remember { mutableStateOf("") }
    var protein by remember { mutableStateOf("") }
    var carbs by remember { mutableStateOf("") }
    var fat by remember { mutableStateOf("") }
    var mealType by remember { mutableStateOf("snack") }

    Dialog(onDismissRequest = onDismiss) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = CardDark),
            shape = RoundedCornerShape(16.dp)
        ) {
            Column(modifier = Modifier.padding(24.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Add Custom Meal", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                    IconButton(onClick = onDismiss) { Icon(Icons.Default.Close, null, tint = TextSecondary) }
                }

                Spacer(Modifier.height(16.dp))

                // Meal Type
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("breakfast" to "🍳", "lunch" to "🥗", "dinner" to "🍽️", "snack" to "🍎").forEach { (type, emoji) ->
                        Text(
                            emoji,
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .background(if (mealType == type) Primary else Background)
                                .border(1.dp, if (mealType == type) Primary else Border, RoundedCornerShape(8.dp))
                                .clickable { mealType = type }
                                .padding(12.dp),
                            fontSize = 20.sp
                        )
                    }
                }

                Spacer(Modifier.height(16.dp))

                CustomDialogField("Meal Name", name, { name = it })
                Spacer(Modifier.height(12.dp))
                CustomDialogField("Calories", calories, { calories = it }, KeyboardType.Number)
                Spacer(Modifier.height(12.dp))
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    CustomDialogField("Protein (g)", protein, { protein = it }, KeyboardType.Number, Modifier.weight(1f))
                    CustomDialogField("Carbs (g)", carbs, { carbs = it }, KeyboardType.Number, Modifier.weight(1f))
                    CustomDialogField("Fat (g)", fat, { fat = it }, KeyboardType.Number, Modifier.weight(1f))
                }

                Spacer(Modifier.height(24.dp))

                Button(
                    onClick = {
                        if (name.isNotEmpty() && calories.isNotEmpty()) {
                            onAdd(MealLog(
                                name = name,
                                calories = calories.toIntOrNull() ?: 0,
                                protein = protein.toIntOrNull() ?: 0,
                                carbs = carbs.toIntOrNull() ?: 0,
                                fat = fat.toIntOrNull() ?: 0,
                                mealType = mealType
                            ))
                        }
                    },
                    modifier = Modifier.fillMaxWidth().height(48.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Primary),
                    shape = RoundedCornerShape(12.dp),
                    enabled = name.isNotEmpty() && calories.isNotEmpty()
                ) {
                    Icon(Icons.Default.Check, null)
                    Spacer(Modifier.width(8.dp))
                    Text("Add Meal", fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
fun CustomDialogField(label: String, value: String, onChange: (String) -> Unit, keyboardType: KeyboardType = KeyboardType.Text, modifier: Modifier = Modifier) {
    Column(modifier) {
        Text(label, color = TextSecondary, fontSize = 12.sp)
        Spacer(Modifier.height(4.dp))
        BasicTextField(
            value = value,
            onValueChange = onChange,
            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(8.dp)).background(Background).border(1.dp, Border, RoundedCornerShape(8.dp)).padding(12.dp),
            textStyle = LocalTextStyle.current.copy(color = TextPrimary, fontSize = 14.sp),
            cursorBrush = SolidColor(Primary),
            keyboardOptions = KeyboardOptions(keyboardType = keyboardType),
            decorationBox = { innerTextField -> Box { if (value.isEmpty()) Text("...", color = TextMuted); innerTextField() } }
        )
    }
}

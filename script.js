const searchForm = document.getElementById("searchForm");
const searchBox = document.getElementById("searchBox");
const resultLimit = document.getElementById("resultLimit");
const displayArea = document.getElementById("displayArea");
const searchStatus = document.getElementById("searchStatus");
const showAll = document.getElementById("showAll");

let latestSearch = 0;
let meals = [];
let displayedCount = 0;

searchForm.addEventListener("submit", connect);
searchBox.addEventListener("input", () => searchBox.setCustomValidity(""));
showAll.addEventListener("click", () => {
    const firstNewIndex = displayedCount;
    display(meals.length);
    displayArea.children[firstNewIndex].querySelector("h3").focus();
});

function connect(event) {
    event.preventDefault();

    const searchTerm = searchBox.value.trim();
    const limit = resultLimit.valueAsNumber;

    if (searchTerm === "") {
        searchBox.setCustomValidity("Please enter a meal name.");
        searchBox.reportValidity();
        return;
    }

    if (!Number.isInteger(limit) || limit < 1) {
        resultLimit.reportValidity();
        return;
    }

    const searchId = ++latestSearch;
    meals = [];
    displayedCount = 0;
    displayArea.textContent = "";
    showAll.hidden = true;
    searchStatus.textContent = "Loading meals…";

    const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(searchTerm)}`;

    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error("Meal search failed");
            }
            return response.json();
        })
        .then(data => {
            if (searchId !== latestSearch) {
                return;
            }

            meals = data.meals ?? [];
            if (meals.length === 0) {
                searchStatus.textContent = "No meals found.";
                return;
            }

            display(Math.min(limit, meals.length));
        })
        .catch(() => {
            if (searchId === latestSearch) {
                searchStatus.textContent = "Could not load meals. Please try again.";
            }
        });
}

function display(endIndex) {
    for (let i = displayedCount; i < endIndex; i++) {
        const meal = meals[i];
        const card = document.createElement("article");
        card.classList.add("innerStyle");
        card.innerHTML = `
            <h3 tabindex="-1"></h3>
            <img loading="lazy">
            <p class="meal-details"></p>
            <h4>Cooking instructions</h4>
            <p class="instructions"></p>
        `;

        card.querySelector("h3").textContent = meal.strMeal;
        const image = card.querySelector("img");
        image.src = meal.strMealThumb;
        image.alt = meal.strMeal;
        card.querySelector(".meal-details").textContent = `ID: ${meal.idMeal} · Name: ${meal.strMeal}`;
        card.querySelector(".instructions").textContent = meal.strInstructions;
        displayArea.appendChild(card);
    }

    displayedCount = endIndex;
    showAll.hidden = displayedCount === meals.length;
    searchStatus.textContent = `Showing ${displayedCount} of ${meals.length} ${meals.length === 1 ? "meal" : "meals"}.`;
}

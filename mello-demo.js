const scenarios = {
  rushed: ["Short lunch break and an upcoming class.", "Prioritize quick pickup and a familiar meal."],
  tired: ["A long day and a preference for something warm.", "Surface a warm, familiar option with few decisions."],
  hungry: ["A recent workout and strong hunger.", "Give filling portions more weight in the comparison."]
};
const diary = document.querySelector("#diary");
diary?.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(diary);
  const entry = document.createElement("li");
  entry.textContent = [data.get("meal"), data.get("state"), data.get("context")].filter(Boolean).join(" · ");
  document.querySelector("#history").prepend(entry);
  diary.reset();
});
const scenario = document.querySelector("#scenario");
if (scenario) {
  const update = () => {
    const [signals, priority] = scenarios[scenario.value];
    document.querySelector("#signals").textContent = signals;
    document.querySelector("#priority").textContent = priority;
  };
  scenario.addEventListener("change", update);
  update();
}
const mealForm = document.querySelector("#meal-demo");
mealForm?.addEventListener("submit", event => {
  event.preventDefault();
  document.querySelector("#recommendations").hidden = false;
  document.querySelector("#reason").textContent = scenarios[new FormData(mealForm).get("state")][1];
  document.querySelector("#choice").textContent = "";
});
document.querySelectorAll("[data-meal]").forEach(button => button.addEventListener("click", () => {
  document.querySelector("#choice").textContent = "Selected: " + button.dataset.meal;
}));

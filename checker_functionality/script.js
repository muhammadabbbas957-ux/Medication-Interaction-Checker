
const medicineDatabase = new Map();
const interactionDatabase = new Map();

let medicines = [];

const medicineInput = document.getElementById("medicineInput");
const medicineList = document.getElementById("medicineList");
const medicineSuggestions = document.getElementById("medicineSuggestions");

const result = document.getElementById("result");
const databaseStatus = document.getElementById("databaseStatus");

const addBtn = document.getElementById("addBtn");
const checkBtn = document.getElementById("checkBtn");
const clearBtn = document.getElementById("clearBtn");

function normalizeName(name) {
    return name.trim().toLowerCase();
}

function getPairKey(medicine1, medicine2) {
    return [normalizeName(medicine1), normalizeName(medicine2)]
        .sort()
        .join("|");
}

// Load CSV database
async function loadDatabase() {

    try {

        const response = await fetch("db_drug_interactions.csv");

        if (!response.ok) {
            throw new Error("CSV file could not be loaded.");
        }

        const csvText = await response.text();

        const parsedData = Papa.parse(csvText, {
            header: true,
            skipEmptyLines: true,
            transformHeader: header => header.trim()
        });

        if (
            parsedData.meta.fields === undefined ||
            !["Drug 1", "Drug 2", "Interaction Description"]
                .every(field => parsedData.meta.fields.includes(field))
        ) {
            throw new Error("Invalid CSV column names.");
        }

        parsedData.data.forEach(function(row) {

            const drug1 = row["Drug 1"].trim();
            const drug2 = row["Drug 2"].trim();
            const description = row["Interaction Description"].trim();

            if (!drug1 || !drug2 || !description) {
                return;
            }

            const name1 = normalizeName(drug1);
            const name2 = normalizeName(drug2);

            if (!medicineDatabase.has(name1)) {
                medicineDatabase.set(name1, drug1);
            }

            if (!medicineDatabase.has(name2)) {
                medicineDatabase.set(name2, drug2);
            }

            const pairKey = getPairKey(drug1, drug2);

            if (!interactionDatabase.has(pairKey)) {
                interactionDatabase.set(pairKey, []);
            }

            interactionDatabase.get(pairKey).push(description);

        });

        // Create medicine suggestions
        const fragment = document.createDocumentFragment();

        [...medicineDatabase.values()].sort().forEach(function(name) {

            const option = document.createElement("option");

            option.value = name;

            fragment.appendChild(option);

        });

        medicineSuggestions.appendChild(fragment);

        databaseStatus.textContent =
            "Database loaded: " +
            medicineDatabase.size.toLocaleString() +
            " medicines and " +
            interactionDatabase.size.toLocaleString() +
            " unique medicine pairs.";

        databaseStatus.style.color = "green";

        addBtn.disabled = false;
        checkBtn.disabled = false;

    } catch (error) {

        databaseStatus.textContent =
            "Database error: " + error.message;

        databaseStatus.style.color = "red";

    }

}

// Add medicine
function addMedicine() {

    const enteredName = medicineInput.value.trim();

    if (!enteredName) {
        alert("Please enter a medicine name.");
        return;
    }

    const medicine = medicineDatabase.get(
        normalizeName(enteredName)
    );

    if (!medicine) {
        alert("Medicine not found in the supplied dataset. Select a suggested name.");
        return;
    }

    const exists = medicines.some(function(item) {
        return normalizeName(item) === normalizeName(medicine);
    });

    if (exists) {
        alert("Medicine already added.");
        return;
    }

    medicines.push(medicine);

    medicineInput.value = "";

    clearResult();

    displayMedicines();

}

// Display selected medicines
function displayMedicines() {

    medicineList.innerHTML = "";

    medicines.forEach(function(medicine, index) {

        const li = document.createElement("li");

        const name = document.createElement("span");
        name.textContent = medicine;

        const removeBtn = document.createElement("button");

        removeBtn.textContent = "Remove";
        removeBtn.className = "remove-btn";

        removeBtn.addEventListener("click", function() {
            removeMedicine(index);
        });

        li.appendChild(name);
        li.appendChild(removeBtn);

        medicineList.appendChild(li);

    });

}

// Remove medicine
function removeMedicine(index) {

    medicines.splice(index, 1);

    clearResult();

    displayMedicines();

}

// Clear previous result
function clearResult() {

    result.className = "result";
    result.replaceChildren();

}

// Check interactions
function checkInteractions() {

    clearResult();

    if (medicines.length < 2) {
        alert("Please add at least two medicines.");
        return;
    }

    let interactionsFound = [];
    let unknownPairs = [];

    for (let i = 0; i < medicines.length; i++) {

        for (let j = i + 1; j < medicines.length; j++) {

            const medicine1 = medicines[i];
            const medicine2 = medicines[j];

            const pairKey = getPairKey(medicine1, medicine2);

            const interaction = interactionDatabase.get(pairKey);

            if (interaction) {

                interactionsFound.push({
                    medicine1: medicine1,
                    medicine2: medicine2,
                    descriptions: interaction
                });

            } else {

                unknownPairs.push(
                    medicine1 + " + " + medicine2
                );

            }

        }

    }

    if (interactionsFound.length > 0) {

        result.className = "result warning";

        const heading = document.createElement("h3");

        heading.textContent =
            "Recorded Interaction(s) Found";

        result.appendChild(heading);

        interactionsFound.forEach(function(item) {

            const title = document.createElement("p");

            title.textContent =
                item.medicine1 + " + " + item.medicine2;

            result.appendChild(title);

            item.descriptions.forEach(function(description) {

                const paragraph = document.createElement("p");

                paragraph.textContent = description;

                result.appendChild(paragraph);

            });

        });

    }

    if (unknownPairs.length > 0) {

        result.classList.add("unknown");

        const heading = document.createElement("h3");

        heading.textContent = "Unmatched Combinations";

        result.appendChild(heading);

        unknownPairs.forEach(function(pair) {

            const paragraph = document.createElement("p");

            paragraph.textContent =
                pair + " — No matching record in this dataset.";

            result.appendChild(paragraph);

        });

    }

    if (interactionsFound.length === 0) {

        result.className = "result unknown";

        const heading = document.createElement("h3");

        heading.textContent =
            "No Matching Interaction Records Found";

        result.appendChild(heading);

        const paragraph = document.createElement("p");

        paragraph.textContent =
            "No matching records were found for these combinations. " +
            "This does not establish that the medicines are safe together.";

        result.appendChild(paragraph);

    }

}

// Clear all medicines
function clearMedicines() {

    medicines = [];

    displayMedicines();

    clearResult();

}

// Event listeners
addBtn.addEventListener("click", addMedicine);

checkBtn.addEventListener("click", checkInteractions);

clearBtn.addEventListener("click", clearMedicines);

medicineInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        event.preventDefault();
        addMedicine();
    }

});

// Load database when page opens
loadDatabase();

document.getElementById("logoutBtn").addEventListener("click", function () {
    localStorage.removeItem("mi_session");
    sessionStorage.removeItem("mi_session");
    location.href = "../loginPage/index.html";
});
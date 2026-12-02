const teamList = document.getElementById("team-list");
const totalCount = document.getElementById("total-count");
const availableCount = document.getElementById("available-count");
const unavailableCount = document.getElementById("unavailable-count");
const memberCount = document.getElementById("member-count");
const feedback = document.getElementById("feedback");

function showFeedback(message, isError = false) {
    feedback.textContent = message;
    feedback.classList.toggle("error", isError);
}

function updateSummary(users) {
    const available = users.filter((user) => user.available).length;
    totalCount.textContent = users.length;
    availableCount.textContent = available;
    unavailableCount.textContent = users.length - available;
    memberCount.textContent = `${users.length} ${users.length === 1 ? "member" : "members"}`;
}

function renderUsers(users) {
    teamList.replaceChildren();

    if (!users.length) {
        const empty = document.createElement("p");
        empty.className = "loading-state";
        empty.textContent = "No team members found.";
        teamList.appendChild(empty);
        updateSummary(users);
        return;
    }

    users.forEach((user, index) => {
        const row = document.createElement("article");
        row.className = "team-row";

        const info = document.createElement("div");
        info.className = "member-info";

        const avatar = document.createElement("div");
        avatar.className = `avatar tone-${index % 6}`;
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = user.name.slice(0, 1).toUpperCase();

        const details = document.createElement("div");
        const name = document.createElement("p");
        name.className = "member-name";
        name.textContent = user.name;
        const department = document.createElement("p");
        department.className = "member-department";
        department.textContent = user.department;
        details.append(name, department);
        info.append(avatar, details);

        const control = document.createElement("div");
        control.className = "availability-control";

        const status = document.createElement("span");
        status.className = `status-label${user.available ? "" : " off"}`;
        status.textContent = user.available ? "Available" : "Unavailable";

        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "switch";
        toggle.setAttribute("role", "switch");
        toggle.setAttribute("aria-checked", String(user.available));
        toggle.setAttribute(
            "aria-label",
            `Set ${user.name} ${user.available ? "unavailable" : "available"}`
        );
        toggle.addEventListener("click", () => changeAvailability(user, toggle, status));

        control.append(status, toggle);
        row.append(info, control);
        teamList.appendChild(row);
    });

    updateSummary(users);
}

async function loadUsers() {
    try {
        const response = await fetch("/api/users");
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load team members.");
        renderUsers(data.users);
    } catch (error) {
        teamList.textContent = "Unable to load team members. Please refresh the page.";
        showFeedback(error.message, true);
    }
}

async function changeAvailability(user, toggle, status) {
    const nextValue = !user.available;
    toggle.disabled = true;
    showFeedback("Saving availability…");

    try {
        const response = await fetch(`/api/users/${user.id}/availability`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ available: nextValue }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not save this change.");

        user.available = data.user.available;
        toggle.setAttribute("aria-checked", String(user.available));
        toggle.setAttribute(
            "aria-label",
            `Set ${user.name} ${user.available ? "unavailable" : "available"}`
        );
        status.textContent = user.available ? "Available" : "Unavailable";
        status.classList.toggle("off", !user.available);

        // Update the shared list, then refresh the summary counts.
        const allUsers = window.teamUsers || [];
        const savedUser = allUsers.find((member) => member.id === user.id);
        if (savedUser) savedUser.available = user.available;
        updateSummary(allUsers);
        showFeedback(`${user.name}'s availability was saved.`);
    } catch (error) {
        showFeedback(error.message, true);
        await loadUsers();
    } finally {
        toggle.disabled = false;
    }
}

// Keep one shared in-memory list so summary values stay synchronized with the UI.
const originalRenderUsers = renderUsers;
renderUsers = function (users) {
    window.teamUsers = users;
    originalRenderUsers(users);
};

loadUsers();

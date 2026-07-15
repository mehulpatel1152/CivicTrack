async function init() {
  try {
    const [profileRes, complaintsRes] = await Promise.all([
      apiRequest("/api/users/me"),
      apiRequest("/api/complaints/mine"),
    ]);
    const profile = await profileRes.json();
    const complaints = await complaintsRes.json();
    render(profile, complaints);
  } catch (err) {
    document.getElementById("profileRoot").innerHTML =
      `<div class="empty-state">Couldn't load your profile — check your connection to the backend.</div>`;
  }
}

function render(profile, complaints) {
  const resolved = complaints.filter((c) => c.status === "COMPLETED").length;
  const pending = complaints.filter((c) => !["COMPLETED", "REJECTED"].includes(c.status)).length;
  const rejected = complaints.filter((c) => c.status === "REJECTED").length;

  document.getElementById("profileRoot").innerHTML = `
    <div class="profile-card">
      <div class="profile-avatar">${profile.name.charAt(0).toUpperCase()}</div>
      <h2>${escapeHtml(profile.name)}</h2>
      <div class="profile-email">${escapeHtml(profile.email)}</div>
      <span class="role-chip">${profile.role}</span>
      ${profile.departmentName ? `<div class="profile-email" style="margin-top:8px;">Department: ${escapeHtml(profile.departmentName)}</div>` : ""}

      <div class="profile-stats-grid">
        <div class="profile-stat"><div class="num">${complaints.length}</div><div class="label">Reported</div></div>
        <div class="profile-stat"><div class="num" style="color:var(--route-green)">${resolved}</div><div class="label">Resolved</div></div>
        <div class="profile-stat"><div class="num" style="color:var(--signal-amber)">${pending}</div><div class="label">Pending</div></div>
      </div>
    </div>
  `;
}

init();

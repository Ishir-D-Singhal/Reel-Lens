const {contact} = await fetch("cloud.json").then(r => r.json());
if (contact) {
  const mail = document.getElementById("mail");
  mail.textContent = contact; mail.href = `mailto:${contact}`;
  document.getElementById("contact").hidden = false;
}
